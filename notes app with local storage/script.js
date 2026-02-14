// State variables
let currentEditId = null;

// Load notes from localStorage when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadNotes();
});

function loadNotes() {
    const notes = getNotesFromStorage();
    displayNotes(notes);
    updateTotalNotes(notes.length);
}

function getNotesFromStorage() {
    const notes = localStorage.getItem('notes');
    
    if (notes === null) {
        return [];
    } else {
        return JSON.parse(notes);
    }
}

function saveNotesToStorage(notes) {
    localStorage.setItem('notes', JSON.stringify(notes));
}

// ADD NOTE FUNCTION
function addNote() {
    const titleInput = document.getElementById('noteTitle');
    const contentInput = document.getElementById('noteContent');
    
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (title === '' || content === '') {
        alert('Please enter both title and content for the note!');
        return;
    }

    const notes = getNotesFromStorage();
    
    const note = {
        id: Date.now(),
        title: title,
        content: content,
        date: new Date().toLocaleString(),
        lastEdited: null
    };

    notes.push(note);
    saveNotesToStorage(notes);
    
    // Clear input fields
    titleInput.value = '';
    contentInput.value = '';
    
    // Refresh display
    displayNotes(notes);
    updateTotalNotes(notes.length);
    
    showNotification('Note added successfully!', 'success');
}

