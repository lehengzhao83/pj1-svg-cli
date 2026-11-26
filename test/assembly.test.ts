import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Bootstrap} from '../src/host/Bootstrap.js';
test('dir before init and successful/failed queries preserve redo and dirty state',async()=>{
 const host=await Bootstrap.create([]),s=host.router;
 assert.doesNotMatch(s.run('dir'),/^error:/);
 s.run('init');s.run('create g g');s.run('undo');
 const before=host.editor.baseline();s.run('dir');s.run('dir invalid');s.run('stats');
 assert.doesNotMatch(s.run('redo'),/^error:/);
 assert.ok(host.editor.snapshot().find('g'));
 assert.deepEqual(host.editor.baseline()?.shapes,before?.shapes);
 assert.match(s.run('help'),/dir —/);
});
test('invalid config boots builtins without optional commands',async()=>{
 const host=await Bootstrap.create(['--config','missing-config.json']);
 assert.deepEqual(host.errors,['error: invalid plugin config']);
 assert.equal(host.router.run('stats'),'error: unknown command: stats');
 assert.equal(host.router.run('init'),'canvas 800x600 created');
 assert.equal(host.router.run('create g g'),'g#g created');
});

