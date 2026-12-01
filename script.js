const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCounter = document.getElementById("taskCounter");

// 1. Load saved tasks from browser memory (or start with an empty array)
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

// 2. Save tasks to browser memory & update the screen
function saveAndRender() {
  localStorage.setItem("myTasks", JSON.stringify(tasks));
  renderTasks();
}

// 3. Draw all tasks onto the webpage
function renderTasks() {
  taskList.innerHTML = ""; // Clear old list before redrawing

  tasks.forEach((task) => {
    const li = document.createElement("li");
    if (task.completed) li.classList.add("completed");

    const span = document.createElement("span");
    span.textContent = task.text;
    span.onclick = () => toggleTask(task.id);

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    delBtn.onclick = () => deleteTask(task.id);

    li.appendChild(span);
    li.appendChild(delBtn);
    taskList.appendChild(li);
  });

  // Update counter using .filter()!
  const remaining = tasks.filter((task) => !task.completed).length;
  taskCounter.textContent = `${remaining} task${remaining === 1 ? "" : "s"} remaining`;
}

// 4. Add a new task object
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return;

  const newTask = {
    id: Date.now(), // Gives each task a unique ID number
    text: text,
    completed: false,
  };

  tasks.push(newTask);
  taskInput.value = "";
  saveAndRender();
}

// 5. Toggle completed status using .map()!
function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
  saveAndRender();
}

// 6. Delete a task using .filter()!
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveAndRender();
}

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});

// Run once when the page first loads to show saved tasks
renderTasks();
