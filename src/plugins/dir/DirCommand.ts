import { Command } from '../../extensions/Command.js';
import { DirectoryReader } from '../../ports/DirectoryReader.js';
import { Token } from '../../cli/Token.js';
export class DirCommand implements Command {
 readonly name='dir';readonly help='dir — list the process working directory';
 constructor(private readonly directory: DirectoryReader) {}
 execute(tokens: readonly Token[]): string {
  if(tokens.length) throw new Error('usage: dir');
  const path=this.directory.cwd();
  let entries;
  try { entries=[...this.directory.list(path)]; } catch { throw new Error('cannot read directory: '+path); }
  const rank={directory:0,file:1,link:2};
  entries.sort((a,b)=>rank[a.kind]-rank[b.kind] || (a.name<b.name?-1:a.name>b.name?1:0));
  return entries.length?entries.map(entry=>(entry.kind==='directory'?'[DIR]':entry.kind==='file'?'[FILE]':'[LINK]')+'  '+entry.name).join('\n'):'(empty directory)';
 }
}

