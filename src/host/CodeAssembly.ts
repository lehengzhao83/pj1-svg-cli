import { PluginInstaller } from './PluginInstaller.js';
import StatsPlugin from '../plugins/stats/index.js';
import DirPlugin from '../plugins/dir/index.js';
import BoxPlugin from '../plugins/box/index.js';
import StarPlugin from '../plugins/tree-star/index.js';
export class CodeAssembly {
 static install(installer: PluginInstaller): string[] {
  return [
   installer.install('@svgframe/plugin-stats',{commands:['stats']},new StatsPlugin()),
   installer.install('@svgframe/plugin-dir',{commands:['dir']},new DirPlugin()),
   installer.install('@svgframe/plugin-shape-box',{shapes:['box'],attributes:['box-attributes'],decorators:['box-type-label']},new BoxPlugin()),
   installer.install('@svgframe/plugin-tree-star',{decorators:['modified-star']},new StarPlugin()),
  ].filter((error): error is string=>error!==undefined);
 }
}
