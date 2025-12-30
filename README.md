# Sticky Notes for VS Code

A lightweight VS Code extension for creating and managing sticky notes with local JSON storage. Perfect for quick reminders, code notes, and temporary information that you want to keep handy while coding.

## Features

🗒️ **Create & Manage Notes**: Add, edit, and delete sticky notes with ease
🎨 **Color Coding**: Choose from 8 different colors to organize your notes
💾 **Local Storage**: All notes are saved locally as JSON files - no database required
🔄 **Auto-save**: Notes are automatically saved as you type
🌳 **Tree View**: Easy access to all your notes in the VS Code sidebar
⏱️ **Time Tracking**: See when notes were created and last updated

## Usage

### Creating Notes
- Click the **+** icon in the "Sticky Notes" panel in the Explorer sidebar
- Or use the Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`) and search for "Add Sticky Note"

### Editing Notes
- Click on any note in the sidebar to open it in the editor
- Edit the title and content directly in the webview
- Choose a color using the color picker
- Notes auto-save after 1 second of inactivity

### Managing Notes
- Right-click on notes in the sidebar for context menu options
- Use the refresh button to reload notes from disk
- Delete notes using the delete button in the editor or context menu

## Storage

Notes are stored locally in your VS Code global storage directory as a JSON file. This means:
- ✅ No external database required
- ✅ Notes are persistent across VS Code sessions
- ✅ Your data stays private and local
- ✅ Fast and lightweight operation

The storage location varies by OS:
- **Windows**: `%APPDATA%/Code/User/globalStorage/smart-sticky-note/`
- **macOS**: `~/Library/Application Support/Code/User/globalStorage/smart-sticky-note/`
- **Linux**: `~/.config/Code/User/globalStorage/smart-sticky-note/`

## Available Colors

Choose from these predefined colors to organize your notes:
- 🟡 Yellow (default)
- 🔴 Red
- 🟢 Teal
- 🔵 Blue
- 🟢 Green
- 🟡 Light Yellow
- 🟣 Purple
- 🟢 Mint

## Commands

| Command | Description |
|---------|-------------|
| `stickyNotes.addNote` | Create a new sticky note |
| `stickyNotes.editNote` | Edit the selected note |
| `stickyNotes.deleteNote` | Delete the selected note |
| `stickyNotes.refreshNotes` | Refresh notes from disk |
| `stickyNotes.openNote` | Open a specific note |

## Development

### Setup
```bash
git clone <repository-url>
cd stickyNoteVscode
npm install
```

### Building
```bash
npm run compile
```

### Testing
```bash
npm run test
```

### Running
Press `F5` to run the extension in a new Extension Development Host window.

## Requirements

- VS Code 1.107.0 or higher

## Release Notes

### 0.0.1

Initial release of Sticky Notes extension:
- Create, edit, and delete sticky notes
- Local JSON storage
- Color-coded notes
- Auto-save functionality
- Tree view integration
- Time tracking

---

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have feature requests, please create an issue on the GitHub repository.
