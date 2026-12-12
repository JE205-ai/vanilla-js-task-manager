const STORAGE_KEY = "team_tasks_v2";

const defaultTasks = [
  {
    id: 1,
    title: "abc",
    tag: "Urgent",
    completed: false,
    comments: [
      {
        author: "Joya",
        time: "2h ago",
        text: "I updated the repository structure. Can you check the updated CSS margin and padding layout?",
      },
      {
        author: "David Miller",
        time: "1h ago",
        text: "Looks great! Added smooth hover lift transitions to the task cards.",
      },
    ],
  },
  {
    id: 2,
    title: "Review project presentation and notes",
    tag: "Design",
    completed: false,
    comments: [
      {
        author: "Alex Rivera",
        time: "30m ago",
        text: "Ready for tomorrow's walkthrough!",
      },
    ],
  },
  {
    id: 3,
    title: "Set up GitHub repository",
    tag: "Frontend",
    completed: true,
    comments: [],
  },
];

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultTasks;
let currentFilter = "all";
let selectedTaskId = tasks[0]?.id || null;

// DOM Elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const tagSelect = document.getElementById("tag-select");
const taskList = document.getElementById("task-list");
const filterTabs = document.querySelectorAll(".tab-btn");

const progressText = document.getElementById("progress-text");
const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");
const remainingText = document.getElementById("remaining-text");

const activeTaskStatus = document.getElementById("active-task-status");
const activeTaskTitle = document.getElementById("active-task-title");
const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const userSelect = document.getElementById("user-select");

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("");
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("count-all").textContent = total;
  document.getElementById("count-active").textContent = active;
  document.getElementById("count-completed").textContent = completed;

  progressText.textContent = `${completed} of ${total} tasks completed`;
  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  remainingText.textContent = `${active} task${active === 1 ? "" : "s"} remaining`;
}

function renderTasks() {
  taskList.innerHTML = "";

  const filtered = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  filtered.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""} ${
      task.id === selectedTaskId ? "selected" : ""
    }`;

    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" class="task-checkbox" ${task.completed ? "checked" : ""} />
        <div class="task-content">
          <span class="task-title">${task.title}</span>
          <div class="task-meta">
            <span class="tag tag-${task.tag}">${task.tag}</span>
            <span class="comment-badge">💬 ${task.comments.length}</span>
          </div>
        </div>
      </div>
      <button class="btn-delete" title="Delete task">Delete</button>
    `;

    // Toggle complete
    const checkbox = li.querySelector(".task-checkbox");
    checkbox.addEventListener("click", (e) => {
      e.stopPropagation();
      task.completed = !task.completed;
      saveTasks();
      renderAll();
    });

    // Select task for chat
    li.addEventListener("click", () => {
      selectedTaskId = task.id;
      renderAll();
    });

    // Delete task
    li.querySelector(".btn-delete").addEventListener("click", (e) => {
      e.stopPropagation();
      tasks = tasks.filter((t) => t.id !== task.id);
      if (selectedTaskId === task.id) {
        selectedTaskId = tasks[0]?.id || null;
      }
      saveTasks();
      renderAll();
    });

    taskList.appendChild(li);
  });
}

function renderChat() {
  const activeTask = tasks.find((t) => t.id === selectedTaskId);
  chatMessages.innerHTML = "";

  if (!activeTask) {
    activeTaskStatus.textContent = "No task selected";
    activeTaskTitle.textContent = "Task Discussion";
    chatMessages.innerHTML = `<p class="empty-chat">Select or create a task to start discussing with your team.</p>`;
    return;
  }

  activeTaskStatus.textContent = `Task: ${activeTask.title} • ${
    activeTask.completed ? "Done" : "In Progress"
  }`;
  activeTaskTitle.textContent = "Task Discussion";

  if (activeTask.comments.length === 0) {
    chatMessages.innerHTML = `<p class="empty-chat">No comments yet. Start the conversation below!</p>`;
    return;
  }

  activeTask.comments.forEach((comment) => {
    const msg = document.createElement("div");
    msg.className = "message-card";
    msg.innerHTML = `
      <div class="avatar" data-user="${comment.author}">${getInitials(comment.author)}</div>
      <div class="message-body">
        <div class="message-meta">
          <span class="message-author">${comment.author}</span>
          <span class="message-time">${comment.time}</span>
        </div>
        <p class="message-text">${comment.text}</p>
      </div>
    `;
    chatMessages.appendChild(msg);
  });

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function renderAll() {
  updateStats();
  renderTasks();
  renderChat();
}

// Add new task
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;

  const newTask = {
    id: Date.now(),
    title,
    tag: tagSelect.value,
    completed: false,
    comments: [],
  };

  tasks.unshift(newTask);
  selectedTaskId = newTask.id;
  taskInput.value = "";
  saveTasks();
  renderAll();
});

// Add new team comment
chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  const activeTask = tasks.find((t) => t.id === selectedTaskId);
  if (!text || !activeTask) return;

  activeTask.comments.push({
    author: userSelect.value,
    time: "Just now",
    text,
  });

  chatInput.value = "";
  saveTasks();
  renderAll();
});

// Filter tab switching
filterTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterTabs.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

renderAll();
