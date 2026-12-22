"""Baut aus den GLB-Exporten der Pet-Werkstatt die Blender-Modelle aller 99 Pets und exportiert sie für Roblox.

Aufruf (Blender als Python-Modul `bpy` oder `blender -b -P`):
    python build_pets.py <glb-ordner> <Blender-ordner> [pet-id,pet-id,...]

Je Pet entsteht:
    Pets/<Ei>/<Name>.blend           eigene Collection, gepackte Palettentextur
    Textures/<Ei>/<Name>.png         Farbpalette (jede Fläche zeigt auf ein Farbfeld)
    Export/<Ei>/<Name>.fbx           für Roblox Studio (−Z vorn, Y oben, Texturen eingebettet)
Dazu Export/Uebersicht.csv, Export/Uebersicht.md und Export/PetRigData.lua (Größen und Gelenke für Roblox).

Aufteilung der Meshes (jeweils pro bewegliches Teil Body, Head, WingL, WingR, Tail, ArmL, ArmR, Tentacle1..8):
    <Teil>_Solid               normale Flächen, Palettentextur
    <Teil>_Metal               Metallteile, Palettentextur
    <Teil>_Glow_<rrggbb>       leuchtende Teile einer Farbe (in Roblox: Neon)
    <Teil>_Glass_<rrggbb>_<nn> durchscheinende Teile (nn = Deckkraft in Prozent)
    Root                       unsichtbarer Quader: Unterseite = Boden, Mitte = Drehpunkt des Pets
"""
import bpy, bmesh, json, math, os, re, sys
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
GLB_DIR, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
ONLY = set(argv[2].split(',')) if len(argv) > 2 and argv[2] else None

S = 1.5  # Studs pro Werkstatt-Einheit: ein Common-Hund ist etwa 2,7 Studs hoch, ein Spieler 5
EGG_FOLDER = {e: e.capitalize() + 'Egg' for e in ['normal', 'wald', 'eis', 'engel', 'galaxie', 'candy', 'admin', 'release', 'atlantis', 'lava', 'cartoon']}
RAR_NAME = {'common': 'Common', 'uncommon': 'Uncommon', 'rare': 'Rare', 'epic': 'Epic', 'legendary': 'Legendary', 'mythic': 'Mythic', 'divine': 'Divine', 'celestial': 'Celestial', 'secret': 'Secret'}
# Dreiecks-Budget: große, runde Teile werden vereinfacht, kleine Details (Augen, Schmuck) bleiben
DECIMATE = [(400, 0.38), (250, 0.48), (160, 0.65)]


def safe(name):
    return re.sub(r'\s+', ' ', re.sub(r'[\\/:*?"<>|]+', '', name)).strip()


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def near_white(h):
    return min(hexrgb(h)) > 0.93


def tri_count(me):
    return sum(len(p.vertices) - 2 for p in me.polygons)


def apply_mod(o, m):
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
        bpy.ops.object.modifier_apply(modifier=m.name)


def classify(kind, hexc, op):
    if kind in ('ghost', 'glass') and op < 0.99:
        return 'Glass_%s_%02d' % (hexc[1:], round(op * 100) if op < 0.995 else 99)
    if kind == 'glow' and not near_white(hexc):
        return 'Glow_' + hexc[1:]
    if kind == 'metal':
        return 'Metal'
    return 'Solid'


