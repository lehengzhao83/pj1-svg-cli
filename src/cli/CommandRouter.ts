import { Editor } from '../application/Editor.js';
import { ShapeFactory } from '../domain/ShapeFactory.js';
import { Tokenizer } from './Tokenizer.js';
export class CommandRouter {
 private readonly tokenizer = new Tokenizer();
 constructor(private readonly editor: Editor, private readonly factory: ShapeFactory) {}
 get shouldExit(): boolean { return this.editor.shouldExit; }
 run(line: string): string {
  try {
   const tokens=this.tokenizer.parse(line);
   if (!tokens.length) return '';
   const command=this.factory.registry.commands.get(tokens[0]!.value);
   if (!command) throw new Error('unknown command: '+tokens[0]!.value);
   return command.execute(tokens.slice(1),this.editor);
  } catch(error) { return 'error: '+(error instanceof Error?error.message:String(error)).replace(/[\r\n]+/gu,' '); }
 }
}
