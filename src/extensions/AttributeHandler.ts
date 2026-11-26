import { Shape } from '../domain/Shape.js';
import { SvgDocument } from '../domain/SvgDocument.js';
export interface AttributeHandler {
 readonly name: string;
 handles(shape: Shape, attribute: string): boolean;
 apply(shape: Shape, attribute: string, value: string, document: SvgDocument): void;
}