// EDIT NOTE FUNCTION
function editNote(id) {
    const notes = getNotesFromStorage();
    let noteToEdit = null;
    
    // Find the note to edit
    for (let i = 0; i < notes.length; i++) {
        if (notes[i].id === id) {
            noteToEdit = notes[i];
            break;
        }
    }
    
    if (noteToEdit === null) {
        alert('Note not found!');
        return;
    }
    
    // Populate form with note data
    document.getElementById('noteTitle').value = noteToEdit.title;
    document.getElementById('noteContent').value = noteToEdit.content;
    
    // Store the ID of note being edited
    currentEditId = id;
    
    // Switch button visibility
    document.getElementById('addBtn').style.display = 'none';
    document.getElementById('updateBtn').style.display = 'block';
    document.getElementById('cancelBtn').style.display = 'block';
    
    // Remove highlight from all notes first
    const cards = document.querySelectorAll('.note-card');
    for (let i = 0; i < cards.length; i++) {
        cards[i].classList.remove('edit-mode');
    }
    
    // Highlight the note being edited
    const noteCards = document.querySelectorAll('.note-card');
    for (let i = 0; i < noteCards.length; i++) {
        const cardId = parseInt(noteCards[i].getAttribute('data-id'));
        if (cardId === id) {
            noteCards[i].classList.add('edit-mode');
            noteCards[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
            break;
        }
    }
    
    // Scroll to input
    document.getElementById('noteTitle').scrollIntoView({ behavior: 'smooth' });
}

// UPDATE NOTE FUNCTION
function updateNote() {
    const titleInput = document.getElementById('noteTitle');
    const contentInput = document.getElementById('noteContent');
    
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (title === '' || content === '') {
        alert('Please enter both title and content for the note!');
        return;
    }
    
    if (currentEditId === null) {
        alert('No note is being edited!');
        resetEditMode();
        return;
    }

    let notes = getNotesFromStorage();
    let updatedNotes = [];
    
    for (let i = 0; i < notes.length; i++) {
        if (notes[i].id === currentEditId) {
            // Update this note
            updatedNotes.push({
                id: currentEditId,
                title: title,
                content: content,
                date: notes[i].date,
                lastEdited: new Date().toLocaleString()
            });
        } else {
            // Keep other notes as is
            updatedNotes.push(notes[i]);
        }
    }
    
    saveNotesToStorage(updatedNotes);
    
    // Clear input fields
    titleInput.value = '';
    contentInput.value = '';
    
    // Refresh display
    displayNotes(updatedNotes);
    updateTotalNotes(updatedNotes.length);
    resetEditMode();
    
    showNotification('Note updated successfully!', 'success');
}

// CANCEL EDIT FUNCTION
function cancelEdit() {
    // Clear input fields
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    
    // Remove highlight from all notes
    const cards = document.querySelectorAll('.note-card');
    for (let i = 0; i < cards.length; i++) {
        cards[i].classList.remove('edit-mode');
    }
    
    resetEditMode();
}

function resetEditMode() {
    currentEditId = null;
    
    // Reset button visibility
    document.getElementById('addBtn').style.display = 'block';
    document.getElementById('updateBtn').style.display = 'none';
    document.getElementById('cancelBtn').style.display = 'none';
}

// DELETE NOTE FUNCTION
function deleteNote(id) {
    const userConfirmed = confirm('Are you sure you want to delete this note?');
    
    if (userConfirmed) {
        let notes = getNotesFromStorage();
        let updatedNotes = [];
        
        for (let i = 0; i < notes.length; i++) {
            if (notes[i].id !== id) {
                updatedNotes.push(notes[i]);
            }
        }
        
        saveNotesToStorage(updatedNotes);
        
        if (currentEditId === id) {
            resetEditMode();
        }
        
        displayNotes(updatedNotes);
        updateTotalNotes(updatedNotes.length);
        
        showNotification('Note deleted successfully!', 'info');
    }
}

// CLEAR ALL NOTES FUNCTION
function clearAllNotes() {
    const userConfirmed = confirm('Are you sure you want to delete all notes?');
    
    if (userConfirmed) {
        localStorage.removeItem('notes');
        resetEditMode();
        displayNotes([]);
        updateTotalNotes(0);
        showNotification('All notes cleared!', 'warning');
    }
}

// DISPLAY NOTES FUNCTION
function displayNotes(notes) {
    const container = document.getElementById('notesContainer');
    
    if (notes.length === 0) {
        container.innerHTML = '<div class="empty-message">🌟 No notes yet. Create your first note in 3D!</div>';
        return;
    }
    
    let html = '';
    
    for (let i = 0; i < notes.length; i++) {
        const note = notes[i];
        const isEditing = (note.id === currentEditId);
        const editModeClass = isEditing ? 'edit-mode' : '';
        
        let lastEditedText = '';
        if (note.lastEdited) {
            lastEditedText = `<small>🕒 Last edited: ${note.lastEdited}</small>`;
        }
        
        html += `
            <div class="note-card ${editModeClass}" data-id="${note.id}">
                <div class="note-actions">
                    <button class="edit-btn" onclick="editNote(${note.id})" title="Edit note">✏️</button>
                    <button class="delete-btn" onclick="deleteNote(${note.id})" title="Delete note">🗑️</button>
                </div>
                <h3>${escapeHtml(note.title)}</h3>
                <p>${escapeHtml(note.content).replace(/\n/g, '<br>')}</p>
                <small>📅 Created: ${note.date}</small>
                ${lastEditedText}
            </div>
        `;
    }
    
    container.innerHTML = html;
    
    // Reinitialize 3D effects for new cards
    init3DEffects();
}

function init3DEffects() {
    // Add 3D tilt effect to note cards
    const cards = document.querySelectorAll('.note-card');
    
    for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        
        card.addEventListener('mousemove', function(e) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            card.style.transform = `translateZ(50px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        });
        
        card.addEventListener('mouseleave', function() {
            card.style.transform = 'translateZ(0) rotateX(0) rotateY(0) scale(1)';
        });
    }
}

function updateTotalNotes(count) {
    document.getElementById('totalNotes').textContent = count;
}

function showNotification(message, type) {
    // Simple alert for now - you can enhance this with 3D notifications
    alert(message);
}

// Helper function to prevent XSS attacks
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Keyboard shortcuts
document.getElementById('noteContent').addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'Enter') {
        if (currentEditId === null) {
            addNote();
        } else {
            updateNote();
        }
    } else if (e.key === 'Escape') {
        cancelEdit();
    }
});

// Make functions globally available
window.addNote = addNote;
window.editNote = editNote;
window.updateNote = updateNote;
window.cancelEdit = cancelEdit;
window.deleteNote = deleteNote;
window.clearAllNotes = clearAllNotes;