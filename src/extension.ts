// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { StickyNotesManager } from './stickyNotesManager';
import { StickyNotesTreeProvider } from './stickyNotesTreeProvider';
import { StickyNoteWebviewProvider } from './stickyNoteWebviewProvider';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	console.log('🚀 Sticky Notes extension is starting activation...');
	vscode.window.showInformationMessage('🗒️ Sticky Notes extension activated!');

	try {
		// Initialize the sticky notes manager
		console.log('📋 Initializing notes manager...');
		const notesManager = StickyNotesManager.getInstance(context);
	
		// Initialize the tree data provider
		console.log('🌳 Creating tree data provider...');
		const treeProvider = new StickyNotesTreeProvider(notesManager);
		
		// Register the tree view
		console.log('📝 Registering tree view with ID: stickyNotesExplorer');
		const treeView = vscode.window.createTreeView('stickyNotesExplorer', {
			treeDataProvider: treeProvider,
			showCollapseAll: false
		});
		console.log('✅ Tree view registered successfully!');
		
		// Initialize the webview provider
		console.log('🖥️ Initializing webview provider...');
		const webviewProvider = new StickyNoteWebviewProvider(context, notesManager, treeProvider);

	// Register commands
	const addNoteCommand = vscode.commands.registerCommand('stickyNotes.addNote', async () => {
		await webviewProvider.createOrShowNote();
	});

	const editNoteCommand = vscode.commands.registerCommand('stickyNotes.editNote', async (noteItem) => {
		if (noteItem && noteItem.note) {
			await webviewProvider.createOrShowNote(noteItem.note.id);
		}
	});

	const deleteNoteCommand = vscode.commands.registerCommand('stickyNotes.deleteNote', async (noteItem) => {
		if (noteItem && noteItem.note) {
			const result = await vscode.window.showWarningMessage(
				`Are you sure you want to delete "${noteItem.note.title}"?`,
				'Delete',
				'Cancel'
			);
			
			if (result === 'Delete') {
				await notesManager.deleteNote(noteItem.note.id);
				treeProvider.refresh();
				vscode.window.showInformationMessage('Note deleted successfully');
			}
		}
	});

	const refreshNotesCommand = vscode.commands.registerCommand('stickyNotes.refreshNotes', async () => {
		await notesManager.refreshFromDisk();
		treeProvider.refresh();
		vscode.window.showInformationMessage('Notes refreshed');
	});

	const openNoteCommand = vscode.commands.registerCommand('stickyNotes.openNote', async (noteId: string) => {
		await webviewProvider.createOrShowNote(noteId);
	});

	// Add all commands to subscriptions
	context.subscriptions.push(
		treeView,
		addNoteCommand,
		editNoteCommand,
		deleteNoteCommand,
		refreshNotesCommand,
		openNoteCommand
	);

	// Show welcome message on first activation
	const hasShownWelcome = context.globalState.get('hasShownWelcome', false);
	if (!hasShownWelcome) {
		vscode.window.showInformationMessage(
			'Welcome to Sticky Notes! Click the + icon in the Sticky Notes panel to create your first note.',
			'Create Note'
		).then((selection) => {
			if (selection === 'Create Note') {
				vscode.commands.executeCommand('stickyNotes.addNote');
			}
		});
		context.globalState.update('hasShownWelcome', true);
	}

	console.log('✅ Sticky Notes extension activation completed successfully!');
	
	} catch (error) {
		console.error('❌ Error activating Sticky Notes extension:', error);
		vscode.window.showErrorMessage(`Failed to activate Sticky Notes: ${error}`);
	}
}

// This method is called when your extension is deactivated
export function deactivate() {}
