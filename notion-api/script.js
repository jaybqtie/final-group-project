const taskList = document.getElementById("taskList");
const loadingBox = document.getElementById("loadingBox");
const messageBox = document.getElementById("messageBox");
const searchInput = document.getElementById("searchInput");
const taskForm = document.getElementById("taskForm");

const taskInput = document.getElementById("taskInput");
const statusSelect = document.getElementById("statusSelect");
const dueDateInput = document.getElementById("dueDateInput");
const addBtn = document.getElementById("addBtn");

let allTasks = [];

// --------------------
// UI Helpers
// --------------------

// Ipapakita o itatago ang loading box depende sa value ng 'show'.
// (Show or hide the loading box depending on the value of 'show')
function showLoading(show) {
  loadingBox.classList.toggle("hidden", !show);
}

// Magpapakita ng message sa user, pwedeng success o error.
// (Show a message to the user, can be success or error)
function showMessage(text, type = "success") {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
  messageBox.classList.remove("hidden");

  setTimeout(() => messageBox.classList.add("hidden"), 2500);
}

// Ire-render lahat ng tasks sa UI. Kung walang tasks, magpapakita ng "No results found." na message.
// (Render all tasks in the UI. If no tasks, show "No results found." message)
function renderTasks(tasks) {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    taskList.innerHTML = `<p>No results found.</p>`;
    return;
  }

  tasks.forEach(task => {
    const titleArr = task.properties["Task name"].title;
    const title = titleArr.length ? titleArr[0].plain_text : "(No name)";
    const status = task.properties.Status.status?.name || "Not started";
    const due = task.properties["Due date"].date?.start || "No due date";

    const badgeClass =
      status === "Done" ? "done" :
      status === "In progress" ? "in-progress" : "not-started";

    const div = document.createElement("div");
    div.className = "task-item";
    div.innerHTML = `
      <div>
        <h3>${title}</h3>
        <p>📅 ${due}</p>
        <span class="badge ${badgeClass}">${status}</span>
      </div>
      <div class="actions">
        <button data-id="${task.id}">Mark Done</button>
      </div>
    `;
    taskList.appendChild(div);
  });
}

// --------------------
// Fetch Local JSON
// --------------------

// Kukunin ang tasks mula sa local na tasks.json file at ipapakita sa UI.
// (Fetch tasks from the local tasks.json file and display them in the UI)
async function loadMockTasks() {
  try {
    showLoading(true);
    const res = await fetch("tasks.json");
    if (!res.ok) throw new Error("Failed to load tasks.json");

    const data = await res.json();
    allTasks = data.results;
    renderTasks(allTasks);
  } catch (err) {
    showMessage(err.message, "error");
  } finally {
    showLoading(false);
  }
}

// --------------------
// Search
// --------------------
searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = allTasks.filter(task => {
    const titleArr = task.properties["Task name"].title;
    const title = titleArr.length ? titleArr[0].plain_text : "";
    return title.toLowerCase().includes(q);
  });
  renderTasks(filtered);
});

// --------------------
// Add Task (Mock)
// --------------------
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = taskInput.value.trim();
  if (!name) {
    showMessage("Task name cannot be empty!", "error");
    return;
  }

  addBtn.disabled = true;

  // Mock create new task object
  const newTask = {
    id: "mock_" + Date.now(),
    properties: {
      "Task name": { title: [{ plain_text: name }] },
      Status: { status: { name: statusSelect.value } },
      "Due date": { date: dueDateInput.value ? { start: dueDateInput.value } : null }
    }
  };

  allTasks.unshift(newTask);
  renderTasks(allTasks);

  taskForm.reset();
  showMessage("Task added (mock) ✅");
  addBtn.disabled = false;
});

// --------------------
// Mark Done (Mock)
// --------------------
taskList.addEventListener("click", (e) => {
  if (!e.target.dataset.id) return;

  const id = e.target.dataset.id;
  const task = allTasks.find(t => t.id === id);

  if (task) {
    task.properties.Status.status.name = "Done";
    renderTasks(allTasks);
    showMessage("Task marked as Done ✅");
  }
});

// Load on start
loadMockTasks();
