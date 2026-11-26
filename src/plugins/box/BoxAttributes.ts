import { AttributeHandler } from '../../extensions/AttributeHandler.js';
import { Shape } from '../../domain/Shape.js';
import { Box } from './Box.js';
export class BoxAttributes implements AttributeHandler {
 readonly name='box-attributes';
 handles(shape: Shape,attribute: string): boolean { return shape instanceof Box && ['fill','label'].includes(attribute); }
 apply(shape: Shape,attribute: string,value: string): void {
  if(!(shape instanceof Box))throw new Error('box handler contract violation');
  if(attribute==='fill') shape.body().set('fill',value);
  else shape.title().set('text',value);
 }
}

