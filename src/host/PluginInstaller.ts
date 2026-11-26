import { ExtensionRegistry } from '../extensions/ExtensionRegistry.js';
import { Plugin, Contributions } from '../extensions/PluginContext.js';
export class PluginInstaller {
 constructor(private readonly registry: ExtensionRegistry) {}
 install(name: string, declared: Contributions, plugin: Plugin, options?: unknown): string | undefined {
  const stage = new ExtensionRegistry(this.registry.directory,this.registry);
  try {
   if (!plugin || typeof plugin.activate !== 'function') throw new Error('invalid activate method');
   plugin.activate(stage,options);
   const actual = stage.names();
   const normalize = (manifest: Contributions): string => JSON.stringify(Object.fromEntries(
    ['shapes','commands','decorators','attributes'].map(key=>[key,[...new Set(manifest[key as keyof Contributions] ?? [])].sort()]),
   ));
   if (normalize(declared)!==normalize(actual)) return 'error: plugin manifest mismatch: '+name+' (declared: '+normalize(declared)+', registered: '+normalize(actual)+')';
   this.registry.merge(stage);
  } catch(error) {
   const reason = error instanceof Error ? error.message : String(error);
   return reason.startsWith('duplicate registration:') ? 'error: '+reason : 'error: plugin failed to activate: '+name+' ('+reason+')';
  }
  return undefined;
 }
}

