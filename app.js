// Initial sample employee records
let employees = [
    { id: 1, name: "Ananya Sen", role: "Lead Engineer", dept: "Engineering", email: "ananya.sen@staffflow.com", status: "On-site" },
    { id: 2, name: "Rohan Mehta", role: "Product Designer", dept: "Design", email: "rohan.mehta@staffflow.com", status: "Remote" },
    { id: 3, name: "Priya Nair", role: "HR Manager", dept: "HR", email: "priya.nair@staffflow.com", status: "Hybrid" },
    { id: 4, name: "Kabir Das", role: "Growth Marketer", dept: "Marketing", email: "kabir.das@staffflow.com", status: "On Leave" },
    { id: 5, name: "Meera Kapoor", role: "Financial Analyst", dept: "Finance", email: "meera.kapoor@staffflow.com", status: "On-site" }
];

let announcements = [
    { title: "Welcome to StaffFlow", body: "Use the directory filters above to locate any team member quickly." }
];

const deptIcons = {
    Engineering: "💻",
    Design: "🎨",
    Marketing: "📣",
    HR: "🤝",
    Finance: "📊"
};

// DOM references
const tbody = document.getElementById("employee-tbody");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");
const deptFilter = document.getElementById("dept-filter");
const statusFilter = document.getElementById("status-filter");
const departmentsGrid = document.getElementById("departments-grid");

const form = document.getElementById("employee-form");
const formTitle = document.getElementById("form-title");
const formSubmitBtn = document.getElementById("form-submit-btn");
const formCancelBtn = document.getElementById("form-cancel-btn");
const empIdInput = document.getElementById("emp-id");
const empNameInput = document.getElementById("emp-name");
const empRoleInput = document.getElementById("emp-role");
const empDeptInput = document.getElementById("emp-dept");
const empStatusInput = document.getElementById("emp-status");
const empEmailInput = document.getElementById("emp-email");

const annForm = document.getElementById("announcement-form");
const annList = document.getElementById("announcements-list");
const subscribeForm = document.getElementById("subscribe-form");
const toastEl = document.getElementById("toast");

// Utility: Toast notification
let toastTimer;
function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove("show");
    }, 3000);
}

// Render overview stats
function renderStats() {
    document.getElementById("stat-total").textContent = employees.length;
    document.getElementById("stat-active").textContent = employees.filter(
        e => e.status === "On-site" || e.status === "Hybrid" || e.status === "Remote"
    ).length;
    document.getElementById("stat-leave").textContent = employees.filter(
        e => e.status === "On Leave"
    ).length;

    const uniqueDepts = new Set(employees.map(e => e.dept));
    document.getElementById("stat-depts").textContent = uniqueDepts.size;
}

// Render department cards
function renderDepartments() {
    const counts = {};
    employees.forEach(emp => {
        counts[emp.dept] = (counts[emp.dept] || 0) + 1;
    });

    departmentsGrid.innerHTML = Object.keys(deptIcons).map(dept => `
        <div class="feature-card">
            <div class="icon">${deptIcons[dept]}</div>
            <h3>${dept}</h3>
            <p>${counts[dept] || 0} ${(counts[dept] || 0) === 1 ? "Employee" : "Employees"}</p>
        </div>
    `).join("");
}

// Get badge class based on status
function getBadgeClass(status) {
    if (status === "On-site") return "badge-onsite";
    if (status === "Hybrid") return "badge-hybrid";
    if (status === "Remote") return "badge-remote";
    return "badge-leave";
}

// Render filtered employee table
function renderTable() {
    const query = searchInput.value.trim().toLowerCase();
    const dept = deptFilter.value;
    const status = statusFilter.value;

    const filtered = employees.filter(emp => {
        const matchesSearch =
            emp.name.toLowerCase().includes(query) ||
            emp.role.toLowerCase().includes(query) ||
            emp.email.toLowerCase().includes(query);
        const matchesDept = dept === "All" || emp.dept === dept;
        const matchesStatus = status === "All" || emp.status === status;
        return matchesSearch && matchesDept && matchesStatus;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = "";
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";
    tbody.innerHTML = filtered.map(emp => `
        <tr>
            <td><strong>${emp.name}</strong></td>
            <td>${emp.role}</td>
            <td>${emp.dept}</td>
            <td>${emp.email}</td>
            <td><span class="badge ${getBadgeClass(emp.status)}">${emp.status}</span></td>
            <td>
                <button class="action-btn btn-edit" data-id="${emp.id}">Edit</button>
                <button class="action-btn btn-delete" data-id="${emp.id}">Delete</button>
            </td>
        </tr>
    `).join("");
}

// Render announcements
function renderAnnouncements() {
    annList.innerHTML = announcements.map(item => `
        <div class="announcement-item">
            <strong>${item.title}</strong>
            <span>${item.body}</span>
        </div>
    `).join("");
}

// Re-render all dynamic views
function renderAll() {
    renderStats();
    renderDepartments();
    renderTable();
    renderAnnouncements();
}

// Reset employee form to Add mode
function resetForm() {
    form.reset();
    empIdInput.value = "";
    formTitle.textContent = "Add New Employee";
    formSubmitBtn.textContent = "Add Employee";
    formCancelBtn.style.display = "none";
}

// Handle Add / Edit Employee submit
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = empIdInput.value;
    const payload = {
        name: empNameInput.value.trim(),
        role: empRoleInput.value.trim(),
        dept: empDeptInput.value,
        status: empStatusInput.value,
        email: empEmailInput.value.trim()
    };

    if (id) {
        const index = employees.findIndex(emp => emp.id === Number(id));
        if (index !== -1) {
            employees[index] = { id: Number(id), ...payload };
            showToast(`Updated ${payload.name}'s record.`);
        }
    } else {
        const newId = employees.length ? Math.max(...employees.map(emp => emp.id)) + 1 : 1;
        employees.push({ id: newId, ...payload });
        showToast(`Added ${payload.name} to the directory.`);
    }

    resetForm();
    renderAll();
});

formCancelBtn.addEventListener("click", resetForm);

// Handle Edit / Delete buttons via event delegation
tbody.addEventListener("click", (e) => {
    const target = e.target;
    const id = Number(target.dataset.id);
    if (!id) return;

    if (target.classList.contains("btn-edit")) {
        const emp = employees.find(item => item.id === id);
        if (!emp) return;

        empIdInput.value = emp.id;
        empNameInput.value = emp.name;
        empRoleInput.value = emp.role;
        empDeptInput.value = emp.dept;
        empStatusInput.value = emp.status;
        empEmailInput.value = emp.email;

        formTitle.textContent = "Edit Employee";
        formSubmitBtn.textContent = "Save Changes";
        formCancelBtn.style.display = "inline-block";

        document.getElementById("manage").scrollIntoView({ behavior: "smooth" });
    }

    if (target.classList.contains("btn-delete")) {
        const emp = employees.find(item => item.id === id);
        employees = employees.filter(item => item.id !== id);
        showToast(`Removed ${emp ? emp.name : "employee"}.`);
        renderAll();
    }
});

// Live search & filters
searchInput.addEventListener("input", renderTable);
deptFilter.addEventListener("change", renderTable);
statusFilter.addEventListener("change", renderTable);

// Announcements form
annForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("ann-title").value.trim();
    const body = document.getElementById("ann-body").value.trim();
    announcements.unshift({ title, body });
    annForm.reset();
    renderAnnouncements();
    showToast("Announcement posted.");
});

// Subscribe form
subscribeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("sub-email").value.trim();
    subscribeForm.reset();
    showToast(`Subscribed ${email} to HR Digest.`);
});

// Initial render
renderAll();
