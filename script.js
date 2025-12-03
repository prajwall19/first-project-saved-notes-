let currentEmail = "";
let currentPassword = "";
let editIndex = -1;

// LOGIN
document.getElementById("loginBtn").addEventListener("click", login);
document.getElementById("writeNoteBtn").addEventListener("click", showNoteSection);
document.getElementById("uploadPhotoBtn").addEventListener("click", showPhotoSection);
document.getElementById("refreshBtn").addEventListener("click", loadStored);
document.getElementById("saveNoteBtn").addEventListener("click", saveNote);
document.getElementById("savePhotoBtn").addEventListener("click", savePhoto);
document.getElementById("saveEditBtn").addEventListener("click", saveEditedNote);
document.getElementById("closeEditBtn").addEventListener("click", closeEdit);

function login() {
    currentEmail = document.getElementById("emailInput").value.trim();
    currentPassword = document.getElementById("passwordInput").value.trim();

    if (!currentEmail || !currentPassword) {
        alert("Enter both email & password!");
        return;
    }

    document.getElementById("options").classList.remove("hidden");
    document.getElementById("display").classList.remove("hidden");
    loadStored();
}

function showNoteSection() {
    document.getElementById("noteSection").classList.remove("hidden");
    document.getElementById("photoSection").classList.add("hidden");
}

function showPhotoSection() {
    document.getElementById("photoSection").classList.remove("hidden");
    document.getElementById("noteSection").classList.add("hidden");
}

// SAVE NOTE
function saveNote() {
    let text = document.getElementById("noteArea").value.trim();
    if (!text) return alert("Cannot save empty note!");

    fetch("/saveNote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentEmail, note: text })
    })
    .then(res => res.json())
    .then(() => {
        document.getElementById("noteArea").value = "";
        loadStored();
    });
}

// SAVE PHOTO
function savePhoto() {
    let file = document.getElementById("photoInput").files[0];
    if (!file) return alert("Select a photo!");

    let formData = new FormData();
    formData.append("photo", file);
    formData.append("email", currentEmail);

    fetch("/savePhoto", { method: "POST", body: formData })
        .then(res => res.json())
        .then(() => loadStored());
}

// LOAD DATA
function loadStored() {
    fetch(`/loadData/${currentEmail}`)
        .then(res => res.json())
        .then(data => {
            // Notes
            let list = document.getElementById("noteList");
            list.innerHTML = "";
            data.notes.forEach((note, i) => {
                list.innerHTML += `
                    <div>
                        <p>${note}</p>
                        <button onclick="editNote(${i})">Edit</button>
                        <button onclick="deleteNote(${i})">Delete</button>
                    </div>`;
            });

            // Photo
            document.getElementById("storedImage").src = data.photos[0] ? `/data/${data.photos[0]}` : "";
        });
}

// EDIT NOTE
function editNote(i) {
    editIndex = i;
    fetch(`/loadData/${currentEmail}`)
        .then(res => res.json())
        .then(data => {
            document.getElementById("editText").value = data.notes[i];
            document.getElementById("editPopup").style.display = "block";
        });
}

function closeEdit() {
    document.getElementById("editPopup").style.display = "none";
}

function saveEditedNote() {
    let newText = document.getElementById("editText").value.trim();
    if (!newText) return alert("Note cannot be empty!");

    fetch(`/loadData/${currentEmail}`)
        .then(res => res.json())
        .then(data => {
            data.notes[editIndex] = newText;
            return fetch("/saveNoteBatch", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: currentEmail, notes: data.notes })
            });
        })
        .then(() => {
            closeEdit();
            loadStored();
        });
}

// DELETE NOTE
function deleteNote(i) {
    fetch(`/loadData/${currentEmail}`)
        .then(res => res.json())
        .then(data => {
            data.notes.splice(i, 1);
            return fetch("/saveNoteBatch", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: currentEmail, notes: data.notes })
            });
        })
        .then(() => loadStored());
}
