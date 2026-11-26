import * as vscode from 'vscode';
import { OutlineParser, OutlineNode } from './OutlineParser';
export class SvgOutlineProvider implements vscode.DocumentSymbolProvider {
  provideDocumentSymbols(document: vscode.TextDocument): vscode.DocumentSymbol[] {
    const convert = (node: OutlineNode): vscode.DocumentSymbol => {
      const symbol = new vscode.DocumentSymbol(node.name, '', vscode.SymbolKind.Object,
        new vscode.Range(document.positionAt(node.start), document.positionAt(node.end)),
        new vscode.Range(document.positionAt(node.start + 1), document.positionAt(node.selectionEnd)));
      symbol.children = node.children.map(convert);
      return symbol;
    };
    return new OutlineParser().parse(document.getText()).map(convert);
  }
}

