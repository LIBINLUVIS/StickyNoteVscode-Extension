import * as vscode from 'vscode';
import { StickyNote, StickyNotesManager } from './stickyNotesManager';

export class StickyNotesTreeProvider implements vscode.TreeDataProvider<StickyNoteItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<StickyNoteItem | undefined | null | void> = new vscode.EventEmitter<StickyNoteItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<StickyNoteItem | undefined | null | void> = this._onDidChangeTreeData.event;

    constructor(private notesManager: StickyNotesManager) {}

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: StickyNoteItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: StickyNoteItem): Thenable<StickyNoteItem[]> {
        if (!element) {
            // Return root items (all sticky notes)
            const notes = this.notesManager.getAllNotes();
            return Promise.resolve(notes.map(note => new StickyNoteItem(note)));
        }
        return Promise.resolve([]);
    }
}

export class StickyNoteItem extends vscode.TreeItem {
    constructor(
        public readonly note: StickyNote
    ) {
        super(note.title, vscode.TreeItemCollapsibleState.None);
        
        this.tooltip = this.getTooltip();
        this.description = this.getDescription();
        this.contextValue = 'stickyNote';
        this.iconPath = new vscode.ThemeIcon('note', new vscode.ThemeColor(this.getColorFromNote()));
        
        // Make the item clickable to open the note
        this.command = {
            command: 'stickyNotes.openNote',
            title: 'Open Note',
            arguments: [this.note.id]
        };
    }

    private getTooltip(): string {
        const preview = this.note.content.length > 100 
            ? this.note.content.substring(0, 100) + '...'
            : this.note.content;
        
        return `${this.note.title}

${preview}

Created: ${this.note.createdAt.toLocaleString()}
Updated: ${this.note.updatedAt.toLocaleString()}`;
    }

    private getDescription(): string {
        const now = new Date();
        const timeDiff = now.getTime() - this.note.updatedAt.getTime();
        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor(timeDiff / (1000 * 60 * 60));
        const minutes = Math.floor(timeDiff / (1000 * 60));

        if (days > 0) {
            return `${days} day${days > 1 ? 's' : ''} ago`;
        } else if (hours > 0) {
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else if (minutes > 0) {
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else {
            return 'Just now';
        }
    }

    private getColorFromNote(): string {
        // Map note colors to VS Code theme colors
        const colorMap: { [key: string]: string } = {
            '#FFE066': 'charts.yellow',
            '#FF6B6B': 'charts.red',
            '#4ECDC4': 'charts.green',
            '#45B7D1': 'charts.blue',
            '#96CEB4': 'charts.green',
            '#FFEAA7': 'charts.yellow',
            '#DDA0DD': 'charts.purple',
            '#98D8C8': 'charts.green'
        };
        
        return colorMap[this.note.color || '#FFE066'] || 'charts.yellow';
    }
}
