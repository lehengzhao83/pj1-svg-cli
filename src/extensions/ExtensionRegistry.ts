import { DirectoryReader } from '../ports/DirectoryReader.js';
import { ShapeProvider } from './ShapeProvider.js';
import { Command } from './Command.js';
import { TreeDecorator } from './TreeDecorator.js';
import { AttributeHandler } from './AttributeHandler.js';
import { PluginContext, Contributions } from './PluginContext.js';
import { Shape } from '../domain/Shape.js';
import { SvgDocument } from '../domain/SvgDocument.js';
export class ExtensionRegistry implements PluginContext {
 constructor(readonly directory?: DirectoryReader, private readonly inherited?: ExtensionRegistry) {}
 create(type: string,id: string,args: readonly string[]): Shape {
  const provider=this.shapes.get(type) ?? this.inherited?.shapes.get(type);
  if(!provider) throw new Error('unknown shape type: '+type+' (is the plugin loaded?)');
  return provider.create(id,args);
 }

 readonly shapes = new Map<string, ShapeProvider>();
 readonly commands = new Map<string, Command>();
 readonly decorators = new Map<string, TreeDecorator>();
 readonly attributes = new Map<string, AttributeHandler>();
 private add<T extends {readonly name:string}>(map: Map<string,T>, category: string, value: T): void {
  const methods: Record<string,string[]> = {shapes:['create','import'],commands:['execute'],decorators:['decorate'],attributes:['handles','apply']};
  if (!value || typeof value.name!=='string' || !value.name || methods[category]!.some(method=>typeof (value as unknown as Record<string,unknown>)[method]!=='function')) {
   throw new Error('invalid extension contract: '+category+'/'+value?.name);
  }
  if (!value.name || map.has(value.name)) throw new Error('duplicate registration: '+category+'/'+value.name);
  map.set(value.name,value);
 }
 shape(value: ShapeProvider): void { this.add(this.shapes,'shapes',value); }
 command(value: Command): void { this.add(this.commands,'commands',value); }
 decorator(value: TreeDecorator): void { this.add(this.decorators,'decorators',value); }
 attribute(value: AttributeHandler): void { this.add(this.attributes,'attributes',value); }
 names(): Contributions {
  return {shapes:[...this.shapes.keys()],commands:[...this.commands.keys()],decorators:[...this.decorators.keys()],attributes:[...this.attributes.keys()]};
 }
 merge(stage: ExtensionRegistry): void {
  const categories = ['shapes','commands','decorators','attributes'] as const;
  for (const category of categories) for (const name of stage[category].keys())
   if (this[category].has(name)) throw new Error('duplicate registration: '+category+'/'+name);
  for (const [k,v] of stage.shapes) this.shapes.set(k,v);
  for (const [k,v] of stage.commands) this.commands.set(k,v);
  for (const [k,v] of stage.decorators) this.decorators.set(k,v);
  for (const [k,v] of stage.attributes) this.attributes.set(k,v);
 }
 set(shape: Shape, attribute: string, value: string, document: SvgDocument): void {
  // Predicates receive isolated snapshots. Mutation here cannot escape into the transaction.
  const hits = [...this.attributes.values()].filter(handler => handler.handles(shape.clone(),attribute));
  if (hits.length > 1) throw new Error('ambiguous attribute handler: '+attribute);
  if (hits.length) hits[0]!.apply(shape,attribute,value,document);
  else shape.set(attribute,value);
 }
 suffix(shape: Shape | undefined, document: SvgDocument, baseline?: SvgDocument): string {
  return [...this.decorators.values()].map(decorator => decorator.decorate(shape,document,baseline)).filter(Boolean).map(label=>' '+label).join('');
 }
}

