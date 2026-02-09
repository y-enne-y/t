
// State
let notes = [];
let activeNoteId = null;

// DOM Elements
const notesListEl = document.getElementById('notes-list');
const addNoteBtn = document.getElementById('add-note-btn');
const noteTitleInput = document.getElementById('note-title');
const noteBodyInput = document.getElementById('note-body');
const deleteNoteBtn = document.getElementById('delete-note-btn');

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    loadNotes();
    renderNotesList();
    
    // Select first note if available
    if (notes.length > 0) {
        selectNote(notes[0].id);
    } else {
        // Prepare UI for empty state or new note
        selectNote(null);
    }
});

// Event Listeners
addNoteBtn.addEventListener('click', () => {
    const newNote = createNote();
    selectNote(newNote.id);
    noteTitleInput.focus();
});

noteTitleInput.addEventListener('input', (e) => {
    updateNote(activeNoteId, { title: e.target.value });
});

noteBodyInput.addEventListener('input', (e) => {
    updateNote(activeNoteId, { body: e.target.value });
});

deleteNoteBtn.addEventListener('click', () => {
    if (activeNoteId) {
        if (confirm('Are you sure you want to delete this note?')) {
            deleteNote(activeNoteId);
        }
    }
});

// Functions
function loadNotes() {
    const savedNotes = localStorage.getItem('sleek-notes-app');
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
        // Sort by updated/created date desc
        notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }
}

function saveNotes() {
    localStorage.setItem('sleek-notes-app', JSON.stringify(notes));
    renderNotesList();
}

function createNote() {
    const newNote = {
        id: Date.now().toString(),
        title: '',
        body: '',
        updatedAt: new Date().toISOString()
    };
    
    notes.unshift(newNote);
    saveNotes();
    return newNote;
}

function updateNote(id, { title, body }) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    if (title !== undefined) note.title = title;
    if (body !== undefined) note.body = body;
    note.updatedAt = new Date().toISOString();

    // Move updated note to top
    notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    saveNotes();
}

function deleteNote(id) {
    notes = notes.filter(n => n.id !== id);
    saveNotes();
    
    if (notes.length > 0) {
        selectNote(notes[0].id);
    } else {
        selectNote(null);
    }
}

function selectNote(id) {
    activeNoteId = id;
    
    // Update List UI
    document.querySelectorAll('.note-item').forEach(el => {
        el.classList.toggle('active', el.dataset.id === id);
    });

    // Update Inputs
    if (id) {
        const note = notes.find(n => n.id === id);
        if (note) {
            noteTitleInput.value = note.title;
            noteBodyInput.value = note.body;
            noteTitleInput.disabled = false;
            noteBodyInput.disabled = false;
            deleteNoteBtn.style.display = 'block';
        } else {
            // Note not found logic?
            selectNote(null);
        }
    } else {
        noteTitleInput.value = '';
        noteBodyInput.value = '';
        noteTitleInput.placeholder = 'Create a new note to start...';
        noteTitleInput.disabled = true;
        noteBodyInput.disabled = true;
        deleteNoteBtn.style.display = 'none';
    }
}

function renderNotesList() {
    notesListEl.innerHTML = '';
    
    if (notes.length === 0) {
        notesListEl.innerHTML = '<div style="padding: 1rem; color: var(--text-secondary); text-align: center;">No notes yet</div>';
        return;
    }

    notes.forEach(note => {
        const el = document.createElement('div');
        el.className = `note-item ${note.id === activeNoteId ? 'active' : ''}`;
        el.dataset.id = note.id;
        
        const titleText = note.title || 'Untitled Note';
        const bodyText = note.body || 'No content';
        const dateText = new Date(note.updatedAt).toLocaleDateString(undefined, {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        el.innerHTML = `
            <div class="note-item-title">${escapeHtml(titleText)}</div>
            <div class="note-item-preview">${escapeHtml(bodyText)}</div>
            <div class="note-item-date">${dateText}</div>
        `;
        
        el.addEventListener('click', () => {
            selectNote(note.id);
        });
        
        notesListEl.appendChild(el);
    });
}

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}
