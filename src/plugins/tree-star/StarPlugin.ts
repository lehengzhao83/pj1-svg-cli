import {Plugin,PluginContext} from '../../extensions/PluginContext.js';
import {ModifiedStar} from './ModifiedStar.js';
export default class StarPlugin implements Plugin {activate(context: PluginContext): void {context.decorator(new ModifiedStar());}}

