// App State
let currentUser = null;
let users = JSON.parse(localStorage.getItem("users")) || [];
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// DOM Elements
const app = document.getElementById("app");

// Initialize the app
function initApp() {
  // Check if user is logged in
  const loggedInUser = localStorage.getItem("currentUser");
  if (loggedInUser) {
    currentUser = JSON.parse(loggedInUser);
    renderDashboard();
  } else {
    renderAuthForm();
  }

  // Start the countdown timer for tasks
  setInterval(updateCountdowns, 1000);
}

// Authentication Functions
function renderAuthForm(isSignUp = false) {
  app.innerHTML = `
                <header>
                    <div class="logo">
                        <i class="fas fa-tasks"></i> TaskReminder
                    </div>
                    <div class="nav-items">
                        <button class="theme-toggle" id="themeToggle">
                            <i class="fas fa-moon"></i>
                        </button>
                    </div>
                </header>
                <div class="auth-container">
                    <div class="auth-form">
                        <h2>${isSignUp ? "Create Account" : "Sign In"}</h2>
                        <form id="authForm">
                            ${
                              isSignUp
                                ? `
                                <div class="form-group">
                                    <label for="name">Full Name</label>
                                    <input type="text" id="name" class="form-control" required>
                                </div>
                            `
                                : ""
                            }
                            <div class="form-group">
                                <label for="email">Email</label>
                                <input type="email" id="email" class="form-control" required>
                            </div>
                            <div class="form-group">
                                <label for="password">Password</label>
                                <div class="password-container">
                                    <input type="password" id="password" class="form-control" required>
                                    <button type="button" class="toggle-password" id="togglePassword">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                </div>
                                ${
                                  isSignUp
                                    ? '<div class="form-text">Password must be at least 6 characters long.</div>'
                                    : ""
                                }
                            </div>
                            <button type="submit" class="btn btn-primary" style="width: 100%">
                                ${isSignUp ? "Sign Up" : "Sign In"}
                            </button>
                        </form>
                        <div class="auth-link">
                            ${
                              isSignUp
                                ? "Already have an account?"
                                : "Don't have an account?"
                            } 
                            <a href="#" id="switchAuth">${
                              isSignUp ? "Sign In" : "Sign Up"
                            }</a>
                        </div>
                    </div>
                </div>
            `;

  // Add event listeners
  document.getElementById("authForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (isSignUp) {
      handleSignUp();
    } else {
      handleSignIn();
    }
  });

  document.getElementById("switchAuth").addEventListener("click", (e) => {
    e.preventDefault();
    renderAuthForm(!isSignUp);
  });

  document
    .getElementById("togglePassword")
    .addEventListener("click", togglePasswordVisibility);
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
}

function handleSignUp() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // Validate inputs
  if (password.length < 6) {
    alert("Password must be at least 6 characters long");
    return;
  }

  // Check if user already exists
  if (users.find((user) => user.email === email)) {
    alert("User with this email already exists");
    return;
  }

  // Create new user
  const newUser = { id: Date.now().toString(), name, email, password };
  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));

  // Set as current user
  currentUser = newUser;
  localStorage.setItem("currentUser", JSON.stringify(currentUser));

  renderDashboard();
}

function handleSignIn() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // Find user
  const user = users.find(
    (user) => user.email === email && user.password === password
  );

  if (user) {
    currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    renderDashboard();
  } else {
    alert("Invalid email or password");
  }
}

function handleSignOut() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  renderAuthForm();
}

function togglePasswordVisibility() {
  const passwordInput = document.getElementById("password");
  const toggleIcon = document.querySelector("#togglePassword i");

  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    toggleIcon.classList.replace("fa-eye", "fa-eye-slash");
  } else {
    passwordInput.type = "password";
    toggleIcon.classList.replace("fa-eye-slash", "fa-eye");
  }
}

