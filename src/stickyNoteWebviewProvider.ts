import * as vscode from 'vscode';
import { StickyNote, StickyNotesManager } from './stickyNotesManager';
import { StickyNotesTreeProvider } from './stickyNotesTreeProvider';

export class StickyNoteWebviewProvider {
    private static readonly viewType = 'stickyNoteEditor';
    private panels = new Map<string, vscode.WebviewPanel>();

    constructor(
        private context: vscode.ExtensionContext,
        private notesManager: StickyNotesManager,
        private treeProvider: StickyNotesTreeProvider
    ) {}

    public async createOrShowNote(noteId?: string): Promise<void> {
        let note: StickyNote | undefined;
        let isNewNote = false;

        if (noteId) {
            note = this.notesManager.getNoteById(noteId);
            if (!note) {
                vscode.window.showErrorMessage('Note not found');
                return;
            }
        } else {
            // Create a new note
            note = await this.notesManager.addNote('New Note', '');
            isNewNote = true;
            this.treeProvider.refresh();
        }

        // Check if we already have a panel for this note
        const existingPanel = this.panels.get(note.id);
        if (existingPanel) {
            existingPanel.reveal();
            return;
        }

        // Create new panel
        const panel = vscode.window.createWebviewPanel(
            StickyNoteWebviewProvider.viewType,
            note.title,
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(this.context.extensionUri, 'media')
                ]
            }
        );

        // Set the webview content
        panel.webview.html = this.getWebviewContent(panel.webview, note);

        // Handle messages from the webview
        panel.webview.onDidReceiveMessage(
            async (message) => {
                await this.handleWebviewMessage(message, note!.id, panel);
            },
            undefined,
            this.context.subscriptions
        );

        // Handle panel disposal
        panel.onDidDispose(
            () => {
                this.panels.delete(note!.id);
            },
            null,
            this.context.subscriptions
        );

        // Store the panel
        this.panels.set(note.id, panel);

        // If it's a new note, focus on the title field
        if (isNewNote) {
            setTimeout(() => {
                panel.webview.postMessage({ command: 'focusTitle' });
            }, 100);
        }
    }

    private async handleWebviewMessage(message: any, noteId: string, panel: vscode.WebviewPanel): Promise<void> {
        switch (message.command) {
            case 'updateNote':
                const updatedNote = await this.notesManager.updateNote(noteId, {
                    title: message.title,
                    content: message.content,
                    color: message.color
                });
                
                if (updatedNote) {
                    panel.title = updatedNote.title;
                    this.treeProvider.refresh();
                }
                break;

            case 'deleteNote':
                const result = await vscode.window.showWarningMessage(
                    `Are you sure you want to delete "${message.title}"?`,
                    'Delete',
                    'Cancel'
                );
                
                if (result === 'Delete') {
                    await this.notesManager.deleteNote(noteId);
                    panel.dispose();
                    this.treeProvider.refresh();
                    vscode.window.showInformationMessage('Note deleted successfully');
                }
                break;

            case 'saveNote':
                // Auto-save is handled by updateNote, just show confirmation
                vscode.window.showInformationMessage('Note saved successfully');
                break;
        }
    }

    private getWebviewContent(webview: vscode.Webview, note: StickyNote): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sticky Note Editor</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
            height: 100vh;
            box-sizing: border-box;
        }
        
        .note-container {
            height: 100%;
            display: flex;
            flex-direction: column;
        }
        
        .note-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 15px;
        }
        
        .title-input {
            flex: 1;
            font-size: 18px;
            font-weight: bold;
            background: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            padding: 8px 12px;
            border-radius: 4px;
        }
        
        .color-picker {
            display: flex;
            gap: 5px;
            align-items: center;
        }
        
        .color-option {
            width: 25px;
            height: 25px;
            border-radius: 50%;
            border: 2px solid transparent;
            cursor: pointer;
            transition: border-color 0.2s;
        }
        
        .color-option.selected {
            border-color: var(--vscode-focusBorder);
            transform: scale(1.1);
        }
        
        .content-area {
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        
        .content-input {
            flex: 1;
            background: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            padding: 15px;
            border-radius: 4px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            font-size: 14px;
            line-height: 1.5;
            resize: none;
            outline: none;
        }
        
        .toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 15px;
            padding-top: 15px;
            border-top: 1px solid var(--vscode-widget-border);
        }
        
        .button {
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 13px;
            transition: background-color 0.2s;
        }
        
        .button:hover {
            background: var(--vscode-button-hoverBackground);
        }
        
        .button.danger {
            background: var(--vscode-errorButton-background);
            color: var(--vscode-errorButton-foreground);
        }
        
        .button.danger:hover {
            background: var(--vscode-errorButton-hoverBackground);
        }
        
        .note-info {
            font-size: 11px;
            color: var(--vscode-descriptionForeground);
        }
        
        .auto-save-indicator {
            font-size: 11px;
            color: var(--vscode-descriptionForeground);
            opacity: 0;
            transition: opacity 0.3s;
        }
        
        .auto-save-indicator.visible {
            opacity: 1;
        }
    </style>
