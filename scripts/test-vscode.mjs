import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
delete process.env.ELECTRON_RUN_AS_NODE;
for(const key of Object.keys(process.env))if(key.startsWith('VSCODE'))delete process.env[key];
const root=process.cwd(), evidence=path.join(root,'docs/evidence'), workspace=path.join(root,'artifacts/vscode-workspace');
fs.mkdirSync(evidence,{recursive:true});fs.mkdirSync(workspace,{recursive:true});fs.mkdirSync(path.join(workspace,'folder.svg'),{recursive:true});
for(const name of ['example.svg','notes.txt'])fs.copyFileSync('vscode-extension/examples/'+name,path.join(workspace,name));
fs.mkdirSync(path.join(workspace,'.vscode'),{recursive:true});
fs.writeFileSync(path.join(workspace,'.vscode/settings.json'),JSON.stringify({'workbench.editorAssociations':{'*.svg':'default'},'git.openRepositoryInParentFolders':'never','workbench.startupEditor':'none','window.title':'PJ1 Phase 2 — SVG extension verification','security.workspace.trust.enabled':false,'explorer.decorations.badges':true,'outline.collapseItems':'alwaysExpand','window.zoomLevel':0,'workbench.sideBar.location':'left'}));
for(const name of ['vscode-tests.json','capture.done']){try{fs.unlinkSync(path.join(evidence,name));}catch{}}
await build({entryPoints:['vscode-extension/src/extension.ts','vscode-extension/src/integration.ts'],outdir:'vscode-extension/out',outExtension:{'.js':'.cjs'},bundle:true,platform:'node',format:'cjs',external:['vscode']});
const child=spawn(process.env.PJ1_VSCODE_PATH ?? path.join(process.env.LOCALAPPDATA,'codex-tools/vscode-pj1-portable/Code.exe'),['--new-window','--verbose','--remote-debugging-port=9339',...['--no-sandbox','--skip-welcome','--skip-release-notes','--disable-workspace-trust','--user-data-dir='+path.join(root,'artifacts/vscode-profile'),'--extensions-dir='+path.join(root,'artifacts/vscode-extensions'),'--extensionDevelopmentPath='+path.join(root,'vscode-extension'),'--extensionTestsPath='+path.join(root,'vscode-extension/out/integration.cjs'),workspace]],{env:{...process.env,PJ1_EVIDENCE:evidence},windowsHide:true,stdio:['ignore',fs.openSync('artifacts/vscode-launch.log','w'),fs.openSync('artifacts/vscode-launch-errors.log','w')]});
let browser;
for(let attempt=0;attempt<60;attempt++){try{browser=await chromium.connectOverCDP('http://127.0.0.1:9339');break;}catch{await new Promise(resolve=>setTimeout(resolve,500));}}
if(!browser)throw new Error('VSCode CDP unavailable');
try{
 const context=browser.contexts()[0];const page=context.pages()[0] ?? await context.waitForEvent('page',{timeout:60000});await page.setViewportSize({width:1280,height:850});
 await page.waitForFunction(()=>document.querySelector('.monaco-workbench'),{timeout:60000});
 const deadline=Date.now()+60000;
 while(!fs.existsSync(path.join(evidence,'vscode-tests.json')) && Date.now()<deadline) {
  if(page.isClosed())throw new Error('VSCode closed before test completion: '+fs.readFileSync('artifacts/vscode-launch-errors.log','utf8').slice(-2500));
  await new Promise(resolve=>setTimeout(resolve,400));
 }
 if(!fs.existsSync(path.join(evidence,'vscode-tests.json')))throw new Error('VSCode integration test did not report success');
 await page.getByText('rect#start',{exact:true}).first().click({timeout:15000});
 await page.locator('.monaco-editor .view-lines').first().waitFor({state:'visible'});
 if(!await page.getByText('rect#start',{exact:true}).first().isVisible())throw new Error('Outline disappeared after navigation');
 await page.screenshot({path:path.join(evidence,'vscode-outline.png')});
 await page.screenshot({path:path.join(evidence,'vscode-badge.png'),clip:{x:0,y:0,width:400,height:850}});
 fs.writeFileSync(path.join(evidence,'capture.done'),'done');
 console.log(fs.readFileSync(path.join(evidence,'vscode-tests.json'),'utf8'));
}finally{try{await browser.close();}catch{} child.kill();}