// Dashboard Functions
function renderDashboard() {
  const userTasks = tasks.filter((task) => task.userId === currentUser.id);
  const pendingTasks = userTasks.filter((task) => !task.completed);
  const completedTasks = userTasks.filter((task) => task.completed);
  const urgentTasks = userTasks.filter(
    (task) => isTaskUrgent(task) && !task.completed
  );

  app.innerHTML = `
                <header>
                    <div class="logo">
                        <i class="fas fa-tasks"></i> TaskReminder
                    </div>
                    <div class="nav-items">
                        <span>Hello, ${currentUser.name}</span>
                        <button class="theme-toggle" id="themeToggle">
                            <i class="fas fa-moon"></i>
                        </button>
                        <button class="btn btn-danger" id="signOut">Sign Out</button>
                    </div>
                </header>
                <div class="container">
                    <div class="dashboard-header">
                        <h1 class="welcome-text">Your Tasks</h1>
                        <button class="btn btn-primary" id="addTaskBtn">Add New Task</button>
                    </div>

                    <div class="task-stats">
                        <div class="stat-card">
                            <h3>${userTasks.length}</h3>
                            <p>Total Tasks</p>
                        </div>
                        <div class="stat-card">
                            <h3>${pendingTasks.length}</h3>
                            <p>Pending Tasks</p>
                        </div>
                        <div class="stat-card">
                            <h3>${completedTasks.length}</h3>
                            <p>Completed Tasks</p>
                        </div>
                        <div class="stat-card">
                            <h3>${urgentTasks.length}</h3>
                            <p>Urgent Tasks</p>
                        </div>
                    </div>

                    <div class="task-filters">
                        <button class="filter-btn ${
                          currentFilter === "all" ? "active" : ""
                        }" data-filter="all">All Tasks</button>
                        <button class="filter-btn ${
                          currentFilter === "pending" ? "active" : ""
                        }" data-filter="pending">Pending</button>
                        <button class="filter-btn ${
                          currentFilter === "completed" ? "active" : ""
                        }" data-filter="completed">Completed</button>
                    </div>

                    <div class="task-sections">
                        <div class="task-section">
                            <h3>Pending Tasks (${pendingTasks.length})</h3>
                            <ul class="task-list" id="pendingTasks">
                                ${
                                  pendingTasks.length
                                    ? pendingTasks
                                        .filter((task) => filterTask(task))
                                        .map((task) => renderTaskItem(task))
                                        .join("")
                                    : '<div class="empty-state">No pending tasks</div>'
                                }
                            </ul>
                        </div>
                        <div class="task-section">
                            <h3>Completed Tasks (${completedTasks.length})</h3>
                            <ul class="task-list" id="completedTasks">
                                ${
                                  completedTasks.length
                                    ? completedTasks
                                        .filter((task) => filterTask(task))
                                        .map((task) => renderTaskItem(task))
                                        .join("")
                                    : '<div class="empty-state">No completed tasks</div>'
                                }
                            </ul>
                        </div>
                    </div>
                </div>
            `;

  // Add event listeners
  document.getElementById("signOut").addEventListener("click", handleSignOut);
  document
    .getElementById("addTaskBtn")
    .addEventListener("click", () => renderTaskModal());
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);

  // Add filter event listeners
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      currentFilter = e.target.dataset.filter;
      renderDashboard();
    });
  });

  // Add task action listeners
  attachTaskEventListeners();
}

function filterTask(task) {
  if (currentFilter === "all") return true;
  if (currentFilter === "pending") return !task.completed;
  if (currentFilter === "completed") return task.completed;
  return true;
}

