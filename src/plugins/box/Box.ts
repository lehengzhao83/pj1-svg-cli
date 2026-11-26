import { Group } from '../../domain/Group.js';
import { Shape } from '../../domain/Shape.js';
export class Box extends Group {
 constructor(id: string, parts: readonly Shape[]) {
  super(id);
  for(const part of parts) this.insert(part);
  const rect=this.children.find(child=>child.id===id+'-rect');
  const label=this.children.find(child=>child.id===id+'-label');
  if(rect?.tag!=='rect'||label?.tag!=='text') throw new Error('invalid box structure: '+id);
 }
 override get canUngroup(): boolean { return false; }
 protected override validateRemoval(shape: Shape): void {
  if(shape.id===this.id+'-rect'||shape.id===this.id+'-label') throw new Error('cannot detach required composite part: '+shape.id);
 }
 override attributes(): Readonly<Record<string,string>> { return {...super.attributes(),'data-kind':'box'}; }
 override clone(): Box {
  const box=new Box(this.id,this.children.map(child=>child.clone()));
  this.copyStyles(box);return box;
 }
 body(): Shape { return this.children.find(child=>child.id===this.id+'-rect')!; }
 title(): Shape { return this.children.find(child=>child.id===this.id+'-label')!; }
}

