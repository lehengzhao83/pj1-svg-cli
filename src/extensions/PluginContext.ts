import { ShapeProvider } from './ShapeProvider.js';
import { Command } from './Command.js';
import { TreeDecorator } from './TreeDecorator.js';
import { AttributeHandler } from './AttributeHandler.js';
export interface PluginContext {
 shape(provider: ShapeProvider): void;
 command(command: Command): void;
 decorator(decorator: TreeDecorator): void;
 attribute(handler: AttributeHandler): void;
}
export type Contributions = Partial<Record<'shapes'|'commands'|'decorators'|'attributes', string[]>>;
export interface Plugin { activate(context: PluginContext, options?: unknown): void }

