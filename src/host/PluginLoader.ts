import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { PluginInstaller } from './PluginInstaller.js';
import { Contributions } from '../extensions/PluginContext.js';
export class PluginLoader {
 constructor(private readonly installer: PluginInstaller) {}
 async load(path: string): Promise<string[]> {
  let config: {plugins:{module:string;enabled?:boolean;options?:unknown}[]};
  try {
   config = JSON.parse(readFileSync(path,'utf8'));
   if (!config || !Array.isArray(config.plugins) || config.plugins.some(p=>!p || typeof p.module!=='string' || !p.module || (p.enabled!==undefined && typeof p.enabled!=='boolean'))) throw new Error();
  } catch { return ['error: invalid plugin config']; }
  const errors: string[]=[];
  for (const entry of config.plugins) {
   if (entry.enabled===false) continue;
   let modulePath: string;
   try {
    const require = createRequire(pathToFileURL(resolve(path)));
    modulePath = entry.module.startsWith('.') || isAbsolute(entry.module) ? resolve(dirname(path),entry.module) : require.resolve(entry.module);
    if (!existsSync(modulePath)) throw new Error();
    if (statSync(modulePath).isDirectory()) {
     const manifest = JSON.parse(readFileSync(resolve(modulePath,'package.json'),'utf8'));
     const entry = manifest.main ?? (existsSync(resolve(modulePath,'index.js')) ? 'index.js' : 'index.ts');
     modulePath = resolve(modulePath,entry);
    }
   } catch { errors.push('error: plugin not found: '+entry.module); continue; }
   let name = entry.module;
   try {
    const manifest = JSON.parse(readFileSync(resolve(dirname(modulePath),'package.json'),'utf8')) as {name:string;contributes?:Contributions};
    name = manifest.name || name;
    const loaded = await import(pathToFileURL(modulePath).href);
    if (!loaded.default) { errors.push('error: plugin has no default export: '+entry.module); continue; }
    const plugin = typeof loaded.default === 'function' ? new loaded.default() : loaded.default;
    const error = this.installer.install(name,manifest.contributes ?? {},plugin,entry.options);
    if (error) errors.push(error);
   } catch(error) { errors.push('error: plugin failed to activate: '+name+' ('+(error instanceof Error?error.message:String(error))+')'); }
  }
  return errors;
 }
}

