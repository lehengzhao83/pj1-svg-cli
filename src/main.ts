import { Bootstrap } from './host/Bootstrap.js';
import { Repl } from './cli/Repl.js';
const host = await Bootstrap.create(process.argv.slice(2));
for (const error of host.errors) console.log(error.replace(/[\r\n]+/gu,' '));
await new Repl(host.router).start();

