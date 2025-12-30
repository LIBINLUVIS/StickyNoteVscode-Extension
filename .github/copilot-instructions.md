# Copilot Instructions for Sticky Notes VS Code Extension

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

This is a VS Code extension project. Please use the get_vscode_api with a query as input to fetch the latest VS Code API references.

## Project Overview
This extension provides sticky notes functionality for VS Code with local JSON storage.

## Key Features
- Create, update, and delete sticky notes
- Local JSON file storage (no database required)
- Tree view for note management
- Webview panel for note editing
- Persistent storage using VS Code's globalStorageUri

## Technical Stack
- TypeScript
- VS Code Extension API
- Webview panels for UI
- Tree data providers for sidebar
- File system API for JSON storage

## Code Guidelines
- Use VS Code's built-in file system API for all file operations
- Store data in the extension's global storage directory
- Follow VS Code extension best practices
- Use proper error handling for file operations
- Implement proper disposal patterns for webviews and subscriptions
