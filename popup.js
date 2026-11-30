const phrases = [
    "user-friendly", "easy to use", "fast", "efficient", "intuitive",
    "simple", "nice", "good looking", "robust", "works well",
    "clean", "modern", "smooth", "responsive", "flexible"
];

let sections = []; 
let discarded = [];  

function openTab(evt, tabName) {
    const tabcontent = document.getElementsByClassName("tabcontent");
    for (let i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }

    const tablinks = document.getElementsByClassName("tablinks");
    for (let i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove("active");
    }

    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.classList.add("active");
}

document.querySelectorAll(".tablinks").forEach(function (btn) {
    btn.addEventListener("click", function (evt) {
        openTab(evt, btn.dataset.tab);
    });
});

function saveData() {
    chrome.storage.local.set({ sections: sections, discarded: discarded });
}

function loadData() {
    chrome.storage.local.get(["sections", "discarded"], function (data) {
        sections = data.sections || [];
        discarded = data.discarded || [];
        renderSections();
        renderWarnings();
    });
}

function countWords(text) {
    const trimmed = text.trim();
    if (trimmed === "") {
        return 0;
    }
    return trimmed.split(/\s+/).length;
}

function getStatus(count, limit) {
    if (limit <= 0) return "red";
    if (count > limit) return "red";
    const ratio = count / limit;
    if (1 > ratio >= 0.95) return "green";
    if (0.95 > ratio >= 0.75) return "teal";
    if (0.75 > ratio >= 0.50) return "blue";
    if (0.50 > ratio >= 0.25) return "yellow";
    return "red";
}

function updateTotal() {
    let totalCount = 0;
    let totalLimit = 0;
    sections.forEach(function (s) {
        totalCount += countWords(s.text);
        totalLimit += s.limit;
    });
    document.getElementById("total").textContent =
        "Total: " + totalCount + " / " + totalLimit;
}

function createSectionBox(section) {
    const box = document.createElement("div");
    box.className = "section-box";

    const header = document.createElement("div");
    header.className = "section-header";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "name-input";
    nameInput.value = section.name;

    const limitInput = document.createElement("input");
    limitInput.type = "number";
    limitInput.min = 1;
    limitInput.className = "limit-input";
    limitInput.value = section.limit;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";

    header.append(nameInput, limitInput, deleteBtn);

    const textarea = document.createElement("textarea");
    textarea.rows = 5;
    textarea.value = section.text;

    const counter = document.createElement("p");
    counter.className = "counter";

    function update() {
        const count = countWords(section.text);
        counter.textContent = count + " / " + section.limit;

        box.classList.remove("orange", "red");
        const status = getStatus(count, section.limit);
        if (status !== "normal") {
            box.classList.add(status);
        }
        updateTotal();
    }

    textarea.addEventListener("input", function () {
        section.text = textarea.value;
        update();
        saveData();
    });

    nameInput.addEventListener("change", function () {
        const newName = nameInput.value.trim();
        if (newName === "") {
            alert("Name cannot be empty.");
            nameInput.value = section.name;
            return;
        }
        section.name = newName;
        saveData();
    });

    limitInput.addEventListener("change", function () {
        const newLimit = Number(limitInput.value);
        if (!Number.isInteger(newLimit) || newLimit <= 0) {
            alert("Limit must be a whole number greater than 0.");
            limitInput.value = section.limit;
            return;
        }
        section.limit = newLimit;
        update();
        saveData();
    });

    deleteBtn.addEventListener("click", function () {
        if (confirm("Delete section \"" + section.name + "\"?")) {
            sections = sections.filter(function (s) {
                return s.id !== section.id;
            });
            saveData();
            renderSections();
        }
    });

    box.append(header, textarea, counter);
    update();
    return box;
}

function renderSections() {
    const container = document.getElementById("sections");
    container.innerHTML = "";
    sections.forEach(function (section) {
        container.appendChild(createSectionBox(section));
    });
    updateTotal();
}

function addSection() {
    const nameInput = document.getElementById("new-name");
    const limitInput = document.getElementById("new-limit");
    const error = document.getElementById("add-error");

    const name = nameInput.value.trim();
    const limit = Number(limitInput.value);

    if (name === "") {
        error.textContent = "Section name cannot be empty.";
        return;
    }
    if (!Number.isInteger(limit) || limit <= 0) {
        error.textContent = "Limit must be a whole number greater than 0.";
        return;
    }

    error.textContent = "";
    sections.push({ id: Date.now(), name: name, limit: limit, text: "" });
    nameInput.value = "";
    limitInput.value = "";
    saveData();
    renderSections();
}

document.getElementById("add-button").addEventListener("click", addSection);

function renderWarnings() {
    const text = document.getElementById("criteria-text").value.toLowerCase();
    const list = document.getElementById("warnings");
    list.innerHTML = "";

    const found = phrases.filter(function (phrase) {
        return text.includes(phrase) && !discarded.includes(phrase);
    });

    found.forEach(function (phrase) {
        const li = document.createElement("li");
        li.textContent = "Untestable phrase: \"" + phrase + "\"";

        const btn = document.createElement("button");
        btn.textContent = "Discard";
        btn.addEventListener("click", function () {
            discarded.push(phrase);
            saveData();
            renderWarnings();
        });

        li.appendChild(btn);
        list.appendChild(li);
    });

    document.getElementById("no-warnings").style.display =
        found.length === 0 ? "block" : "none";
}

document.getElementById("criteria-text").addEventListener("input", renderWarnings);

loadData();
document.getElementById("defaultOpen").click();