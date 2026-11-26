import { DirectoryReader } from '../ports/DirectoryReader.js';
import { Shape } from '../domain/Shape.js';
import { ShapeProvider } from './ShapeProvider.js';
import { Command } from './Command.js';
import { TreeDecorator } from './TreeDecorator.js';
import { AttributeHandler } from './AttributeHandler.js';
export interface PluginContext {
 readonly directory?: DirectoryReader;
 create(type: string,id: string,args: readonly string[]): Shape;
 shape(provider: ShapeProvider): void;
 command(command: Command): void;
 decorator(decorator: TreeDecorator): void;
 attribute(handler: AttributeHandler): void;
}
export type Contributions = Partial<Record<'shapes'|'commands'|'decorators'|'attributes', string[]>>;
export interface Plugin { activate(context: PluginContext, options?: unknown): void }