function renderTaskItem(task) {
  const dueDate = new Date(task.dueDate);
  const now = new Date();
  const timeDiff = dueDate - now;
  const isUrgent = timeDiff > 0 && timeDiff < 60000; // Less than 1 minute

  return `
    <li class="task-item ${task.completed ? "completed" : ""} ${
    isUrgent ? "urgent" : ""
  }" data-id="${task.id}">
      <div class="task-title">
        <span>${task.title}</span>
        <span class="urgent-icon" style="display: ${
          isUrgent ? "inline" : "none"
        }">⏰</span>
      </div>
      <div class="task-due">
        Due: ${formatDate(dueDate)}
        <span class="countdown" style="display: ${
          isUrgent ? "inline" : "none"
        }">${isUrgent ? `(${Math.floor(timeDiff / 1000)}s)` : ""}</span>
      </div>
      <p>${task.description}</p>
      <div class="task-actions">
        ${
          !task.completed
            ? `<button class="btn btn-primary complete-task">Complete</button>`
            : `<button class="btn btn-primary undo-complete">Undo</button>`
        }
        <button class="btn btn-primary edit-task">Edit</button>
        <button class="btn btn-danger delete-task">Delete</button>
      </div>
    </li>
  `;
}

function attachTaskEventListeners() {
  // Complete task buttons
  document.querySelectorAll(".complete-task").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const taskId = e.target.closest(".task-item").dataset.id;
      completeTask(taskId);
    });
  });

  // Undo complete buttons
  document.querySelectorAll(".undo-complete").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const taskId = e.target.closest(".task-item").dataset.id;
      undoCompleteTask(taskId);
    });
  });

  // Edit task buttons
  document.querySelectorAll(".edit-task").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const taskId = e.target.closest(".task-item").dataset.id;
      const task = tasks.find((t) => t.id === taskId);
      renderTaskModal(task);
    });
  });

  // Delete task buttons
  document.querySelectorAll(".delete-task").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const taskId = e.target.closest(".task-item").dataset.id;
      deleteTask(taskId);
    });
  });
}

// Task Modal
function renderTaskModal(task = null) {
  const isEdit = task !== null;
  const modal = document.createElement("div");
  modal.className = "modal-backdrop";
  modal.innerHTML = `
                <div class="modal">
                    <div class="modal-header">
                        <h2>${isEdit ? "Edit Task" : "Add New Task"}</h2>
                        <button class="close">&times;</button>
                    </div>
                    <form id="taskForm">
                        <div class="modal-body">
                            <div class="form-group">
                                <label for="taskTitle">Title</label>
                                <input type="text" id="taskTitle" class="form-control" value="${
                                  isEdit ? task.title : ""
                                }" required>
                            </div>
                            <div class="form-group">
                                <label for="taskDescription">Description</label>
                                <textarea id="taskDescription" class="form-control" rows="3">${
                                  isEdit ? task.description : ""
                                }</textarea>
                            </div>
                            <div class="form-group">
                                <label for="taskDueDate">Due Date & Time</label>
                                <div class="datetime-input">
                                    <input type="date" id="taskDueDate" class="form-control" value="${
                                      isEdit
                                        ? formatDateForInput(task.dueDate)
                                        : ""
                                    }" required>
                                    <input type="time" id="taskDueTime" class="form-control" value="${
                                      isEdit
                                        ? formatTimeForInput(task.dueDate)
                                        : ""
                                    }" required>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-danger" id="cancelTask">Cancel</button>
                            <button type="submit" class="btn btn-primary">${
                              isEdit ? "Update Task" : "Add Task"
                            }</button>
                        </div>
                    </form>
                </div>
            `;

  app.appendChild(modal);

  // Add event listeners
  modal
    .querySelector(".close")
    .addEventListener("click", () => app.removeChild(modal));
  modal
    .querySelector("#cancelTask")
    .addEventListener("click", () => app.removeChild(modal));
  modal.querySelector("#taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleTaskSubmit(task, modal);
  });
}

function handleTaskSubmit(task, modal) {
  const title = document.getElementById("taskTitle").value;
  const description = document.getElementById("taskDescription").value;
  const date = document.getElementById("taskDueDate").value;
  const time = document.getElementById("taskDueTime").value;

  // Validate due date is not in the past
  const dueDate = new Date(`${date}T${time}`);
  if (dueDate < new Date()) {
    alert("Due date must be in the future");
    return;
  }

  if (task) {
    // Update existing task
    task.title = title;
    task.description = description;
    task.dueDate = dueDate.toISOString();
  } else {
    // Create new task
    const newTask = {
      id: Date.now().toString(),
      userId: currentUser.id,
      title,
      description,
      dueDate: dueDate.toISOString(),
      completed: false,
    };
    tasks.push(newTask);
  }

  localStorage.setItem("tasks", JSON.stringify(tasks));
  app.removeChild(modal);
  renderDashboard();
}

