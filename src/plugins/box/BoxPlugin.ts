import { Plugin,PluginContext } from '../../extensions/PluginContext.js';
import { BoxProvider } from './BoxProvider.js';
import { BoxAttributes } from './BoxAttributes.js';
import { BoxTypeLabel } from './BoxTypeLabel.js';
export default class BoxPlugin implements Plugin {
 activate(ctx: PluginContext): void { ctx.shape(new BoxProvider(ctx));ctx.attribute(new BoxAttributes());ctx.decorator(new BoxTypeLabel()); }
}

