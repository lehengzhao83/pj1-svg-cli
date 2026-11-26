import { build } from 'esbuild';
await build({entryPoints:['vscode-extension/src/extension.ts'],outfile:'vscode-extension/out/extension.cjs',bundle:true,platform:'node',format:'cjs',external:['vscode']});

