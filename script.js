document.addEventListener("DOMContentLoaded", () => {
  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!loggedInUser) {
    window.location.href = "login.html";
    return;
  }

  const currentTimeEl = document.getElementById("current-time");
  const profileNameEl = document.getElementById("profile-name");
  const profileTitleEl = document.getElementById("profile-title");
  const taskInput = document.getElementById("task-input");
  const dueDateInput = document.getElementById("due-date");
  const priorityLevel = document.getElementById("priority-level");
  const addTaskBtn = document.getElementById("add-task-btn");
  const filterDateInput = document.getElementById("filter-date");
  const clearFilterBtn = document.getElementById("clear-filter-btn");

  const todoList = document.getElementById("todo-list");
  const doneList = document.getElementById("done-list");
  const todoListHigh = document.getElementById("todo-list-high");
  const todoListMedium = document.getElementById("todo-list-medium");
  const todoListLow = document.getElementById("todo-list-low");
  const doneListHigh = document.getElementById("done-list-high");
  const doneListMedium = document.getElementById("done-list-medium");
  const doneListLow = document.getElementById("done-list-low");

  const deleteAllBtn = document.getElementById("delete-all-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const notificationBar = document.getElementById("notification-bar");

  const editModal = document.getElementById("edit-modal");
  const closeBtn = document.querySelector(".close-btn");
  const editTaskId = document.getElementById("edit-task-id");
  const editTaskInput = document.getElementById("edit-task-input");
  const editDueDate = document.getElementById("edit-due-date");
  const editPriorityLevel = document.getElementById("edit-priority-level");
  const saveEditBtn = document.getElementById("save-edit-btn");

  profileNameEl.textContent = loggedInUser.username;
  profileTitleEl.textContent = loggedInUser.title;
  let tasks =
    JSON.parse(localStorage.getItem(loggedInUser.username + "_tasks")) || [];
  const today = new Date().toISOString().split("T")[0];
  dueDateInput.value = today;

  const checkUrgentTasks = () => {
    const urgentTasks = tasks.filter((task) => {
      if (task.priority !== "high" || task.isDone) return false;
      const dueDate = new Date(task.dueDate);
      const today = new Date();
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(today.getDate() + 3);
      return dueDate >= today && dueDate <= threeDaysFromNow;
    });

    if (urgentTasks.length > 0) {
      notificationBar.textContent = `You have ${urgentTasks.length} high-priority task(s) due soon!`;
      notificationBar.classList.add("show");
    } else {
      notificationBar.classList.remove("show");
    }
  };

  const updateTime = () => {
    const now = new Date();
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    currentTimeEl.textContent = now.toLocaleDateString("en-US", options);
  };

  const saveAndRender = () => {
    localStorage.setItem(
      loggedInUser.username + "_tasks",
      JSON.stringify(tasks),
    );
    renderTasks();
    checkUrgentTasks();
  };

  const createTaskElement = (task) => {
    const li = document.createElement("li");
    li.dataset.id = task.id;
    li.dataset.priority = task.priority;
    if (task.isDone) li.classList.add("done");

    const formattedDate = new Date(
      task.dueDate + "T00:00:00",
    ).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    li.innerHTML = `
        <div style="display: flex; align-items: center; width: 100%;">
            <input type="checkbox" class="task-checkbox" ${task.isDone ? "checked" : ""}>
            <div class="task-info">
                <span class="task-content">${task.text}</span>
                <span class="task-due-date">Due: ${formattedDate}</span>
            </div>
            <div class="task-actions">
                <button class="edit-btn" title="Edit">✏️</button>
                <button class="delete-btn" title="Delete">🗑️</button>
            </div>
        </div>
    `;
    return li;
  };

  const renderTasks = () => {
    todoListHigh.innerHTML = "";
    todoListMedium.innerHTML = "";
    todoListLow.innerHTML = "";
    doneListHigh.innerHTML = "";
    doneListMedium.innerHTML = "";
    doneListLow.innerHTML = "";

    const filterDate = filterDateInput.value;
    const tasksToRender = filterDate
      ? tasks.filter((task) => task.dueDate === filterDate)
      : tasks;

    const listMap = {
      todo: { high: todoListHigh, medium: todoListMedium, low: todoListLow },
      done: { high: doneListHigh, medium: doneListMedium, low: doneListLow },
    };

    tasksToRender.forEach((task) => {
      const taskElement = createTaskElement(task);
      const section = task.isDone ? "done" : "todo";
      const priority = task.priority || "low";
      const container = listMap[section]?.[priority] || todoListLow;
      container.appendChild(taskElement);
    });
  };

  const addTask = () => {
    const text = taskInput.value.trim();
    const priority = priorityLevel.value;
    const dueDate = dueDateInput.value;

    if (!text) return alert("Please enter a task description.");
    if (!dueDate) return alert("Please select a due date for the task.");

    const selectedDate = new Date(dueDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (selectedDate < now)
      return alert("The selected due date cannot be in the past.");

    tasks.push({ id: Date.now(), text, priority, dueDate, isDone: false });
    taskInput.value = "";
    saveAndRender();
  };

  const handleListClick = (e) => {
    const taskLi = e.target.closest("li");
    if (!taskLi) return;

    const taskId = Number(taskLi.dataset.id);
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (e.target.classList.contains("task-checkbox")) {
      task.isDone = e.target.checked;
      saveAndRender();
    }

    if (e.target.classList.contains("delete-btn")) {
      tasks = tasks.filter((t) => t.id !== taskId);
      saveAndRender();
    }

    if (e.target.classList.contains("edit-btn")) {
      openEditModal(task);
    }
  };

  const openEditModal = (task) => {
    editTaskId.value = task.id;
    editTaskInput.value = task.text;
    editDueDate.value = task.dueDate;
    editPriorityLevel.value = task.priority;
    editModal.style.display = "block";
  };

  const closeEditModal = () => {
    editModal.style.display = "none";
  };

  const saveEditedTask = () => {
    const taskId = Number(editTaskId.value);
    const task = tasks.find((t) => t.id === taskId);

    if (task) {
      task.text = editTaskInput.value.trim();
      task.dueDate = editDueDate.value;
      task.priority = editPriorityLevel.value;

      if (!task.text) return alert("Task description cannot be empty.");

      saveAndRender();
      closeEditModal();
    }
  };

  const deleteAllTasks = () => {
    if (
      tasks.length > 0 &&
      confirm("Are you sure you want to delete all tasks?")
    ) {
      tasks = [];
      saveAndRender();
    }
  };

  const clearFilter = () => {
    filterDateInput.value = "";
    renderTasks();
  };

  const logout = () => {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html";
  };

  addTaskBtn.addEventListener("click", addTask);
  deleteAllBtn.addEventListener("click", deleteAllTasks);
  clearFilterBtn.addEventListener("click", clearFilter);
  filterDateInput.addEventListener("change", renderTasks);
  todoList.addEventListener("click", handleListClick);
  doneList.addEventListener("click", handleListClick);
  logoutBtn.addEventListener("click", logout);

  closeBtn.addEventListener("click", closeEditModal);
  saveEditBtn.addEventListener("click", saveEditedTask);
  window.addEventListener("click", (e) => {
    if (e.target === editModal) closeEditModal();
  });

  updateTime();
  renderTasks();
  checkUrgentTasks();
});
