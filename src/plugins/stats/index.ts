import { Plugin,PluginContext } from '../../extensions/PluginContext.js';
import { StatsCommand } from './StatsCommand.js';
export default class StatsPlugin implements Plugin { activate(ctx: PluginContext): void { ctx.command(new StatsCommand()); } }

