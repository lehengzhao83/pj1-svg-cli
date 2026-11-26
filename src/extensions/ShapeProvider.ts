import { Shape } from '../domain/Shape.js';
export interface ShapeProvider {
 readonly name: string;
 create(id: string, args: readonly string[]): Shape;
 import(id: string, attributes: Readonly<Record<string,string>>, text: string): Shape;
 restore?(shape: Shape): Shape;
}

