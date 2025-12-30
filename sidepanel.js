// State management
let notes = [];
let currentPageInfo = null;
let isLinkedToPage = false;

// DOM Elements
const notesList = document.getElementById('notesList');
const emptyState = document.getElementById('emptyState');
const addNoteBtn = document.getElementById('addNoteBtn');
const newNoteForm = document.getElementById('newNoteForm');
const cancelNote = document.getElementById('cancelNote');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const noteContent = document.getElementById('noteContent');
const linkToPageBtn = document.getElementById('linkToPageBtn');
const pageInfo = document.getElementById('pageInfo');
const pageTitle = document.getElementById('pageTitle');
const pageUrl = document.getElementById('pageUrl');
const searchInput = document.getElementById('searchInput');
const toggleDarkMode = document.getElementById('toggleDarkMode');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Smart Sticky Notes: Initializing...');

  try {
    await loadNotes();
    console.log('Loaded notes:', notes.length);

    await loadDarkModePreference();
    await getCurrentPageInfo();

    renderNotes();
    setupEventListeners();

    console.log('Smart Sticky Notes: Initialization complete!');
  } catch (error) {
    console.error('Initialization error:', error);
  }

  // Listen for messages from background/content scripts
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'createNoteWithSelection') {
      showNewNoteForm();
      noteContent.value = message.selectedText || '';
      if (message.pageInfo) {
        currentPageInfo = message.pageInfo;
        isLinkedToPage = true;
        updatePageInfoDisplay();
      }
    }
  });
});

// Setup event listeners
function setupEventListeners() {
  console.log('Setting up event listeners...');

  if (addNoteBtn) {
    addNoteBtn.addEventListener('click', showNewNoteForm);
    console.log('✓ Add note button listener added');
  } else {
    console.error('❌ Add note button not found!');
  }

  if (cancelNote) {
    cancelNote.addEventListener('click', hideNewNoteForm);
  }

  if (saveNoteBtn) {
    saveNoteBtn.addEventListener('click', saveNote);
  }

  if (linkToPageBtn) {
    linkToPageBtn.addEventListener('click', togglePageLink);
  }

  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
    console.log('✓ Search input listener added');
  }

  if (toggleDarkMode) {
    toggleDarkMode.addEventListener('click', toggleDarkModePreference);
    console.log('✓ Dark mode toggle listener added');
  }

  console.log('Event listeners setup complete!');
}

// Load notes from storage
async function loadNotes() {
  const data = await chrome.storage.sync.get('notes');
  notes = data.notes || [];
}

// Save notes to storage
async function saveNotesToStorage() {
  await chrome.storage.sync.set({ notes });
}

// Get current page info
async function getCurrentPageInfo() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      currentPageInfo = {
        url: tab.url,
        title: tab.title,
        timestamp: new Date().toISOString()
      };
    }
  } catch (error) {
    console.error('Error getting current page info:', error);
  }
}

// Generate UUID
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Show new note form
function showNewNoteForm() {
  newNoteForm.classList.remove('hidden');
  addNoteBtn.classList.add('hidden');
  noteContent.focus();
}

// Hide new note form
function hideNewNoteForm() {
  newNoteForm.classList.add('hidden');
  addNoteBtn.classList.remove('hidden');
  noteContent.value = '';
  isLinkedToPage = false;
  pageInfo.classList.add('hidden');
}

// Toggle page link
async function togglePageLink() {
  if (!isLinkedToPage) {
    await getCurrentPageInfo();
    isLinkedToPage = true;
    updatePageInfoDisplay();
  } else {
    isLinkedToPage = false;
    pageInfo.classList.add('hidden');
    linkToPageBtn.classList.remove('bg-primary', 'text-white');
    linkToPageBtn.classList.add('bg-gray-200', 'dark:bg-gray-700');
  }
}

// Update page info display
function updatePageInfoDisplay() {
  if (isLinkedToPage && currentPageInfo) {
    pageInfo.classList.remove('hidden');
    pageTitle.textContent = currentPageInfo.title;
    pageUrl.textContent = currentPageInfo.url;
    linkToPageBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700');
    linkToPageBtn.classList.add('bg-primary', 'text-white');
  }
}

