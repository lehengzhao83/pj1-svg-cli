import { Plugin,PluginContext } from '../../extensions/PluginContext.js';
import { DirCommand } from './DirCommand.js';
export default class DirPlugin implements Plugin {
 activate(ctx: PluginContext): void {
  if(!ctx.directory) throw new Error('directory reader unavailable');
  ctx.command(new DirCommand(ctx.directory));
 }
}

