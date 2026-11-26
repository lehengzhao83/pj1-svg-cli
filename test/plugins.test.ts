import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DirCommand} from '../src/plugins/dir/DirCommand.js';
import {StatsCommand} from '../src/plugins/stats/StatsCommand.js';
import {NodeDirectoryReader} from '../src/infrastructure/NodeDirectoryReader.js';
import {ExtensionRegistry} from '../src/extensions/ExtensionRegistry.js';
import {PluginInstaller} from '../src/host/PluginInstaller.js';
import {PluginLoader} from '../src/host/PluginLoader.js';
import {Session} from './Session.js';
import {Token} from '../src/cli/Token.js';
test('dir substitute: ordering, hidden items, empty, failure, arguments and stable output',()=>{
 const command=new DirCommand({cwd:()=>'/fixed',list:()=>[{name:'z',kind:'file'},{name:'b',kind:'directory'},{name:'.hidden',kind:'file'},{name:'a',kind:'directory'}]});
 assert.equal(command.execute([]),'[DIR]  a\n[DIR]  b\n[FILE]  .hidden\n[FILE]  z');
 assert.equal(command.execute([]),command.execute([]));
 assert.equal(new DirCommand({cwd:()=>'/empty',list:()=>[]}).execute([]),'(empty directory)');
 assert.throws(()=>command.execute([new Token('bad')]),/usage: dir/);
 assert.throws(()=>new DirCommand({cwd:()=>'/missing',list:()=>{throw Error('x');}}).execute([]),/cannot read directory: \/missing/);
});
test('dir actual adapter uses cwd, includes hidden entries and does not depend on SVG',()=>{
 const folder=mkdtempSync(join(tmpdir(),'dir-plugin-')),previous=process.cwd();
 try{
  mkdirSync(join(folder,'nested'));writeFileSync(join(folder,'.hidden'),'');writeFileSync(join(folder,'a.svg'),'');
  process.chdir(folder);const command=new DirCommand(new NodeDirectoryReader());
  assert.equal(command.execute([]),'[DIR]  nested\n[FILE]  .hidden\n[FILE]  a.svg');
 }finally{process.chdir(previous);rmSync(folder,{recursive:true,force:true});}
});
test('stats independent traversal order, containers, zero and no undo unit',()=>{
 const s=new Session();const stats=new StatsCommand();
 assert.equal(stats.execute([],s.editor),'(total 0, containers 0)');
 s.ok('create g g');s.ok('create circle c 1 2 3 in g');s.ok('create rect r 0 0 1 1');s.ok('create circle c2 0 0 1');
 assert.equal(stats.execute([],s.editor),'circle: 2  rect: 1  (total 3, containers 1)');
 s.ok('undo');assert.equal(s.editor.snapshot().find('c2'),undefined);
});
test('installer mismatch, activation failure and duplicate roll back all staged registrations',()=>{
 const registry=new ExtensionRegistry(),installer=new PluginInstaller(registry);
 const command={name:'one',help:'one',execute:()=>''};
 assert.equal(installer.install('ok',{commands:['one']},{activate:c=>c.command(command)}),undefined);
 assert.match(installer.install('duplicate',{commands:['one','two']},{activate:c=>{c.command({...command,name:'two'});c.command(command);}})!,/^error: duplicate registration: commands\/one/);
 assert.equal(registry.commands.has('two'),false);
 assert.match(installer.install('mismatch',{}, {activate:c=>c.command({...command,name:'two'})})!,/manifest mismatch/);
 assert.match(installer.install('failure',{commands:['two']},{activate:c=>{c.command({...command,name:'two'});throw Error('broken');}})!,/failed to activate: failure \(broken\)/);
 assert.equal(registry.commands.has('two'),false);assert.equal(registry.commands.has('one'),true);
});
test('loader: missing module, no default, evaluation failure, invalid config, disabled and rollback',async()=>{
 const folder=mkdtempSync(join(tmpdir(),'loader-')),registry=new ExtensionRegistry(),loader=new PluginLoader(new PluginInstaller(registry));
 try{
  const config=join(folder,'plugins.config.json');
  const fixture=(name:string,source:string,contributes={})=>{const dir=join(folder,name);mkdirSync(dir);writeFileSync(join(dir,'package.json'),JSON.stringify({name,type:'module',contributes}));writeFileSync(join(dir,'index.mjs'),source);return './'+name+'/index.mjs';};
  const noDefault=fixture('no-default','export const value=1;');
  const bad=fixture('bad','throw new Error("evaluate failure");');
  const mismatch=fixture('mismatch','export default {activate(c){c.command({name:"unexpected",execute(){return ""}})}};');
  writeFileSync(config,JSON.stringify({plugins:[{module:'./missing.mjs'},{module:noDefault},{module:bad},{module:mismatch},{module:'./disabled',enabled:false}]}));
  const errors=await loader.load(config);
  assert.equal(errors.length,4);
  assert.equal(errors[0],'error: plugin not found: ./missing.mjs');
  assert.equal(errors[1],'error: plugin has no default export: '+noDefault);
  assert.match(errors[2]!,/failed to activate: bad/);assert.match(errors[3]!,/manifest mismatch/);
  assert.equal(registry.commands.size,0);
  writeFileSync(config,'{broken');assert.deepEqual(await loader.load(config),['error: invalid plugin config']);
 }finally{rmSync(folder,{recursive:true,force:true});}
});

