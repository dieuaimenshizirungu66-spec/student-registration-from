
const form = document.getElementById("studentForm");
const idInput = document.getElementById("studentId");
const nameInput = document.getElementById("fullName");
const classInput = document.getElementById("studentClass");
const genderInput = document.getElementById("gender");
const emailInput = document.getElementById("email");

const table = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const totalStudents = document.getElementById("totalStudents");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

let students = [];

try {
    const saved = JSON.parse(
        localStorage.getItem("schoolStudents") || "[]"
    );

    if (Array.isArray(saved)) {
        students = saved.filter(student =>
            student &&
            typeof student.id === "string" &&
            typeof student.name === "string" &&
            typeof student.studentClass === "string" &&
            typeof student.gender === "string" &&
            typeof student.email === "string"
        );
    }
} catch {
    students = [];
}

let editingId = null;

function saveStudents() {
    try {
        localStorage.setItem(
            "schoolStudents",
            JSON.stringify(students)
        );
        return true;
    } catch {
        showMessage("Could not save records in this browser.", true);
        return false;
    }
}

function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#dc2626" : "#15803d";
}

function renderStudents() {
    const search = searchInput.value.trim().toLowerCase();

    const filtered = students.filter(student =>
        student.id.toLowerCase().includes(search) ||
        student.name.toLowerCase().includes(search)
    );

    totalStudents.textContent = students.length;
    table.replaceChildren();

    if (filtered.length === 0) {
        const row = table.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 6;
        cell.textContent = students.length === 0
            ? "No students registered yet."
            : "No matching students found.";
        return;
    }

    filtered.forEach(student => {
        const row = table.insertRow();

        [
            student.id,
            student.name,
            student.studentClass,
            student.gender,
            student.email || "—"
        ].forEach(value => {
            const cell = row.insertCell();
            cell.textContent = value;
        });

        const actions = row.insertCell();

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.type = "button";
        editBtn.dataset.action = "edit";
        editBtn.dataset.id = student.id;

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.type = "button";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = student.id;
        deleteBtn.style.background = "#dc2626";

        actions.append(editBtn, deleteBtn);
    });
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const student = {
        id: idInput.value.trim(),
        name: nameInput.value.trim(),
        studentClass: classInput.value.trim(),
        gender: genderInput.value,
        email: emailInput.value.trim()
    };

    if (!student.id || !student.name || !student.studentClass) {
        showMessage("Please fill in all required fields.", true);
        return;
    }

    const duplicate = students.some(existing =>
        existing.id.toLowerCase() === student.id.toLowerCase() &&
        existing.id !== editingId
    );

    if (duplicate) {
        showMessage("That student ID already exists.", true);
        return;
    }

    const previousStudents = [...students];

    if (editingId !== null) {
        students = students.map(existing =>
            existing.id === editingId ? student : existing
        );
    } else {
        students.push(student);
    }

    if (!saveStudents()) {
        students = previousStudents;
        return;
    }

    showMessage(
        editingId !== null
            ? "Student updated successfully!"
            : "Student registered successfully!"
    );

    resetForm();
    renderStudents();
});

table.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const student = students.find(item => item.id === id);

    if (!student) return;

    if (button.dataset.action === "edit") {
        editingId = student.id;

        idInput.value = student.id;
        idInput.readOnly = true;
        nameInput.value = student.name;
        classInput.value = student.studentClass;
        genderInput.value = student.gender;
        emailInput.value = student.email;

        submitBtn.textContent = "Save Changes";
        cancelBtn.hidden = false;
        showMessage("Editing " + student.name);
        form.scrollIntoView({ behavior: "smooth" });
    }

    if (button.dataset.action === "delete") {
        if (!confirm("Delete student " + student.name + "?")) {
            return;
        }

        const previousStudents = [...students];
        students = students.filter(item => item.id !== id);

        if (!saveStudents()) {
            students = previousStudents;
            renderStudents();
            return;
        }

        if (editingId === id) resetForm();

        showMessage("Student deleted successfully.");
        renderStudents();
    }
});

function resetForm() {
    form.reset();
    editingId = null;
    idInput.readOnly = false;
    submitBtn.textContent = "Add Student";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", () => {
    resetForm();
    showMessage("Editing cancelled.");
});

searchInput.addEventListener("input", renderStudents);

renderStudents();
