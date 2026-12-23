"""Exportiert die fertigen Blender-Modelle als GLB für die Pet-Werkstatt (Browser, three.js).
Aufruf: python export_web.py <Blender-ordner> <ausgabe-ordner> [ids]
Ausgabe: models/<id>.glb (ohne Root, Palettentextur eingebettet, Y oben, Blick nach +Z wie in der Werkstatt, Maße in Studs),
renders/<id>.jpg (aus Renders/, 448 px) und blender.json (Größe, Dreiecke, Meshes, Gelenke in glTF-Koordinaten, Studs)."""
import bpy, json, os, sys
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SRC, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
only = set(argv[2].split(',')) if len(argv) > 2 else None
rows = json.load(open(os.path.join(SRC, 'Export', '_rows.json'), encoding='utf-8'))
os.makedirs(os.path.join(OUT, 'models'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'renders'), exist_ok=True)
meta = {}
for i, r in enumerate(rows, 1):
    W, H, D = r['size']
    # Gelenke stehen in Roblox-Koordinaten (−bx, bz − H/2, by). Der glTF-Export (Y oben) macht aus Blender (x, y, z) (x, z, −y),
    # das Pet schaut dann nach +Z wie in der Werkstatt. Also glTF = (−rx, ry + H/2, −rz).
    joints = {k: [round(-v[0], 4), round(v[1] + H / 2, 4), round(-v[2], 4)] for k, v in r['joints'].items()}
    meta[r['id']] = {'size': r['size'], 'tris': r['tris'], 'meshes': len(r['meshes']), 'joints': joints, 'float': r['float']}
    if only and r['id'] not in only:
        continue
    bpy.ops.wm.open_mainfile(filepath=os.path.join(SRC, r['blend']))
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and o.name.split('.')[0] != 'Root':
            o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'models', r['id'] + '.glb'), export_format='GLB', use_selection=True,
                              export_yup=True, export_apply=True, export_materials='EXPORT', export_image_format='AUTO',
                              export_texcoords=True, export_normals=True, export_animations=False, export_extras=False)
    src = os.path.join(SRC, 'Renders', r['folder'], os.path.basename(r['blend'])[:-6] + '.png')
    from PIL import Image
    Image.open(src).convert('RGB').save(os.path.join(OUT, 'renders', r['id'] + '.jpg'), quality=84, optimize=True, progressive=True)
    print('%d/%d %s' % (i, len(rows), r['name']), flush=True)
json.dump(meta, open(os.path.join(OUT, 'blender.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
