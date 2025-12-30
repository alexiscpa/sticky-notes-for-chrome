// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ windowId: tab.windowId });
});

// Create context menu on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'saveToStickyNote',
    title: 'Save to Sticky Note',
    contexts: ['selection']
  });

  console.log('Smart Sticky Notes extension installed successfully!');
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'saveToStickyNote') {
    const selectedText = info.selectionText;

    // Get page info
    const pageInfo = {
      url: tab.url,
      title: tab.title,
      timestamp: new Date().toISOString()
    };

    // Open side panel
    await chrome.sidePanel.open({ windowId: tab.windowId });

    // Send message to side panel with selected text and page info
    // We need to wait a bit for the side panel to load
    setTimeout(() => {
      chrome.runtime.sendMessage({
        action: 'createNoteWithSelection',
        selectedText,
        pageInfo
      });
    }, 300);
  }
});

// Listen for messages from content scripts or side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'openSidePanelWithText') {
    chrome.sidePanel.open({ windowId: sender.tab.windowId }).then(() => {
      // Forward the message to the side panel
      chrome.runtime.sendMessage({
        action: 'createNoteWithSelection',
        selectedText: message.selectedText,
        pageInfo: message.pageInfo
      });
    });
  }
});