</head>
<body>
    <div class="note-container">
        <div class="note-header">
            <input type="text" id="titleInput" class="title-input" value="${this.escapeHtml(note.title)}" placeholder="Note title...">
            <div class="color-picker">
                <div class="color-option" style="background-color: #FFE066;" data-color="#FFE066" title="Yellow"></div>
                <div class="color-option" style="background-color: #FF6B6B;" data-color="#FF6B6B" title="Red"></div>
                <div class="color-option" style="background-color: #4ECDC4;" data-color="#4ECDC4" title="Teal"></div>
                <div class="color-option" style="background-color: #45B7D1;" data-color="#45B7D1" title="Blue"></div>
                <div class="color-option" style="background-color: #96CEB4;" data-color="#96CEB4" title="Green"></div>
                <div class="color-option" style="background-color: #FFEAA7;" data-color="#FFEAA7" title="Light Yellow"></div>
                <div class="color-option" style="background-color: #DDA0DD;" data-color="#DDA0DD" title="Purple"></div>
                <div class="color-option" style="background-color: #98D8C8;" data-color="#98D8C8" title="Mint"></div>
            </div>
        </div>
        
        <div class="content-area">
            <textarea id="contentInput" class="content-input" placeholder="Start typing your note...">${this.escapeHtml(note.content)}</textarea>
        </div>
        
        <div class="toolbar">
            <div class="note-info">
                Created: ${note.createdAt.toLocaleString()}<br>
                Updated: ${note.updatedAt.toLocaleString()}
            </div>
            <div>
                <span id="autoSaveIndicator" class="auto-save-indicator">Saved</span>
                <button id="deleteBtn" class="button danger">Delete Note</button>
            </div>
        </div>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        const titleInput = document.getElementById('titleInput');
        const contentInput = document.getElementById('contentInput');
        const deleteBtn = document.getElementById('deleteBtn');
        const colorOptions = document.querySelectorAll('.color-option');
        const autoSaveIndicator = document.getElementById('autoSaveIndicator');
        
        let currentColor = '${note.color || '#FFE066'}';
        let saveTimeout;
        
        // Set initial color selection
        updateColorSelection();
        
        // Auto-save functionality
        function scheduleAutoSave() {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                saveNote();
            }, 1000); // Save after 1 second of inactivity
        }
        
        function saveNote() {
            vscode.postMessage({
                command: 'updateNote',
                title: titleInput.value,
                content: contentInput.value,
                color: currentColor
            });
            
            // Show save indicator
            autoSaveIndicator.classList.add('visible');
            setTimeout(() => {
                autoSaveIndicator.classList.remove('visible');
            }, 2000);
        }
        
        function updateColorSelection() {
            colorOptions.forEach(option => {
                if (option.dataset.color === currentColor) {
                    option.classList.add('selected');
                } else {
                    option.classList.remove('selected');
                }
            });
        }
        
        // Event listeners
        titleInput.addEventListener('input', scheduleAutoSave);
        contentInput.addEventListener('input', scheduleAutoSave);
        
        colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                currentColor = option.dataset.color;
                updateColorSelection();
                scheduleAutoSave();
            });
        });
        
        deleteBtn.addEventListener('click', () => {
            vscode.postMessage({
                command: 'deleteNote',
                title: titleInput.value
            });
        });
        
        // Handle messages from the extension
        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.command) {
                case 'focusTitle':
                    titleInput.focus();
                    titleInput.select();
                    break;
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                saveNote();
            }
        });
    </script>
</body>
</html>`;
    }

    private escapeHtml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    public disposeAll(): void {
        this.panels.forEach(panel => panel.dispose());
        this.panels.clear();
    }
}