// Task Actions
function completeTask(taskId) {
  const task = tasks.find((t) => t.id === taskId);
  if (task) {
    task.completed = true;
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderDashboard();
  }
}

function undoCompleteTask(taskId) {
  const task = tasks.find((t) => t.id === taskId);
  if (task) {
    task.completed = false;
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderDashboard();
  }
}

function deleteTask(taskId) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks = tasks.filter((t) => t.id !== taskId);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderDashboard();
  }
}

// Countdown and Notifications
function updateCountdowns() {
  const now = new Date();
  const userTasks = tasks.filter(
    (task) => task.userId === currentUser.id && !task.completed
  );

  userTasks.forEach((task) => {
    const dueDate = new Date(task.dueDate);
    const timeDiff = dueDate - now;
    const taskEl = document.querySelector(`.task-item[data-id="${task.id}"]`);

    if (!taskEl) return; // Skip if element doesn't exist

    const isUrgent = timeDiff > 0 && timeDiff < 60000; // Less than 1 minute
    const countdownEl = taskEl.querySelector(".countdown");
    const urgentIcon = taskEl.querySelector(".urgent-icon");

    // Update countdown text
    if (countdownEl && isUrgent) {
      countdownEl.textContent = `(${Math.floor(timeDiff / 1000)}s)`;
      countdownEl.style.display = "inline";
    } else if (countdownEl) {
      countdownEl.style.display = "none";
    }

    // Update urgent class and icon
    if (isUrgent) {
      taskEl.classList.add("urgent");
      if (urgentIcon) urgentIcon.style.display = "inline";
    } else {
      taskEl.classList.remove("urgent");
      if (urgentIcon) urgentIcon.style.display = "none";
    }

    // If task is overdue
    if (timeDiff <= 0 && !task.notified) {
      showNotification(`Task "${task.title}" is now overdue!`);
      task.notified = true;
      localStorage.setItem("tasks", JSON.stringify(tasks));
    }
  });
}

function isTaskUrgent(task) {
  const dueDate = new Date(task.dueDate);
  const now = new Date();
  const timeDiff = dueDate - now;
  return timeDiff > 0 && timeDiff < 60000;
}

function showNotification(message) {
  // Check if notification already exists
  if (document.querySelector(".notification")) return;

  const notification = document.createElement("div");
  notification.className = "notification";
  notification.innerHTML = `
                <i class="fas fa-bell"></i>
                <span>${message}</span>
                <button class="close" style="margin-left: 10px">&times;</button>
            `;

  document.body.appendChild(notification);

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (document.body.contains(notification)) {
      document.body.removeChild(notification);
    }
  }, 5000);

  // Close button
  notification.querySelector(".close").addEventListener("click", () => {
    document.body.removeChild(notification);
  });
}

// Theme Toggle
function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  const themeIcon = document.querySelector("#themeToggle i");

  if (document.body.classList.contains("dark-mode")) {
    themeIcon.classList.replace("fa-moon", "fa-sun");
    localStorage.setItem("theme", "dark");
  } else {
    themeIcon.classList.replace("fa-sun", "fa-moon");
    localStorage.setItem("theme", "light");
  }
}

// Check saved theme
function checkSavedTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    const themeIcon = document.querySelector("#themeToggle i");
    if (themeIcon) {
      themeIcon.classList.replace("fa-moon", "fa-sun");
    }
  }
}

// Utility Functions
function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDateForInput(dateString) {
  const date = new Date(dateString);
  return date.toISOString().split("T")[0];
}

function formatTimeForInput(dateString) {
  const date = new Date(dateString);
  return date.toTimeString().substring(0, 5);
}

// Initialize the app
function initialize() {
  initApp();
  checkSavedTheme();
}

// Start the app
initialize();
