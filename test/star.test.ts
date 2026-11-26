import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ModifiedStar} from '../src/plugins/tree-star/ModifiedStar.js';
import {Session} from './Session.js';
test('dirty content baseline: new node, ancestors, save, edit, undo and redo',()=>{
 const s=new Session(),star=new ModifiedStar();
 const label=(id?:string)=>{const doc=s.editor.snapshot();return star.decorate(id?doc.require(id):undefined,doc,s.editor.baseline());};
 assert.equal(label(),'');s.ok('create g g');s.ok('create rect r 0 0 1 1 in g');
 assert.equal(label('r'),'*');assert.equal(label('g'),'*');assert.equal(label(),'*');
 s.ok('save source.svg');assert.equal(label('r'),'');assert.equal(label(),'');
 s.ok('move r 1 0');assert.equal(label('r'),'*');assert.equal(label('g'),'*');
 s.ok('undo');assert.equal(label('r'),'');assert.equal(label(),'');
 s.ok('redo');assert.equal(label(),'*');
 s.ok('delete r');assert.equal(label('g'),'*');s.ok('undo');
 s.ok('read source.svg');assert.equal(label(),'');
});

