const STORAGE_KEY = "openbizWorkflows";

const workflowList = document.getElementById("workflowList");
const addButton = document.getElementById("addWorkflow");
const dialog = document.getElementById("workflowDialog");
const form = document.getElementById("workflowForm");
const searchInput = document.getElementById("workflowSearch");
const statusFilter = document.getElementById("statusFilter");
const toast = document.getElementById("toast");

let workflows = loadWorkflows();
let editingId = null;
let toastTimer;

function loadWorkflows() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(saved)) return [];
        return saved.map((item) => ({
            id: item.id || createId(),
            name: String(item.name || "Untitled workflow"),
            description: String(item.description || "No description provided."),
            active: Boolean(item.active),
            createdAt: item.createdAt || new Date().toISOString()
        }));
    } catch (error) {
        console.error("Could not read saved workflows:", error);
        return [];
    }
}

function createId() {
    return window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `workflow-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function saveWorkflows() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(workflows));
        return true;
    } catch (error) {
        console.error("Could not save workflows:", error);
        showToast("Could not save changes in this browser.");
        return false;
    }
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function renderWorkflows() {
    workflowList.replaceChildren();

    const total = workflows.length;
    const active = workflows.filter((workflow) => workflow.active).length;
    document.getElementById("totalWorkflows").textContent = total;
    document.getElementById("activeWorkflows").textContent = active;
    // Task execution is not connected yet, so do not report invented completions.
    document.getElementById("completedTasks").textContent = "—";

    const query = searchInput.value.trim().toLowerCase();
    const filter = statusFilter.value;
    const visible = workflows.filter((workflow) => {
        const matchesQuery = workflow.name.toLowerCase().includes(query)
            || workflow.description.toLowerCase().includes(query);
        const matchesStatus = filter === "all"
            || (filter === "active" && workflow.active)
            || (filter === "paused" && !workflow.active);
        return matchesQuery && matchesStatus;
    });

    if (visible.length === 0) {
        const empty = makeElement("div", "empty-state");
        empty.append(makeElement("div", "empty-icon", "✦"));
        empty.append(makeElement("h3", "", total ? "No matching workflows" : "Your workspace is ready"));
        empty.append(makeElement("p", "", total
            ? "Try another search or change the status filter."
            : "Create your first workflow to start organizing repetitive work."));
        if (total === 0) {
            const create = makeElement("button", "button button-primary", "＋ Create your first workflow");
            create.type = "button";
            create.addEventListener("click", openCreateDialog);
            empty.append(create);
        }
        workflowList.append(empty);
        return;
    }

    visible.forEach((workflow) => {
        const card = makeElement("article", "workflow-card");
        const top = makeElement("div", "workflow-card-top");
        const title = makeElement("h3", "", workflow.name);
        const status = makeElement("span", `status-pill ${workflow.active ? "active" : "paused"}`, workflow.active ? "Active" : "Paused");
        top.append(title, status);

        const description = makeElement("p", "", workflow.description);
        const created = new Date(workflow.createdAt);
        const meta = makeElement("div", "workflow-meta",
            `Created ${Number.isNaN(created.getTime()) ? "recently" : created.toLocaleDateString()}`);

        const actions = makeElement("div", "workflow-actions");
        const toggle = makeElement("button", "small-button", workflow.active ? "Pause" : "Activate");
        toggle.type = "button";
        toggle.addEventListener("click", () => {
            workflow.active = !workflow.active;
            if (saveWorkflows()) {
                renderWorkflows();
                showToast(workflow.active ? "Workflow activated." : "Workflow paused.");
            }
        });

        const edit = makeElement("button", "small-button", "Edit");
        edit.type = "button";
        edit.addEventListener("click", () => openEditDialog(workflow.id));

        const remove = makeElement("button", "small-button danger", "Delete");
        remove.type = "button";
        remove.addEventListener("click", () => {
            if (!window.confirm(`Delete "${workflow.name}"? This cannot be undone.`)) return;
            workflows = workflows.filter((item) => item.id !== workflow.id);
            if (saveWorkflows()) {
                renderWorkflows();
                showToast("Workflow deleted.");
            }
        });

        actions.append(toggle, edit, remove);
        card.append(top, description, meta, actions);
        workflowList.append(card);
    });
}

function openCreateDialog() {
    editingId = null;
    form.reset();
    document.getElementById("dialogTitle").textContent = "Create a workflow";
    document.getElementById("saveWorkflow").textContent = "Save workflow";
    dialog.showModal();
    document.getElementById("workflowName").focus();
}

function openEditDialog(id) {
    const workflow = workflows.find((item) => item.id === id);
    if (!workflow) return;
    editingId = id;
    form.elements.name.value = workflow.name;
    form.elements.description.value = workflow.description;
    document.getElementById("dialogTitle").textContent = "Edit workflow";
    document.getElementById("saveWorkflow").textContent = "Save changes";
    dialog.showModal();
    document.getElementById("workflowName").focus();
}

function closeDialog() {
    dialog.close();
    form.reset();
    editingId = null;
}

addButton.addEventListener("click", openCreateDialog);
document.getElementById("closeDialog").addEventListener("click", closeDialog);
document.getElementById("cancelDialog").addEventListener("click", closeDialog);
dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const description = form.elements.description.value.trim();
    if (!name) return;

    if (editingId) {
        const workflow = workflows.find((item) => item.id === editingId);
        if (workflow) {
            workflow.name = name;
            workflow.description = description || "No description provided.";
        }
    } else {
        workflows.unshift({
            id: createId(),
            name,
            description: description || "No description provided.",
            active: true,
            createdAt: new Date().toISOString()
        });
    }

    if (saveWorkflows()) {
        closeDialog();
        renderWorkflows();
        showToast(editingId ? "Workflow updated." : "Workflow created.");
    }
});

searchInput.addEventListener("input", renderWorkflows);
statusFilter.addEventListener("change", renderWorkflows);

document.getElementById("exportWorkflows").addEventListener("click", () => {
    const file = new Blob([JSON.stringify(workflows, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "openbiz-workflows.json";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Workflow backup downloaded.");
});

const importInput = document.getElementById("importFile");
document.getElementById("importWorkflows").addEventListener("click", () => importInput.click());
importInput.addEventListener("change", async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed)) throw new Error("The file must contain a JSON array.");
        const imported = parsed.map((item) => {
            if (!item || typeof item.name !== "string") throw new Error("A workflow is missing its name.");
            return {
                id: createId(),
                name: item.name.trim().slice(0, 70) || "Untitled workflow",
                description: String(item.description || "No description provided.").slice(0, 240),
                active: Boolean(item.active),
                createdAt: new Date().toISOString()
            };
        });
        if (imported.length && !window.confirm(`Import ${imported.length} workflow(s)? They will be added to your current list.`)) return;
        workflows = [...imported, ...workflows];
        if (saveWorkflows()) {
            renderWorkflows();
            showToast(`Imported ${imported.length} workflow(s).`);
        }
    } catch (error) {
        showToast(error.message || "Could not import this file.");
    } finally {
        importInput.value = "";
    }
});

renderWorkflows();
