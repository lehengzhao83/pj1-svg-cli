import { Command } from '../../extensions/Command.js';
import { Editor } from '../../application/Editor.js';
import { Token } from '../../cli/Token.js';
import { Group } from '../../domain/Group.js';
export class StatsCommand implements Command {
 readonly name='stats'; readonly help='stats — count leaf types and containers';
 execute(tokens: readonly Token[],editor: Editor): string {
  if(tokens.length) throw new Error('usage: stats');
  const counts=new Map<string,number>();let containers=0,total=0;
  for(const shape of editor.snapshot().shapes) {
   if(shape instanceof Group) containers++;
   else {counts.set(shape.tag,(counts.get(shape.tag)??0)+1);total++;}
  }
  return [...counts].map(([type,count])=>type+': '+count+'  ').join('')+'(total '+total+', containers '+containers+')';
 }
}

