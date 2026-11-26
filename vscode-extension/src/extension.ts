import * as vscode from 'vscode';
import { SvgFileDecorationProvider } from './SvgFileDecorationProvider';
import { SvgOutlineProvider } from './SvgOutlineProvider';
export function activate(context: vscode.ExtensionContext): void {
  const decoration = new SvgFileDecorationProvider();
  const outline = new SvgOutlineProvider();
  context.subscriptions.push(
    vscode.window.registerFileDecorationProvider(decoration),
    vscode.languages.registerDocumentSymbolProvider({ pattern: '**/*.svg' }, outline),
  );
}

