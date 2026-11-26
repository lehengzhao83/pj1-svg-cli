import { ExtensionRegistry } from '../extensions/ExtensionRegistry.js';
import { Circle } from '../domain/Circle.js';
import { Ellipse } from '../domain/Ellipse.js';
import { Group } from '../domain/Group.js';
import { Line } from '../domain/Line.js';
import { Rect } from '../domain/Rect.js';
import { ShapeFactory } from '../domain/ShapeFactory.js';
import { BuiltinShapeProvider } from './BuiltinShapeProvider.js';
import { ShapeDefinition } from '../domain/ShapeDefinition.js';
import { Text } from '../domain/Text.js';

export class BuiltinShapeFactory extends ShapeFactory {
  // Phase 1 type-name dispatch boundary; replace built-ins with provider registration in Phase 2.
  private readonly definitions = new Map<string, ShapeDefinition>([
    ['rect', new ShapeDefinition(['x', 'y', 'width', 'height'], (id, n) => new Rect(id, n[0]!, n[1]!, n[2]!, n[3]!), 'fill')],
    ['circle', new ShapeDefinition(['cx', 'cy', 'r'], (id, n) => new Circle(id, n[0]!, n[1]!, n[2]!), 'fill')],
    ['ellipse', new ShapeDefinition(['cx', 'cy', 'rx', 'ry'], (id, n) => new Ellipse(id, n[0]!, n[1]!, n[2]!, n[3]!), 'fill')],
    ['line', new ShapeDefinition(['x1', 'y1', 'x2', 'y2'], (id, n) => new Line(id, n[0]!, n[1]!, n[2]!, n[3]!), 'stroke')],
    ['text', new ShapeDefinition(['x', 'y'], (id, n, text) => new Text(id, n[0]!, n[1]!, text), undefined, true)],
    ['g', new ShapeDefinition([], id => new Group(id))],
  ]);

  constructor(registry = new ExtensionRegistry()) {
    super(registry);
    for (const [name, definition] of this.definitions) this.registry.shape(new BuiltinShapeProvider(name,definition));
  }
}
