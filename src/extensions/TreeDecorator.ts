import { Shape } from '../domain/Shape.js';
import { SvgDocument } from '../domain/SvgDocument.js';
export interface TreeDecorator {
 readonly name: string;
 decorate(shape: Shape | undefined, document: SvgDocument, baseline: SvgDocument | undefined): string;
}

