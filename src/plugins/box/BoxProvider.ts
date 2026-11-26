import { ShapeProvider } from '../../extensions/ShapeProvider.js';
import { PluginContext } from '../../extensions/PluginContext.js';
import { Numbers } from '../../domain/Numbers.js';
import { Shape } from '../../domain/Shape.js';
import { Box } from './Box.js';
export class BoxProvider implements ShapeProvider {
 readonly name='box';
 constructor(private readonly context: PluginContext) {}
 create(id: string,args: readonly string[]): Box {
  if(args.length!==5) throw new Error('usage: create box <id> <x> <y> <w> <h> "title"');
  const [x,y]=args.slice(0,2).map(value=>Numbers.parse(value));
  return new Box(id,[
   this.context.create('rect',id+'-rect',[...args.slice(0,4),'#4a90d9']),
   this.context.create('text',id+'-label',[String(x!+20),String(y!+35),args[4]!]),
  ]);
 }
 import(): Shape { throw new Error('box must be encoded as g with data-kind'); }
 restore(shape: Shape): Box {
  const box=new Box(shape.id,shape.children.map(child=>child.clone()));
  for(const [key,value] of Object.entries(shape.attributes())) if(key!=='id')box.set(key,value);
  return box;
 }
}

