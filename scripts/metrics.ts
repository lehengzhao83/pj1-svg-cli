import ts from 'typescript';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const target=process.argv[2]??'HEAD';
const git=(...args:string[])=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20000000});
const inspect=(ref:string)=>{
 const files=git('ls-tree','-r','--name-only',ref).split('\n').filter(p=>p.startsWith('src/')&&p.endsWith('.ts'));
 return files.map(file=>{
  const source=git('show',ref+':'+file),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  let complexity=0;
  const visit=(n:ts.Node):void=>{
   if(ts.isFunctionLike(n)&&n.body)complexity++;
   if(ts.isIfStatement(n)||ts.isConditionalExpression(n)||ts.isForStatement(n)||ts.isForOfStatement(n)||ts.isForInStatement(n)||ts.isWhileStatement(n)||ts.isDoStatement(n)||ts.isCatchClause(n)||ts.isCaseClause(n))complexity++;
   if(ts.isBinaryExpression(n)&&[ts.SyntaxKind.AmpersandAmpersandToken,ts.SyntaxKind.BarBarToken,ts.SyntaxKind.QuestionQuestionToken].includes(n.operatorToken.kind))complexity++;
   ts.forEachChild(n,visit);
  };visit(ast);
  const category=file.startsWith('src/host/')||file==='src/main.ts'?'assembly':file.startsWith('src/plugins/')||file.startsWith('src/builtins/')?'plugin':'kernel';
  return {file,category,responsibility:file.split('/').at(-1)!.replace('.ts',''),lines:source.trimEnd().split('\n').length,complexity};
 });
};
const before=inspect('final'),after=inspect(target);
const aggregate=(rows:ReturnType<typeof inspect>)=>Object.fromEntries(['kernel','assembly','plugin'].map(category=>[category,rows.filter(r=>r.category===category).reduce((s,r)=>({files:s.files+1,lines:s.lines+r.lines,complexity:s.complexity+r.complexity}),{files:0,lines:0,complexity:0})]));
mkdirSync('docs/metrics',{recursive:true});
writeFileSync('docs/metrics/files.json',JSON.stringify({before,after},null,2)+'\n');
writeFileSync('docs/metrics/summary.json',JSON.stringify({baseline:'final',target:'p2 code snapshot',method:'TypeScript AST: function base + branches/loops/catch/cases/short-circuit operators; CLI only',before:aggregate(before),after:aggregate(after),complexityDelta:after.reduce((s,r)=>s+r.complexity,0)-before.reduce((s,r)=>s+r.complexity,0)},null,2)+'\n');
const extension=git('ls-tree','-r','--name-only',target).split('\n').filter(p=>p.startsWith('vscode-extension/src/')&&p.endsWith('.ts')).map(file=>({file,lines:git('show',target+':'+file).trimEnd().split('\n').length}));
writeFileSync('docs/metrics/vscode.json',JSON.stringify(extension,null,2)+'\n');
console.log('Metrics generated from git history; dependency/build output excluded.');

