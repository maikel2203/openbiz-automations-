
const workflowList = document.getElementById("workflowList");
const addButton = document.getElementById("addWorkflow");

let workflows = JSON.parse(
    localStorage.getItem("openbizWorkflows")
) || [];

let completedTasks = 0;

function saveWorkflows() {
    localStorage.setItem(
        "openbizWorkflows",
        JSON.stringify(workflows)
    );
}

function renderWorkflows() {
    workflowList.innerHTML = "";

    workflows.forEach((workflow, index) => {
        const card = document.createElement("div");
        card.className = "workflow-card";

        const title = document.createElement("h3");
        title.textContent = workflow.name;

        const description = document.createElement("p");
        description.textContent = workflow.description;

        const status = document.createElement("div");
        status.className = "status";
        status.textContent = workflow.active ? "● Active" : "● Paused";

        const actions = document.createElement("div");
        actions.className = "workflow-actions";

        const toggleButton = document.createElement("button");
        toggleButton.textContent = workflow.active ? "Pause" : "Activate";
        toggleButton.addEventListener("click", () => {
            workflows[index].active = !workflows[index].active;
            saveWorkflows();
            renderWorkflows();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            workflows.splice(index, 1);
            saveWorkflows();
            renderWorkflows();
        });

        actions.append(toggleButton, deleteButton);
        card.append(title, description, status, actions);
        workflowList.appendChild(card);
    });

    document.getElementById("totalWorkflows").textContent =
        workflows.length;

    document.getElementById("activeWorkflows").textContent =
        workflows.filter(item => item.active).length;

    document.getElementById("completedTasks").textContent =
        completedTasks;
}

addButton.addEventListener("click", () => {
    const name = prompt("Enter workflow name:");

    if (!name || !name.trim()) return;

    const description = prompt("Describe your workflow:");

    workflows.push({
        name: name.trim(),
        description: description?.trim() || "No description provided.",
        active: true
    });

    saveWorkflows();
    renderWorkflows();
});

renderWorkflows();

