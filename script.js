let tasks = JSON.parse(localStorage.getItem('kanbanTasks')) || [];
let taskIdCounter = parseInt(localStorage.getItem('taskIdCounter')) || 1;
let draggedTask = null;

const modal = document.getElementById('taskModal');
const addTaskBtn = document.getElementById('addTaskBtn');
const resetBtn = document.getElementById('resetBtn');
const closeModal = document.querySelector('.close');
const taskForm = document.getElementById('taskForm');

function saveTasks() {
    localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
    localStorage.setItem('taskIdCounter', taskIdCounter.toString());
}

function renderTasks() {
    const columns = {
        'todo': document.getElementById('todo-tasks'),
        'in-progress': document.getElementById('in-progress-tasks'),
        'done': document.getElementById('done-tasks')
    };
    
    Object.values(columns).forEach(column => column.innerHTML = '');
    
    tasks.forEach(task => {
        const taskElement = createTaskElement(task);
        columns[task.column].appendChild(taskElement);
    });
}

function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task';
    taskDiv.draggable = true;
    taskDiv.dataset.taskId = task.id;
    
    taskDiv.innerHTML = `
        <button class="delete-task" data-task-id="${task.id}">&times;</button>
        <h3>${task.title}</h3>
        ${task.description ? `<p>${task.description}</p>` : ''}
    `;
    
    taskDiv.addEventListener('dragstart', handleDragStart);
    taskDiv.addEventListener('dragend', handleDragEnd);
    
    const deleteBtn = taskDiv.querySelector('.delete-task');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTask(task.id);
    });
    
    return taskDiv;
}

function addTask(title, description, column = 'todo') {
    const newTask = {
        id: taskIdCounter++,
        title,
        description,
        column
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== parseInt(taskId));
    saveTasks();
    renderTasks();
}

function resetBoard() {
    if (confirm('Are you sure you want to reset the entire board? This will delete all tasks.')) {
        tasks = [];
        taskIdCounter = 1;
        saveTasks();
        renderTasks();
    }
}

function handleDragStart(e) {
    draggedTask = this;
    this.classList.add('dragging');
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDragEnter(e) {
    this.classList.add('drag-over');
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    if (draggedTask) {
        const taskId = parseInt(draggedTask.dataset.taskId);
        const newColumn = this.dataset.column;
        
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.column = newColumn;
            saveTasks();
            renderTasks();
        }
    }
}

addTaskBtn.addEventListener('click', () => {
    modal.style.display = 'block';
});

resetBtn.addEventListener('click', resetBoard);

closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
    taskForm.reset();
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
        taskForm.reset();
    }
});

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    
    addTask(title, description);
    
    modal.style.display = 'none';
    taskForm.reset();
});

document.querySelectorAll('.column').forEach(column => {
    column.addEventListener('dragover', handleDragOver);
    column.addEventListener('dragenter', handleDragEnter);
    column.addEventListener('dragleave', handleDragLeave);
    column.addEventListener('drop', handleDrop);
});

renderTasks();