import { ExtensionRegistry } from '../extensions/ExtensionRegistry.js';
import { NodeDirectoryReader } from '../infrastructure/NodeDirectoryReader.js';
import { BuiltinCommands } from '../builtins/BuiltinCommands.js';
import { BuiltinShapeFactory } from '../builtins/BuiltinShapeFactory.js';
import { Editor } from '../application/Editor.js';
import { CommandRouter } from '../cli/CommandRouter.js';
import { SvgCodec } from '../infrastructure/SvgCodec.js';
import { NodeDocumentStore } from '../infrastructure/NodeDocumentStore.js';
export class Defaults {
 static factory() { return new BuiltinShapeFactory(new ExtensionRegistry(new NodeDirectoryReader())); }
 static codec() { return new SvgCodec(this.factory()); }
 static store() { return new NodeDocumentStore(this.codec()); }
 static router(editor: Editor, factory = this.factory()) {
  new BuiltinCommands(editor,factory).register();
  return new CommandRouter(editor,factory);
 }
}

