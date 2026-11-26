import { Defaults } from './Defaults.js';
import { Editor } from '../application/Editor.js';
import { PluginInstaller } from './PluginInstaller.js';
import { PluginLoader } from './PluginLoader.js';
import { CodeAssembly } from './CodeAssembly.js';
import { SvgCodec } from '../infrastructure/SvgCodec.js';
import { NodeDocumentStore } from '../infrastructure/NodeDocumentStore.js';
export class Bootstrap {
 static async create(args: readonly string[]) {
  const factory=Defaults.factory(), editor=new Editor(new NodeDocumentStore(new SvgCodec(factory)));
  const router=Defaults.router(editor,factory), installer=new PluginInstaller(factory.registry);
  let errors: string[]=[];
  const index=args.indexOf('--config');
  if (index>=0) errors=args[index+1] ? await new PluginLoader(installer).load(args[index+1]!) : ['error: invalid plugin config'];
  else if (!args.includes('--no-plugins')) errors=CodeAssembly.install(installer);
  return {router,editor,errors};
 }
}

