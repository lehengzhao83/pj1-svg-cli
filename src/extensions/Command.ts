import { Editor } from '../application/Editor.js';
import { Token } from '../cli/Token.js';
export interface Command { readonly name: string; readonly help: string; execute(tokens: readonly Token[], editor: Editor): string }