def material(name, img, group, hexc):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes.get('Principled BSDF')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image, tex.interpolation, tex.location = img, 'Closest', (-420, 120)
    nt.links.new(tex.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = 0.32
    if 'Coat Weight' in bs.inputs:
        bs.inputs['Coat Weight'].default_value = 0.35
        bs.inputs['Coat Roughness'].default_value = 0.08
    if group == 'Metal':
        bs.inputs['Metallic'].default_value = 0.85
        bs.inputs['Roughness'].default_value = 0.22
    elif group.startswith('Glow'):
        nt.links.new(tex.outputs['Color'], bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value = 3.0
    elif group.startswith('Glass'):
        op = int(group.rsplit('_', 1)[1]) / 100
        bs.inputs['Alpha'].default_value = op
        bs.inputs['Roughness'].default_value = 0.08
        bs.inputs['Emission Color'].default_value = (*hexrgb(hexc), 1)
        bs.inputs['Emission Strength'].default_value = 0.4
        if hasattr(m, 'surface_render_method'):
            m.surface_render_method = 'BLENDED'
    return m


def build(pet):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system, sc.unit_settings.scale_length = 'METRIC', 1.0
    bpy.ops.import_scene.gltf(filepath=os.path.join(GLB_DIR, pet['id'] + '.glb'), merge_vertices=False)
    objs = [o for o in sc.objects if o.type == 'MESH']
    # Weltlage einbacken, Hierarchie auflösen, Maßstab in Studs
    sm = Matrix.Scale(S, 4)
    for o in objs:
        o.data = o.data.copy()
        o.data.transform(sm @ o.matrix_world)
    for o in [o for o in sc.objects if o.type != 'MESH']:
        bpy.data.objects.remove(o)
    for o in objs:
        o.parent = None
        o.matrix_world = Matrix.Identity(4)
    # Mitte über dem Boden: x/y zentrieren, Höhe bleibt (schwebende Pets schweben weiter)
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for o in objs:
        for v in o.data.vertices:
            lo = Vector(map(min, lo, v.co)); hi = Vector(map(max, hi, v.co))
    shift = Vector((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, 0))
    for o in objs:
        o.data.transform(Matrix.Translation(shift))
    lo, hi = lo + shift, hi + shift
    top = hi.z
    # Teile einordnen, säubern, vereinfachen
    groups, colors, tris_in = {}, [], 0
    for o in objs:
        base = re.sub(r'\.\d{3}$', '', o.name)  # nur Blenders Endung .001 abschneiden, nicht die Deckkraft 0.7
        try:
            part, kind, hexc, op = base.split('|')
            op = float(op) / 100  # Deckkraft in Prozent (ganze Zahl, damit Blender sie nicht für eine Namensendung hält)
        except ValueError:
            part, kind, hexc, op = 'Body', 'matte', '#cccccc', 1.0
        me = o.data
        tris_in += tri_count(me)
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        bm.to_mesh(me); bm.free()
        t = tri_count(me)
        for lim, ratio in DECIMATE:
            if t > lim:
                d = o.modifiers.new('Vereinfachen', 'DECIMATE'); d.ratio = ratio; d.use_collapse_triangulate = True
                apply_mod(o, d)
                break
        hexc = hexc.lower()
        if hexc not in colors:
            colors.append(hexc)
        o['_hex'] = hexc
        groups.setdefault((part, classify(kind, hexc, op)), []).append(o)
    # Farbpalette: ein Farbfeld je Farbe, alle UVs eines Teils zeigen auf die Feldmitte
    grid = 8 if len(colors) <= 64 else 16
    cell = 8
    size = grid * cell
    img = bpy.data.images.new(pet['id'] + '_palette', size, size, alpha=False)
    px = [0.0] * (size * size * 4)
    for i, hc in enumerate(colors):
        r, g, b = hexrgb(hc)
        cx, cy = (i % grid) * cell, (i // grid) * cell
        for y in range(cy, cy + cell):
            for x in range(cx, cx + cell):
                k = (y * size + x) * 4
                px[k:k + 4] = [r, g, b, 1.0]
    img.pixels[:] = px
    tex_dir = os.path.join(OUT, 'Textures', EGG_FOLDER[pet['egg']]); os.makedirs(tex_dir, exist_ok=True)
    img.filepath_raw = os.path.join(tex_dir, safe(pet['name']) + '.png'); img.file_format = 'PNG'; img.save(); img.pack()
    for o in objs:
        i = colors.index(o['_hex'])
        u, v = ((i % grid) + 0.5) / grid, ((i // grid) + 0.5) / grid
        uv = o.data.uv_layers[0] if o.data.uv_layers else o.data.uv_layers.new(name='UVMap')
        for l in uv.data:
            l.uv = (u, v)
        while len(o.data.uv_layers) > 1:
            o.data.uv_layers.remove(o.data.uv_layers[1])
        o.data.materials.clear()
    # Zusammenfügen je Teil und Gruppe
    mats, finals = {}, []
    for (part, grp), lst in sorted(groups.items()):
        hexc = lst[0]['_hex']
        key = grp if grp in ('Solid', 'Metal') else grp
        if key not in mats:
            mats[key] = material('%s_%s' % (pet['id'], key), img, grp, hexc)
        for o in lst:
            o.data.materials.append(mats[key])
        keep = lst[0]
        if len(lst) > 1:
            with bpy.context.temp_override(active_object=keep, selected_editable_objects=lst, selected_objects=lst):
                bpy.ops.object.join()
        keep.name = keep.data.name = '%s_%s' % (part, grp)
        # weiche Rundungen, harte Kanten an 90-Grad-Ecken
        with bpy.context.temp_override(object=keep, active_object=keep, selected_objects=[keep], selected_editable_objects=[keep]):
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
        bm = bmesh.new(); bm.from_mesh(keep.data); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(keep.data); bm.free()
        finals.append(keep)
    # Root: Unterseite auf dem Boden, Größe = Umriss des Pets
    W, D, H = hi.x - lo.x, hi.y - lo.y, max(top, 0.5)
    rme = bpy.data.meshes.new('Root')
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(W, D, H), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, H / 2), verts=bm.verts)
    bm.to_mesh(rme); bm.free()
    root = bpy.data.objects.new('Root', rme)
    root.display_type, root.hide_render = 'WIRE', True
    # Collections: Pets > <Ei> > <Name>
    cp = bpy.data.collections.new('Pets'); sc.collection.children.link(cp)
    ce = bpy.data.collections.new(EGG_FOLDER[pet['egg']]); cp.children.link(ce)
    c = bpy.data.collections.new(pet['name']); ce.children.link(c)
    for o in finals:
        for u in list(o.users_collection):
            u.objects.unlink(o)
        c.objects.link(o)
    c.objects.link(root)
    c['pet_id'], c['egg'], c['rarity'] = pet['id'], pet['egg'], pet['rarity']
    tris_out = sum(tri_count(o.data) for o in finals)
    folder = EGG_FOLDER[pet['egg']]
    for sub in ('Pets', 'Export'):
        os.makedirs(os.path.join(OUT, sub, folder), exist_ok=True)
    blend = os.path.join(OUT, 'Pets', folder, safe(pet['name']) + '.blend')
    fbx = os.path.join(OUT, 'Export', folder, safe(pet['name']) + '.fbx')
    bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
    bpy.ops.export_scene.fbx(filepath=fbx, use_selection=False, object_types={'MESH'}, apply_unit_scale=True,
                             apply_scale_options='FBX_SCALE_UNITS', axis_forward='Z', axis_up='Y', bake_space_transform=True,
                             use_mesh_modifiers=True, mesh_smooth_type='FACE', use_triangles=True, add_leaf_bones=False,
                             path_mode='COPY', embed_textures=True, use_custom_props=False)
    # Gelenke in Roblox-Koordinaten (Studs, relativ zur Mitte von Root; vorn = −Z)
    joints = {}
    for name, (x, y, z) in pet['joints'].items():
        b = Vector((x * S, -z * S, y * S)) + shift
        joints[name] = (round(-b.x, 3), round(b.z - H / 2, 3), round(b.y, 3))
    return dict(id=pet['id'], name=pet['name'], egg=pet['egg'], folder=folder, rarity=pet['rarity'],
                blend=os.path.relpath(blend, OUT), fbx=os.path.relpath(fbx, OUT), tris_in=int(tris_in), tris=int(tris_out),
                meshes=sorted(o.name for o in finals), colors=len(colors), size=(round(W, 3), round(H, 3), round(D, 3)),
                joints=joints, outline=pet['outline'], float=pet['float'])


def lua_str(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'


def write_reports(rows):
    exp = os.path.join(OUT, 'Export')
    with open(os.path.join(exp, 'Uebersicht.csv'), 'w', encoding='utf-8') as f:
        f.write('Nr;Pet;Ei;Seltenheit;Blender-Datei;FBX-Datei;Dreiecke;Dreiecke vorher;Meshes;Farben;Groesse (Studs B x H x T)\n')
        for i, r in enumerate(rows, 1):
            f.write('%d;%s;%s;%s;%s;%s;%d;%d;%d;%d;%s\n' % (i, r['name'], r['folder'], RAR_NAME[r['rarity']], r['blend'], r['fbx'], r['tris'], r['tris_in'], len(r['meshes']), r['colors'], ' x '.join('%.2f' % v for v in r['size'])))
    with open(os.path.join(exp, 'Uebersicht.md'), 'w', encoding='utf-8') as f:
        tot = sum(r['tris'] for r in rows)
        f.write('# Pet-Modelle – Übersicht\n\n%d Pets, zusammen %d Dreiecke (Schnitt %d je Pet).\n\n' % (len(rows), tot, tot // max(len(rows), 1)))
        f.write('| Nr | Pet | Ei | Seltenheit | Blender-Datei | FBX-Datei | Dreiecke | Meshes |\n|---:|---|---|---|---|---|---:|---:|\n')
        for i, r in enumerate(rows, 1):
            f.write('| %d | %s | %s | %s | `%s` | `%s` | %d | %d |\n' % (i, r['name'], r['folder'], RAR_NAME[r['rarity']], r['blend'], r['fbx'], r['tris'], len(r['meshes'])))
    with open(os.path.join(exp, 'PetRigData.lua'), 'w', encoding='utf-8') as f:
        f.write('-- Automatisch erzeugt von Blender/Scripts/build_pets.py. Größe des Root-Quaders und Gelenke je Pet\n')
        f.write('-- (Studs, relativ zur Mitte von Root, vorn = −Z). Wird vom Import-Skript und von PetAnimate benutzt.\n')
        f.write('return {\n')
        for r in rows:
            j = ', '.join('%s = Vector3.new(%s, %s, %s)' % (k, *v) for k, v in sorted(r['joints'].items()))
            f.write('\t[%s] = { Name = %s, Folder = %s, Rarity = %s, Size = Vector3.new(%s, %s, %s), Outline = %s, Float = %s, Joints = { %s } },\n' % (
                lua_str(r['id']), lua_str(r['name']), lua_str(r['folder']), lua_str(r['rarity']), *r['size'], str(r['outline']).lower(), str(r['float']).lower(), j))
        f.write('}\n')


if __name__ == '__main__':
    pets = json.load(open(os.path.join(GLB_DIR, 'pets.json'), encoding='utf-8'))
    rows_path = os.path.join(OUT, 'Export', '_rows.json')
    old = {r['id']: r for r in json.load(open(rows_path, encoding='utf-8'))} if os.path.exists(rows_path) else {}
    for i, p in enumerate(pets, 1):
        if ONLY and p['id'] not in ONLY:
            continue
        r = build(p)
        old[p['id']] = r
        print('%d/99 %s (%s, %s): %d -> %d Dreiecke, %d Meshes' % (i, p['name'], r['folder'], RAR_NAME[p['rarity']], r['tris_in'], r['tris'], len(r['meshes'])), flush=True)
    rows = [old[p['id']] for p in pets if p['id'] in old]
    os.makedirs(os.path.join(OUT, 'Export'), exist_ok=True)
    json.dump(rows, open(rows_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    write_reports(rows)
