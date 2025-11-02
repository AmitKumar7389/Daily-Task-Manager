// Load tasks from local storage when the page loads
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    updateTaskStats();
});

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const assigneeInput = document.getElementById('assigneeInput');
    const taskText = taskInput.value.trim();
    const assignee = assigneeInput.value.trim();
    
    if (taskText === '') {
        showNotification('Please enter a task!');
        return;
    }

    if (assignee === '') {
        showNotification('Please specify who to assign the task to!');
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        assignee: assignee,
        completed: false,
        completedBy: null,
        completedDate: null,
        date: new Date().toLocaleDateString()
    };

    // Add task to local storage
    const tasks = getTasks();
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));

    // Get current filter
    const activeFilter = document.querySelector('.filter-btn.active').textContent.toLowerCase();
    
    // Reload tasks with current filter
    loadTasks(activeFilter);
    
    // Clear inputs and update stats
    taskInput.value = '';
    assigneeInput.value = '';
    updateTaskStats();
    
    // Show success notification
    showNotification('Task assigned to ' + assignee + '!', 'success');
}

function showNotification(message, type = 'error') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function displayTask(task) {
    const taskList = document.getElementById('taskList');
    const taskItem = document.createElement('div');
    taskItem.classList.add('task-item');
    if (task.completed) {
        taskItem.classList.add('completed');
    }
    taskItem.setAttribute('data-id', task.id);

    taskItem.innerHTML = `
        <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id})">
        <span class="task-text">${task.text}</span>
        <span style="color: #888; font-size: 0.8em; margin-left: 10px;">${task.date}</span>
        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
    `;

    taskList.appendChild(taskItem);
}

function toggleTask(taskId) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        
        if (task.completed) {
            // Prompt for completer's name
            const completerName = prompt("Enter your name (who completed the task):");
            if (completerName && completerName.trim()) {
                task.completedBy = completerName.trim();
                task.completedDate = new Date().toLocaleDateString();
            } else {
                task.completed = false;
                return;
            }
        } else {
            task.completedBy = null;
            task.completedDate = null;
        }
        
        localStorage.setItem('tasks', JSON.stringify(tasks));
        
        const taskElement = document.querySelector(`[data-id="${taskId}"]`);
        if (taskElement) {
            const activeFilter = document.querySelector('.filter-btn.active').textContent.toLowerCase();
            loadTasks(activeFilter);
            
            // Show completion status
            showNotification(
                task.completed ? 
                    `Task completed by ${task.completedBy}! 🎉` : 
                    'Task reopened!',
                'success'
            );
            
            updateTaskStats();
        }
    }
}

function updateTaskDisplay(taskElement, task) {
    const taskMeta = taskElement.querySelector('.task-meta');
    if (taskMeta) {
        taskMeta.innerHTML = `
            <span class="assignee">
                <i class="fas fa-user-tag"></i> ${task.assignee}
            </span>
            ${task.completed ? `
                <span class="completed-by">
                    <i class="fas fa-check-circle"></i> 
                    Completed by ${task.completedBy} on ${task.completedDate}
                </span>
            ` : ''}
            <span>
                <i class="far fa-calendar-alt"></i> Created: ${task.date}
            </span>
        `;
    }
}

function deleteTask(taskId) {
    const tasks = getTasks().filter(task => task.id !== taskId);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    
    const taskElement = document.querySelector(`[data-id="${taskId}"]`);
    if (taskElement) {
        // Add fade out animation
        taskElement.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => {
            const activeFilter = document.querySelector('.filter-btn.active').textContent.toLowerCase();
            loadTasks(activeFilter);
            updateTaskStats();
            showNotification('Task deleted!', 'success');
        }, 300);
    }
}

function getTasks() {
    return JSON.parse(localStorage.getItem('tasks') || '[]');
}

function updateTaskStats() {
    const tasks = getTasks();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
}

function displayTask(task) {
    const taskList = document.getElementById('taskList');
    const taskItem = document.createElement('div');
    taskItem.classList.add('task-item');
    if (task.completed) {
        taskItem.classList.add('completed');
    }
    taskItem.setAttribute('data-id', task.id);

    taskItem.innerHTML = `
        <div class="task-main">
            <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id})">
            <span class="task-text">${task.text}</span>
            <button class="delete-btn" onclick="deleteTask(${task.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        <div class="task-meta">
            <span class="assignee">
                <i class="fas fa-user-tag"></i> ${task.assignee}
            </span>
            ${task.completed ? `
                <span class="completed-by">
                    <i class="fas fa-check-circle"></i> 
                    Completed by ${task.completedBy} on ${task.completedDate}
                </span>
            ` : ''}
            <span>
                <i class="far fa-calendar-alt"></i> Created: ${task.date}
            </span>
        </div>
    `;

    taskList.appendChild(taskItem);
}

function loadTasks(filter = 'all') {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = ''; // Clear current tasks
    
    const tasks = getTasks();
    let filteredTasks = tasks;
    
    if (filter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (filter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    if (filteredTasks.length === 0) {
        // Show empty state message
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <i class="fas ${filter === 'completed' ? 'fa-check-circle' : 'fa-tasks'}"></i>
            <p>No ${filter === 'all' ? '' : filter} tasks ${filter === 'completed' ? 'completed' : 'found'}!</p>
        `;
        taskList.appendChild(emptyState);
    } else {
        filteredTasks.forEach(task => displayTask(task));
    }
}

// Initialize filter buttons
document.addEventListener('DOMContentLoaded', () => {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            // Get filter type from button text
            const filter = btn.textContent.toLowerCase();
            loadTasks(filter);
        });
    });
    
    loadTasks();
    updateTaskStats();
});

// Add task when Enter key is pressed
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Add more styles for notifications
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    }
    
    .notification.error {
        background: #fc8181;
    }
    
    .notification.success {
        background: #68d391;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeOut {
        to {
            opacity: 0;
            transform: translateY(10px);
        }
    }
`;
document.head.appendChild(style);