// Save note
async function saveNote() {
  const content = noteContent.value.trim();

  if (!content) {
    alert('Please enter some content for your note');
    return;
  }

  const note = {
    id: generateUUID(),
    content,
    timestamp: new Date().toISOString(),
    tags: []
  };

  if (isLinkedToPage && currentPageInfo) {
    note.url = currentPageInfo.url;
    note.title = currentPageInfo.title;
  }

  notes.unshift(note);
  await saveNotesToStorage();
  renderNotes();
  hideNewNoteForm();
}

// Delete note
async function deleteNote(id) {
  if (!confirm('Are you sure you want to delete this note?')) {
    return;
  }

  notes = notes.filter(note => note.id !== id);
  await saveNotesToStorage();
  renderNotes();
}

// Render notes
function renderNotes(filteredNotes = null) {
  const notesToRender = filteredNotes !== null ? filteredNotes : notes;

  if (notesToRender.length === 0) {
    emptyState.classList.remove('hidden');
    notesList.innerHTML = '';
    notesList.appendChild(emptyState);
    return;
  }

  emptyState.classList.add('hidden');
  notesList.innerHTML = '';

  notesToRender.forEach(note => {
    const noteElement = createNoteElement(note);
    notesList.appendChild(noteElement);
  });
}

// Create note element
function createNoteElement(note) {
  const div = document.createElement('div');
  div.className = 'bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow';

  // Render markdown content
  let renderedContent;
  try {
    // Check which marked API is available
    if (typeof marked === 'function') {
      renderedContent = marked(note.content);
    } else if (marked && typeof marked.parse === 'function') {
      renderedContent = marked.parse(note.content);
    } else {
      // Fallback: just escape HTML and preserve line breaks
      renderedContent = escapeHtml(note.content).replace(/\n/g, '<br>');
    }
  } catch (error) {
    console.error('Markdown rendering error:', error);
    renderedContent = escapeHtml(note.content).replace(/\n/g, '<br>');
  }

  div.innerHTML = `
    <div class="flex items-start justify-between mb-2">
      <div class="flex-1">
        ${note.title ? `
          <div class="flex items-center gap-2 mb-2">
            <svg class="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
            </svg>
            <a href="${note.url}" target="_blank" class="text-sm font-medium text-primary hover:underline truncate">
              ${escapeHtml(note.title)}
            </a>
          </div>
        ` : ''}
        <div class="prose prose-sm dark:prose-invert max-w-none">
          ${renderedContent}
        </div>
      </div>
      <button class="delete-btn ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0" data-id="${note.id}">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
        </svg>
      </button>
    </div>
    <div class="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
      <span class="text-xs text-gray-500 dark:text-gray-400">
        ${formatDate(note.timestamp)}
      </span>
      ${note.url ? `
        <a href="${note.url}" target="_blank" class="text-xs text-gray-500 dark:text-gray-400 hover:text-primary truncate max-w-[200px]" title="${escapeHtml(note.url)}">
          ${getDomain(note.url)}
        </a>
      ` : ''}
    </div>
  `;

  // Add delete event listener
  const deleteBtn = div.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', () => deleteNote(note.id));

  return div;
}

// Handle search
function handleSearch(e) {
  const query = e.target.value.toLowerCase().trim();

  if (!query) {
    renderNotes();
    return;
  }

  const filtered = notes.filter(note => {
    const contentMatch = note.content.toLowerCase().includes(query);
    const urlMatch = note.url?.toLowerCase().includes(query);
    const titleMatch = note.title?.toLowerCase().includes(query);
    return contentMatch || urlMatch || titleMatch;
  });

  renderNotes(filtered);
}

// Dark mode management
async function loadDarkModePreference() {
  const data = await chrome.storage.sync.get('darkMode');
  const isDark = data.darkMode ?? window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

async function toggleDarkModePreference() {
  const isDark = document.documentElement.classList.toggle('dark');
  await chrome.storage.sync.set({ darkMode: isDark });
}

// Utility functions
function formatDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

function getDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
