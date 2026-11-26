import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BoxProvider} from '../src/plugins/box/BoxProvider.js';
import {BoxAttributes} from '../src/plugins/box/BoxAttributes.js';
import {BoxTypeLabel} from '../src/plugins/box/BoxTypeLabel.js';
import {Rect} from '../src/domain/Rect.js';
import {Text} from '../src/domain/Text.js';
import {SvgDocument} from '../src/domain/SvgDocument.js';
import {PluginContext} from '../src/extensions/PluginContext.js';
test('box plugin works with a substitute extension context and no other plugin packages',()=>{
 const context={create:(type:string,id:string,args:readonly string[])=>{
  if(type==='rect'){const shape=new Rect(id,...args.slice(0,4).map(Number) as [number,number,number,number]);shape.set('fill',args[4]!);return shape;}
  return new Text(id,Number(args[0]),Number(args[1]),args[2]!);
 }} as PluginContext;
 const box=new BoxProvider(context).create('test',['0','0','100','60','Title']);
 const handler=new BoxAttributes();handler.apply(box,'label','Updated');
 assert.equal(box.title().text,'Updated');handler.apply(box,'fill','red');assert.equal(box.body().attributes().fill,'red');
 assert.equal(new BoxTypeLabel().decorate(box),'(box)');
 assert.equal(new BoxTypeLabel().decorate(new Rect('plain',0,0,1,1)),'');
 const document=new SvgDocument();document.add(box);assert.equal(document.shapes.length,3);
});

