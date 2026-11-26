import { SaxesParser } from 'saxes';
export interface OutlineNode { name: string; start: number; end: number; selectionEnd: number; children: OutlineNode[] }
export class OutlineParser {
  parse(source: string): OutlineNode[] {
    const result: OutlineNode[] = [], stack: OutlineNode[] = [];
    let failed = false;
    const parser = new SaxesParser({ xmlns: false, position: true });
    parser.on('error', () => { failed = true; });
    parser.on('opentag', tag => {
      const start = source.lastIndexOf('<', parser.position - 1);
      const id = tag.attributes.id;
      const node: OutlineNode = { name: tag.name + (id ? '#' + id : ''), start, selectionEnd: start + 1 + tag.name.length, end: parser.position, children: [] };
      (stack.at(-1)?.children ?? result).push(node); stack.push(node);
    });
    parser.on('closetag', () => { const node = stack.pop(); if (node) node.end = parser.position; });
    try { parser.write(source).close(); } catch { failed = true; }
    return failed || stack.length ? [] : result;
  }
}

