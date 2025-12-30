# Smart Sticky Notes - Chrome Extension

A powerful, context-aware sticky notes Chrome extension built with Manifest V3. Take notes with markdown support, link them to web pages, and sync across all your devices.

## Features

- **Side Panel UI**: Persistent, non-intrusive note-taking interface using Chrome's Side Panel API
- **Context Awareness**: Automatically capture and link notes to the current webpage
- **Markdown Support**: Write notes with full markdown syntax (headers, lists, links, code blocks, etc.)
- **Cloud Sync**: Notes automatically sync across all your Chrome browsers via `chrome.storage.sync`
- **Search & Filter**: Quickly find notes by content, URL, or page title
- **Dark Mode**: Beautiful dark mode that respects your system preferences
- **Right-Click Save**: Select text on any webpage and save it to a note via context menu
- **Keyboard Shortcuts**: Press `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac) to save selected text
- **Floating Action Button**: Appears when you select text for quick note creation
- **Modern UI**: Clean, responsive interface built with Tailwind CSS

## Installation

### Option 1: Load Unpacked (Development)

1. **Download or Clone** this repository to your local machine

2. **Open Chrome Extensions Page**:
   - Navigate to `chrome://extensions/`
   - Or click the three-dot menu → More Tools → Extensions

3. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**:
   - Click "Load unpacked"
   - Select the `sticky-notes-chrome-extension` folder
   - The extension should now appear in your extensions list

5. **Pin the Extension** (optional):
   - Click the puzzle piece icon in the Chrome toolbar
   - Find "Smart Sticky Notes" and click the pin icon

### Option 2: Icons Setup

The extension requires three icon files in the `icons/` folder:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

**Quick Icon Generation**:
You can use any online favicon generator or create simple icons with a tool like:
- [RealFaviconGenerator](https://realfavicongenerator.net/)
- [Favicon.io](https://favicon.io/)
- Or use a placeholder icon from [IconScout](https://iconscout.com/)

For now, you can create a simple colored square as a placeholder:
1. Create an `icons` folder in the project directory
2. Create three PNG files with the sizes mentioned above
3. Use any simple icon or colored square

## Usage

### Creating a Note

**Method 1: Extension Icon**
1. Click the Smart Sticky Notes extension icon in your toolbar
2. Click the floating "+" button in the side panel
3. Write your note (markdown supported!)
4. Optionally click "Link to Current Page" to attach the current webpage
5. Click "Save Note"

**Method 2: Right-Click Context Menu**
1. Select any text on a webpage
2. Right-click and choose "Save to Sticky Note"
3. The side panel opens with the selected text pre-filled
4. Edit and save your note

**Method 3: Keyboard Shortcut**
1. Select text on any webpage
2. Press `Ctrl+Shift+S` (Windows/Linux) or `Cmd+Shift+S` (Mac)
3. The side panel opens with your selection

**Method 4: Floating Button**
1. Select text on any webpage
2. A floating button appears near your selection
3. Click it to save to a note

### Markdown Support

Smart Sticky Notes supports full markdown syntax:

```markdown
# Heading 1
## Heading 2
### Heading 3

**Bold text**
*Italic text*
~~Strikethrough~~

- Bullet list
- Item 2

1. Numbered list
2. Item 2

[Link text](https://example.com)

`inline code`

```
Code block
```

> Blockquote
```

### Searching Notes

Use the search bar at the top of the side panel to filter notes by:
- Note content
- Linked webpage URL
- Page title

### Dark Mode

Click the moon icon in the header to toggle dark mode. Your preference is saved and synced across devices.

### Deleting Notes

Click the trash icon on any note card to delete it. You'll be asked to confirm before deletion.

## Technical Details

### File Structure

```
sticky-notes-chrome-extension/
├── manifest.json          # Extension configuration (Manifest V3)
├── background.js          # Service worker for extension logic
├── sidepanel.html         # Main UI for the side panel
├── sidepanel.js          # Side panel logic and state management
├── content.js            # Content script for webpage interactions
├── styles.css            # Custom styles and Tailwind utilities
├── package.json          # Project metadata
├── README.md             # This file
└── icons/                # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Chrome APIs Used

- **`sidePanel`**: For the persistent side panel UI
- **`storage.sync`**: For cloud-synced note storage (up to 100KB per item, 8KB per item)
- **`tabs`**: For capturing current page information
- **`contextMenus`**: For right-click "Save to Sticky Note" feature
- **`activeTab`**: For accessing the active tab's content

### Libraries Used (via CDN)

- **Tailwind CSS**: Modern utility-first CSS framework
- **Marked.js**: Fast markdown parser and compiler

### Storage Schema

Notes are stored in `chrome.storage.sync` with the following structure:

```json
{
  "notes": [
    {
      "id": "uuid-v4-string",
      "content": "Note content with **markdown**",
      "timestamp": "2025-01-15T10:30:00.000Z",
      "url": "https://example.com",
      "title": "Example Page Title",
      "tags": []
    }
  ],
  "darkMode": true
}
```

## Storage Limitations

Chrome's `storage.sync` has the following limits:
- **Total storage**: 100KB
- **Max items**: 512
- **Max item size**: 8KB

For typical usage (text notes), you can store hundreds of notes. If you approach the limit, consider:
1. Deleting old/unused notes
2. Exporting notes to a file (future feature)
3. Using `chrome.storage.local` instead (unlimited, but no sync)

## Browser Compatibility

- **Chrome**: Version 114+ (Manifest V3 + Side Panel API)
- **Edge**: Version 114+ (Chromium-based)
- **Brave**: Version 1.52+ (Chromium-based)

**Note**: Firefox does not support the Side Panel API yet.

## Privacy & Permissions

This extension requires the following permissions:

- **`sidePanel`**: To display the side panel UI
- **`storage`**: To save your notes locally and sync across devices
- **`tabs`**: To capture the current page's URL and title
- **`activeTab`**: To access the active tab for context menu features
- **`contextMenus`**: To add the right-click "Save to Sticky Note" option
- **`<all_urls>`**: To inject the content script for text selection features

**Privacy Guarantee**:
- All data is stored locally in your Chrome browser
- Notes sync via Chrome's built-in sync (encrypted by Google)
- No data is sent to any third-party servers
- No analytics or tracking

## Development

### Local Development

Since this extension uses CDN links for Tailwind and Marked.js, there's no build process required!

1. Make changes to any file
2. Go to `chrome://extensions/`
3. Click the refresh icon on the Smart Sticky Notes card
4. Test your changes

### Debugging

- **Side Panel**: Right-click in the side panel → Inspect
- **Background Script**: Go to `chrome://extensions/` → Click "Inspect views: service worker"
- **Content Script**: Open DevTools on any webpage → Console → Filter by "content.js"

## Future Enhancements

Potential features for future versions:

- [ ] Export notes to JSON/Markdown files
- [ ] Import notes from files
- [ ] Tag system for better organization
- [ ] Pin important notes to the top
- [ ] Rich text editor mode
- [ ] Note templates
- [ ] Reminder/notification system
- [ ] Folder/category organization
- [ ] Share notes via URL
- [ ] Full-text search with highlighting

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this extension and modify it as you wish.

## Support

If you encounter any issues or have feature requests, please open an issue on GitHub.

---

**Made with by Alex Chen**

Enjoy organized, context-aware note-taking right in your browser!
