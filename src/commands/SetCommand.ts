import { ExtensionRegistry } from '../extensions/ExtensionRegistry.js';
import { SvgDocument } from '../domain/SvgDocument.js';
import { EditCommand } from './EditCommand.js';

export class SetCommand extends EditCommand {
  constructor(private readonly id: string, private readonly attribute: string, private readonly value: string, private readonly registry = new ExtensionRegistry()) { super(); }
  protected override apply(document: SvgDocument): string {
    const shape = document.require(this.id);
    this.registry.set(shape, this.attribute, this.value, document);
    return `${shape.label} updated: ${this.attribute}=${JSON.stringify(this.value)}`;
  }
}
