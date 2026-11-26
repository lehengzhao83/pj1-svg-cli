import { Command } from '../extensions/Command.js';
import { Token } from '../cli/Token.js';
export class BuiltinCommand implements Command {
 readonly help = '';
 constructor(readonly name: string, private readonly handler: (tokens: readonly Token[]) => string) {}
 execute(tokens: readonly Token[]): string { return this.handler(tokens); }
}
