import { readdirSync } from 'node:fs';
import { DirectoryReader, DirectoryEntry } from '../ports/DirectoryReader.js';
export class NodeDirectoryReader implements DirectoryReader {
 cwd(): string { return process.cwd(); }
 list(path: string): readonly DirectoryEntry[] {
  try { return readdirSync(path,{withFileTypes:true}).map(item=>({name:item.name,kind:item.isDirectory()?'directory':item.isFile()?'file':'link'})); }
  catch { throw new Error('cannot read directory: '+path); }
 }
}

