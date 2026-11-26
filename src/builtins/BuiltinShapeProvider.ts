import { ShapeProvider } from '../extensions/ShapeProvider.js';
import { ShapeDefinition } from '../domain/ShapeDefinition.js';
export class BuiltinShapeProvider implements ShapeProvider {
 constructor(readonly name: string, private readonly definition: ShapeDefinition) {}
 create(id: string,args: readonly string[]) { return this.definition.create(id,args); }
 import(id: string,attributes: Readonly<Record<string,string>>,text: string) { return this.definition.import(id,attributes,text); }
}

