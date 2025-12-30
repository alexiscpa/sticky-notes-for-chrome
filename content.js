// Content script for handling text selection and page interactions

// Listen for keyboard shortcuts (optional enhancement)
document.addEventListener('keydown', (e) => {
  // Ctrl+Shift+S or Cmd+Shift+S to save selection
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'S') {
    e.preventDefault();
    const selectedText = window.getSelection().toString().trim();

    if (selectedText) {
      saveSelectionToNote(selectedText);
    }
  }
});

// Function to save selected text to note
function saveSelectionToNote(selectedText) {
  const pageInfo = {
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString()
  };

  // Send message to background script to open side panel
  chrome.runtime.sendMessage({
    action: 'openSidePanelWithText',
    selectedText,
    pageInfo
  });
}

// Optional: Add a floating button when text is selected
let floatingButton = null;

document.addEventListener('mouseup', (e) => {
  // Remove existing button
  if (floatingButton) {
    floatingButton.remove();
    floatingButton = null;
  }

  const selectedText = window.getSelection().toString().trim();

  if (selectedText && selectedText.length > 0) {
    // Create floating button
    floatingButton = document.createElement('div');
    floatingButton.id = 'sticky-note-float-btn';
    floatingButton.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
        <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>
    `;
    floatingButton.style.cssText = `
      position: absolute;
      background: linear-gradient(135deg, #8b5cf6, #ec4899);
      color: white;
      padding: 8px;
      border-radius: 50%;
      cursor: pointer;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      transition: transform 0.2s;
      left: ${e.pageX + 10}px;
      top: ${e.pageY - 40}px;
    `;

    floatingButton.addEventListener('mouseenter', () => {
      floatingButton.style.transform = 'scale(1.1)';
    });

    floatingButton.addEventListener('mouseleave', () => {
      floatingButton.style.transform = 'scale(1)';
    });

    floatingButton.addEventListener('click', (e) => {
      e.stopPropagation();
      saveSelectionToNote(selectedText);
      floatingButton.remove();
      floatingButton = null;
      window.getSelection().removeAllRanges();
    });

    document.body.appendChild(floatingButton);

    // Remove button after 3 seconds
    setTimeout(() => {
      if (floatingButton) {
        floatingButton.remove();
        floatingButton = null;
      }
    }, 3000);
  }
});

// Remove button when clicking elsewhere
document.addEventListener('mousedown', () => {
  if (floatingButton) {
    floatingButton.remove();
    floatingButton = null;
  }
});
