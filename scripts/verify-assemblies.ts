import assert from 'node:assert/strict';
import {spawnSync,execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,cpSync,mkdirSync,symlinkSync,rmSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
const root=process.cwd(),folder=mkdtempSync(join(tmpdir(),'svg-assembly-'));
const loader=pathToFileURL(resolve('node_modules/tsx/dist/loader.mjs')).href;
const run=(entry:string,args:string[],input:string)=>{
 const result=spawnSync(process.execPath,['--import',loader,entry,...args],{cwd:join(folder,'fixed'),input,encoding:'utf8',timeout:20000});
 assert.equal(result.status,0,result.stderr);return result.stdout;
};
try{
 mkdirSync(join(folder,'fixed'));mkdirSync(join(folder,'fixed','nested'));
 writeFileSync(join(folder,'fixed','.hidden'),'fixture');writeFileSync(join(folder,'fixed','saved.svg'),'fixture');
 cpSync('examples/other.svg',join(folder,'fixed','other.svg'));
 mkdirSync('docs/evidence',{recursive:true});
 for(const name of ['cli-1','box','commands']){
  const input=readFileSync('doc/transcript/'+name+'.txt','utf8');
  const a=run(resolve('src/main.ts'),[],input);
  const b=run(resolve('src/main.ts'),['--config',resolve('plugins.config.json')],input);
  assert.equal(a,b,name+' differs between code and config');
  if(existsSync('dist/main.js')) assert.equal(a,run(resolve('dist/main.js'),['--config',resolve('dist/plugins.config.json')],input),name+' compiled config differs');
  writeFileSync('docs/evidence/'+name+'-code.txt',a);
  writeFileSync('docs/evidence/'+name+'-config.txt',b);
 }
 const baseline=join(folder,'baseline');mkdirSync(baseline);
 const archive=execFileSync('git',['archive','--format=tar','final']);
 writeFileSync(join(folder,'final.tar'),archive);
 execFileSync('tar',['-xf',join(folder,'final.tar'),'-C',baseline]);
 symlinkSync(resolve('node_modules'),join(baseline,'node_modules'),'junction');
 const input=readFileSync('doc/transcript/cli-1.txt','utf8');
 const original=run(join(baseline,'src/main.ts'),[],input);
 const disabled=run(resolve('src/main.ts'),['--no-plugins'],input);
 assert.equal(original,disabled,'Phase 1 regression output differs');
 writeFileSync('docs/evidence/phase1-final.txt',original);
 writeFileSync('docs/evidence/phase1-refactored.txt',disabled);
 const forbidden=run(resolve('src/main.ts'),['--no-plugins'],'dir\ninit\nstats\ncreate box n 0 0 1 1 "x"\n');
 assert.match(forbidden,/unknown command: dir/);assert.match(forbidden,/unknown command: stats/);assert.match(forbidden,/unknown shape type: box/);
 console.log('PASS: 3 byte-identical A/B transcripts, final compatibility, optional-plugin disable behavior.');
}finally{rmSync(folder,{recursive:true,force:true});}

