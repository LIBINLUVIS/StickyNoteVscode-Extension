import * as vscode from 'vscode';
import * as path from 'path';

export interface StickyNote {
    id: string;
    title: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
    color?: string;
}

export class StickyNotesManager {
    private static instance: StickyNotesManager;
    private notes: StickyNote[] = [];
    private context: vscode.ExtensionContext;
    private storageFile: vscode.Uri;

    private constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.storageFile = vscode.Uri.joinPath(context.globalStorageUri, 'sticky-notes.json');
        this.loadNotes();
    }

    public static getInstance(context: vscode.ExtensionContext): StickyNotesManager {
        if (!StickyNotesManager.instance) {
            StickyNotesManager.instance = new StickyNotesManager(context);
        }
        return StickyNotesManager.instance;
    }

    private async loadNotes(): Promise<void> {
        try {
            // Ensure storage directory exists
            await this.ensureStorageDirectory();
            
            // Try to read existing notes
            const data = await vscode.workspace.fs.readFile(this.storageFile);
            const notesData = JSON.parse(data.toString());
            
            // Convert date strings back to Date objects
            this.notes = notesData.map((note: any) => ({
                ...note,
                createdAt: new Date(note.createdAt),
                updatedAt: new Date(note.updatedAt)
            }));
        } catch (error) {
            // If file doesn't exist or is corrupted, start with empty array
            this.notes = [];
            await this.saveNotes();
        }
    }

    private async ensureStorageDirectory(): Promise<void> {
        try {
            await vscode.workspace.fs.stat(this.context.globalStorageUri);
        } catch {
            await vscode.workspace.fs.createDirectory(this.context.globalStorageUri);
        }
    }

    private async saveNotes(): Promise<void> {
        try {
            await this.ensureStorageDirectory();
            const data = new TextEncoder().encode(JSON.stringify(this.notes, null, 2));
            await vscode.workspace.fs.writeFile(this.storageFile, data);
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to save sticky notes: ${error}`);
        }
    }

    public getAllNotes(): StickyNote[] {
        return [...this.notes];
    }

    public getNoteById(id: string): StickyNote | undefined {
        return this.notes.find(note => note.id === id);
    }

    public async addNote(title: string, content: string, color?: string): Promise<StickyNote> {
        const newNote: StickyNote = {
            id: this.generateId(),
            title: title || 'New Note',
            content: content || '',
            createdAt: new Date(),
            updatedAt: new Date(),
            color: color || '#FFE066'
        };

        this.notes.push(newNote);
        await this.saveNotes();
        return newNote;
    }

    public async updateNote(id: string, updates: Partial<StickyNote>): Promise<StickyNote | null> {
        const noteIndex = this.notes.findIndex(note => note.id === id);
        if (noteIndex === -1) {
            return null;
        }

        this.notes[noteIndex] = {
            ...this.notes[noteIndex],
            ...updates,
            id, // Ensure ID doesn't change
            updatedAt: new Date()
        };

        await this.saveNotes();
        return this.notes[noteIndex];
    }

    public async deleteNote(id: string): Promise<boolean> {
        const initialLength = this.notes.length;
        this.notes = this.notes.filter(note => note.id !== id);
        
        if (this.notes.length < initialLength) {
            await this.saveNotes();
            return true;
        }
        return false;
    }

    private generateId(): string {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    public async refreshFromDisk(): Promise<void> {
        await this.loadNotes();
    }
}
