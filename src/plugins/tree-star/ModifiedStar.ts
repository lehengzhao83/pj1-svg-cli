import { TreeDecorator } from '../../extensions/TreeDecorator.js';
import { Shape } from '../../domain/Shape.js';
import { SvgDocument } from '../../domain/SvgDocument.js';
export class ModifiedStar implements TreeDecorator {
 readonly name='modified-star';
 private readonly saved=new Map<string,string>();
 private baselineKey: string | undefined;
 private fingerprint(shape: Shape): string {
  return JSON.stringify([shape.attributes(),shape.text,shape.children.map(child=>this.fingerprint(child))]);
 }
 private root(document: SvgDocument): string {
  return JSON.stringify([document.width,document.height,document.root.attributes(),document.root.children.map(child=>this.fingerprint(child))]);
 }
 decorate(shape: Shape|undefined,document: SvgDocument,baseline?: SvgDocument): string {
  const key=baseline?this.root(baseline):'';
  if(key!==this.baselineKey){
   this.baselineKey=key;this.saved.clear();
   if(baseline){this.saved.set('',key);for(const item of baseline.shapes)this.saved.set(item.id,this.fingerprint(item));}
  }
  return (shape?this.fingerprint(shape):this.root(document))===this.saved.get(shape?.id??'')?'':'*';
 }
}

