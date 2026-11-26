import {readdirSync,copyFileSync,writeFileSync,readFileSync,mkdirSync} from 'node:fs';
for(const name of readdirSync('src/plugins')){mkdirSync('dist/plugins/'+name,{recursive:true});copyFileSync('src/plugins/'+name+'/package.json','dist/plugins/'+name+'/package.json');}
const config=JSON.parse(readFileSync('plugins.config.json','utf8'));
for(const entry of config.plugins)entry.module=entry.module.replace('./src/','./').replace(/\.ts$/,'.js');
writeFileSync('dist/plugins.config.json',JSON.stringify(config,null,2)+'\n');

