import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Defaults} from '../src/host/Defaults.js';
import {Editor} from '../src/application/Editor.js';
import {SvgCodec} from '../src/infrastructure/SvgCodec.js';
import {NodeDocumentStore} from '../src/infrastructure/NodeDocumentStore.js';
import {PluginInstaller} from '../src/host/PluginInstaller.js';
import BoxPlugin from '../src/plugins/box/index.js';
import {Box} from '../src/plugins/box/Box.js';
import {SetCommand} from '../src/commands/SetCommand.js';
const session=()=>{
 const factory=Defaults.factory(),editor=new Editor(new NodeDocumentStore(new SvgCodec(factory))),router=Defaults.router(editor,factory);
 const error=new PluginInstaller(factory.registry).install('box',{shapes:['box'],attributes:['box-attributes'],decorators:['box-type-label']},new BoxPlugin());
 assert.equal(error,undefined);router.run('init');
 return {factory,editor,router,codec:new SvgCodec(factory)};
};
test('box create/nesting/move/scale/labels and whole-command undo',()=>{
 const s=session();assert.match(s.router.run('create box n 10 20 100 60 "开始"'),/created/);
 assert.ok(s.editor.snapshot().require('n') instanceof Box);
 assert.match(s.router.run('tree'),/g#n \(box\)/);
 const before=s.codec.encode(s.editor.snapshot());
 s.router.run('set n fill orange');assert.equal((s.editor.snapshot().require('n') as Box).body().attributes().fill,'orange');
 s.router.run('undo');assert.equal(s.codec.encode(s.editor.snapshot()),before);
 s.router.run('redo');assert.equal((s.editor.snapshot().require('n') as Box).body().attributes().fill,'orange');
 s.router.run('set n label "new label"');assert.equal((s.editor.snapshot().require('n') as Box).title().text,'new label');
 s.router.run('undo');assert.equal((s.editor.snapshot().require('n') as Box).title().text,'开始');s.router.run('redo');
 s.router.run('create box child 0 0 10 10 "child" in n');s.router.run('move n 2 3');s.router.run('scale n 2');
 assert.equal(s.editor.snapshot().require('n-rect').geometry().x,'24');
 assert.equal(s.editor.snapshot().require('child-rect').geometry().x,'4');
 assert.equal(s.router.run('ungroup n'),'error: cannot ungroup composite shape: n');
});
test('box collisions and forbidden direct structural changes are atomic',()=>{
 const s=session();s.router.run('create rect n-rect 0 0 1 1');
 assert.match(s.router.run('create box n 0 0 10 10 "n"'),/id already exists: n-rect/);
 assert.equal(s.editor.snapshot().find('n'),undefined);
 s.router.run('create box b 0 0 10 10 "b"');s.router.run('create g target');
 for(const command of ['delete b-rect','addto target b-label','group steal b-rect']) {
  const before=s.codec.encode(s.editor.snapshot());assert.match(s.router.run(command),/^error:/);assert.equal(s.codec.encode(s.editor.snapshot()),before);
 }
});
test('box round trip restores semantics; missing plugin degrades; invalid structure rejects',()=>{
 const s=session();s.router.run('create box b 0 0 10 10 "b"');
 const xml=s.codec.encode(s.editor.snapshot());assert.match(xml,/data-kind="box"/);
 assert.ok(s.codec.decode(xml).document.require('b') instanceof Box);
 assert.equal(Defaults.codec().decode(xml).document.require('b') instanceof Box,false);
 assert.throws(()=>s.codec.decode('<svg><g id="broken" data-kind="box"/></svg>'),/invalid box structure/);
});
test('attribute conflict and partial failure keep content and history unchanged',()=>{
 const s=session();s.router.run('create box b 0 0 10 10 "b"');
 const before=s.codec.encode(s.editor.snapshot());
 s.factory.registry.attribute({name:'broken',handles:(_s,a)=>a==='explode',apply:shape=>{shape.set('fill','red');throw Error('partially modified');}});
 assert.match(s.router.run('set b explode x'),/partially modified/);assert.equal(s.codec.encode(s.editor.snapshot()),before);
 s.factory.registry.attribute({name:'conflict',handles:(_s,a)=>a==='fill',apply:()=>{throw Error('must not run');}});
 assert.match(s.router.run('set b fill red'),/ambiguous attribute handler/);assert.equal(s.codec.encode(s.editor.snapshot()),before);
 s.editor.execute(new SetCommand('b','stroke','blue',s.factory.registry));s.router.run('undo');assert.equal(s.codec.encode(s.editor.snapshot()),before);
 s.router.run('undo');assert.equal(s.editor.snapshot().find('b'),undefined);
});
test('multi-part attribute edits are one undo unit and partial failure preserves redo',()=>{
 const s=session();s.router.run('create box b 0 0 10 10 "b"');
 s.factory.registry.attribute({name:'multi',handles:(_shape,attr)=>attr==='both',apply:shape=>{
  (shape as Box).body().set('fill','orange');(shape as Box).title().set('text','both changed');
 }});
 s.factory.registry.attribute({name:'partial',handles:(_shape,attr)=>attr==='fail-both',apply:shape=>{
  (shape as Box).body().set('fill','red');(shape as Box).title().set('text','must roll back');throw Error('partial failure');
 }});
 const before=s.codec.encode(s.editor.snapshot());s.router.run('set b both x');
 const after=s.codec.encode(s.editor.snapshot());assert.notEqual(after,before);
 s.router.run('undo');assert.equal(s.codec.encode(s.editor.snapshot()),before);
 assert.match(s.router.run('set b fail-both x'),/partial failure/);assert.equal(s.codec.encode(s.editor.snapshot()),before);
 assert.doesNotMatch(s.router.run('redo'),/^error:/);assert.equal(s.codec.encode(s.editor.snapshot()),after);
});

