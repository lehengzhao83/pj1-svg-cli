import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
const git=(...args:string[])=>execFileSync('git',args,{encoding:'utf8'});
const records=[];
for(const [mode,grep,newDirectory] of [['A','feat(box):','src/plugins/box/'],['B','feat(config):','src/plugins/box/'],['labels','feat(tree-star):','src/plugins/tree-star/'],['commands','feat(plugins):','src/plugins/']] as const){
 const commit=git('log','-1','--format=%H','--fixed-strings','--grep='+grep).trim();
 assert.ok(commit);
 assert.ok(git('ls-tree','--name-only',commit,newDirectory).trim(),'proof path must exist');
 const files=git('diff','--name-only',commit+'^',commit).trim().split('\n');
 const runtime=files.filter(file=>file.startsWith('src/'));
 assert.ok(runtime.every(file=>file.startsWith(newDirectory)||file==='src/host/CodeAssembly.ts'),'kernel or existing plugin changed');
 if(mode==='B')assert.equal(runtime.length,0);
 records.push({mode,commit,newDirectory,files,kernelAndExistingPluginDiffEmpty:true});
}
mkdirSync('docs/evidence',{recursive:true});writeFileSync('docs/evidence/ocp-diffs.json',JSON.stringify(records,null,2)+'\n');
console.log('OCP commit-diff proofs passed; paths checked to exist.');

