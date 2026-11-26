import * as vscode from 'vscode';
import * as fs from 'node:fs';
import * as path from 'node:path';
import assert from 'node:assert/strict';
import { SvgFileDecorationProvider } from './SvgFileDecorationProvider';
export async function run(): Promise<void> {
 const workspace=vscode.workspace.workspaceFolders![0]!.uri.fsPath;
 const evidence=process.env.PJ1_EVIDENCE!;
 await vscode.extensions.getExtension('pj1.svg-phase2-tools')!.activate();
 const uri=vscode.Uri.file(path.join(workspace,'example.svg'));
 const provider=new SvgFileDecorationProvider();
 assert.equal((await provider.provideFileDecoration(uri))?.badge,'[]');
 assert.equal(await provider.provideFileDecoration(vscode.Uri.file(path.join(workspace,'notes.txt'))),undefined);
 assert.equal(await provider.provideFileDecoration(vscode.Uri.file(path.join(workspace,'folder.svg'))),undefined);
 const json=await vscode.workspace.openTextDocument({language:'json',content:'{"parent":{"leaf":1}}'});
 await vscode.window.showTextDocument(json);
 await vscode.extensions.getExtension('vscode.json-language-features')?.activate();
 let native: vscode.DocumentSymbol[]|undefined;
 for(let attempt=0;attempt<40;attempt++) {
  native=await vscode.commands.executeCommand<vscode.DocumentSymbol[]>('vscode.executeDocumentSymbolProvider',json.uri);
  if(native?.length)break;
  await new Promise(resolve=>setTimeout(resolve,250));
 }
 assert.ok(native?.length,'native JSON Outline observation');
 const document=await vscode.workspace.openTextDocument(uri);
 await vscode.commands.executeCommand('vscode.openWith',uri,'default');
 const editor=await vscode.window.showTextDocument(document);
 const symbols=()=>vscode.commands.executeCommand<vscode.DocumentSymbol[]>('vscode.executeDocumentSymbolProvider',uri);
 let tree=await symbols();
 assert.equal(tree?.[0]?.children[0]?.children[0]?.name,'rect#start');
 assert.equal(tree?.[0]?.children[0]?.children[1]?.name,'text');
 const rect=tree![0]!.children[0]!.children[0]!;
 assert.equal(rect.selectionRange.start.line,2);
 const original=document.getText();
 await editor.edit(edit=>edit.replace(new vscode.Range(document.positionAt(0),document.positionAt(original.length)),original.replace('start','updated')));
 tree=await symbols(); assert.equal(tree?.[0]?.children[0]?.children[0]?.name,'rect#updated');
 await editor.edit(edit=>edit.replace(new vscode.Range(document.positionAt(0),document.positionAt(document.getText().length)),'<svg><g'));
 assert.deepEqual((await symbols())??[],[]);
 await editor.edit(edit=>edit.replace(new vscode.Range(document.positionAt(0),document.positionAt(document.getText().length)),original));
 await document.save();
 await vscode.commands.executeCommand('workbench.view.explorer');
 await vscode.commands.executeCommand('outline.focus');
 await vscode.commands.executeCommand('workbench.action.closeAuxiliaryBar');
 fs.writeFileSync(path.join(evidence,'vscode-tests.json'),JSON.stringify({passed:true,checks:['native JSON Outline observed','SVG badge','non-SVG excluded','directory excluded','nested symbols','missing id','source line 3','edit refresh','incomplete XML','file unchanged'],sourceUnchanged:document.getText()===original},null,2));
 const deadline=Date.now()+90000;
 while (!fs.existsSync(path.join(evidence,'capture.done')) && Date.now()<deadline) await new Promise(resolve=>setTimeout(resolve,200));
}
