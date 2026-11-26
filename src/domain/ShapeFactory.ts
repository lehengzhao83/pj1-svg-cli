import { Shape } from './Shape.js';
import { ExtensionRegistry } from '../extensions/ExtensionRegistry.js';
export class ShapeFactory {
 constructor(readonly registry = new ExtensionRegistry()) {}
 create(type: string, id: string, args: readonly string[]): Shape { return this.provider(type).create(id,args); }
 import(type: string,id: string,attributes: Readonly<Record<string,string>>,text: string): Shape {
  const attrs = {...attributes}; delete attrs['data-kind'];
  return this.provider(type).import(id,attrs,text);
 }
 restore(shape: Shape, kind?: string): Shape {
  if (!kind) return shape;
  const provider = this.registry.shapes.get(kind);
  return provider?.restore ? provider.restore(shape) : shape;
 }
 private provider(type: string) {
  const provider = this.registry.shapes.get(type);
  if (!provider) throw new Error('unknown shape type: '+type+' (is the plugin loaded?)');
  return provider;
 }
}

