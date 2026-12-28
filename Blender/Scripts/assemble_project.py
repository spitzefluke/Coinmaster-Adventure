"""Fügt alle Pets zu einer Gesamt-Projektdatei zusammen und legt die Materialbibliothek an.

Aufruf:  python assemble_project.py <Blender-ordner>
Schreibt:
    Coinmaster_Pets.blend            alle 99 Pets: Collection Pets > <Ei>Egg > <Name>, Raster (Zeile = Ei, Spalte = Seltenheit)
    Materials/Pet_Materialien.blend   Vorlagen: Palette (Solid), Palette Metall, Leuchten (Neon), Glas
"""
import bpy, json, os, sys

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0])
rows = json.load(open(os.path.join(OUT, 'Export', '_rows.json'), encoding='utf-8'))
RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'divine', 'celestial', 'secret']
GAP = 11.0

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
top = bpy.data.collections.new('Pets'); sc.collection.children.link(top)
eggs, egg_coll = [], {}
for r in rows:
    if r['folder'] not in egg_coll:
        eggs.append(r['folder'])
        c = bpy.data.collections.new(r['folder']); top.children.link(c); egg_coll[r['folder']] = c
for i, r in enumerate(rows, 1):
    with bpy.data.libraries.load(os.path.join(OUT, r['blend']), link=False) as (src, dst):
        dst.collections = [r['name']]
    c = dst.collections[0]
    egg_coll[r['folder']].children.link(c)
    dx, dy = RAR.index(r['rarity']) * GAP, -eggs.index(r['folder']) * GAP
    for o in c.objects:
        o.name = '%s · %s' % (r['name'], o.name.split('.')[0])
        o.location = (dx, dy, 0)
    print('%d/%d %s' % (i, len(rows), r['name']), flush=True)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'Coinmaster_Pets.blend'), compress=True)

# Materialbibliothek: die vier Vorlagen, aus denen jedes Pet seine Materialien bekommt
bpy.ops.wm.read_factory_settings(use_empty=True)
img = bpy.data.images.new('Palette (Beispiel)', 64, 64)
def mat(name, setup):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_fake_user = True
    bs = m.node_tree.nodes['Principled BSDF']
    tex = m.node_tree.nodes.new('ShaderNodeTexImage'); tex.image, tex.interpolation, tex.location = img, 'Closest', (-420, 120)
    m.node_tree.links.new(tex.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = 0.32
    if 'Coat Weight' in bs.inputs: bs.inputs['Coat Weight'].default_value = 0.35
    setup(m, bs, tex)
mat('Palette (Solid)', lambda m, bs, t: None)
mat('Palette Metall', lambda m, bs, t: (bs.inputs['Metallic'].__setattr__('default_value', 0.85), bs.inputs['Roughness'].__setattr__('default_value', 0.22)))
mat('Leuchten (Neon)', lambda m, bs, t: (m.node_tree.links.new(t.outputs['Color'], bs.inputs['Emission Color']), bs.inputs['Emission Strength'].__setattr__('default_value', 3.0)))
mat('Glas', lambda m, bs, t: (bs.inputs['Alpha'].__setattr__('default_value', 0.6), bs.inputs['Roughness'].__setattr__('default_value', 0.08)))
os.makedirs(os.path.join(OUT, 'Materials'), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'Materials', 'Pet_Materialien.blend'), compress=True)
print('fertig')
