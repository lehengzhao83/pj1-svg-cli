import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OutlineParser } from '../vscode-extension/src/OutlineParser.js';
test('outline hierarchy, missing ids, offsets, edit updates and incomplete XML', () => {
 const parser = new OutlineParser();
 const xml = '<svg>\n  <g id="scene"><rect id="start"/><text>hi</text></g></svg>';
 const tree = parser.parse(xml);
 assert.equal(tree[0]?.name,'svg');
 assert.equal(tree[0]?.children[0]?.children[0]?.name,'rect#start');
 assert.equal(tree[0]?.children[0]?.children[1]?.name,'text');
 const rect = tree[0]!.children[0]!.children[0]!;
 assert.equal(xml.slice(rect.start,rect.end),'<rect id="start"/>');
 assert.equal(parser.parse(xml.replace('start','updated'))[0]?.children[0]?.children[0]?.name,'rect#updated');
 assert.deepEqual(parser.parse('<svg><g'),[]);
 assert.deepEqual(parser.parse('<svg><rect></svg>'),[]);
 assert.deepEqual(parser.parse('<svg/><svg/>'),[]);
});

