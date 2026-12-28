"""Prüft alle FBX-Dateien: liest sie ohne Achsen-Umrechnung ein (Dateikoordinaten = Roblox-Koordinaten) und kontrolliert
Root (Unterseite auf y = 0, Größe wie in der Übersicht), Blickrichtung (Kopf liegt bei −Z), Namen der Meshes,
eingebettete Palettentextur und Dreiecke. Aufruf: python check_fbx.py <Blender-ordner>"""
import bpy, json, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0])
rows = json.load(open(os.path.join(OUT, 'Export', '_rows.json'), encoding='utf-8'))
bad = 0
for i, r in enumerate(rows, 1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=os.path.join(OUT, r['fbx']), use_manual_orientation=True, axis_forward='Y', axis_up='Z', global_scale=1.0)
    objs = {o.name.split('.')[0]: o for o in bpy.context.scene.objects if o.type == 'MESH'}
    errs = []
    def bounds(o):
        vs = [o.matrix_world @ v.co for v in o.data.vertices]
        return Vector([min(v[k] for v in vs) for k in range(3)]), Vector([max(v[k] for v in vs) for k in range(3)])
    root = objs.get('Root')
    if not root:
        errs.append('kein Root')
    else:
        lo, hi = bounds(root)
        sz = hi - lo
        k = sz.y / r['size'][1]  # Einheiten-Faktor des Imports
        if abs(lo.y) > 0.01 * k: errs.append('Root steht nicht auf y=0 (%.3f)' % lo.y)
        for a, e in ((0, r['size'][0]), (2, r['size'][2])):
            if abs(sz[a] - e * k) > 0.02 * e * k + 1e-3: errs.append('Root-Maß %s: %.3f statt %.3f' % ('xyz'[a], sz[a] / k, e))
        if abs(lo.x + hi.x) > 0.01 * k or abs(lo.z + hi.z) > 0.01 * k: errs.append('Root nicht mittig')
    head = objs.get('Head_Solid')
    if head and root:
        hlo, hhi = bounds(head)
        if (hlo.z + hhi.z) / 2 > 0.15 * r['size'][2] * k and 'Head' in r['joints'] and r['joints']['Head'][2] < 0:
            errs.append('Kopf liegt nicht vorn (−Z)')
    names = set(objs) - {'Root'}
    if names != set(r['meshes']): errs.append('Meshes weichen ab: %s' % sorted(names ^ set(r['meshes'])))
    tris = sum(len(o.data.polygons) for n, o in objs.items() if n != 'Root')
    if tris != r['tris']: errs.append('Dreiecke %d statt %d' % (tris, r['tris']))
    imgs = [im for im in bpy.data.images if im.size[0] > 0]
    if not imgs: errs.append('keine eingebettete Textur')
    for n, o in objs.items():
        if n != 'Root' and not o.data.uv_layers: errs.append('keine UVs: ' + n)
    status = 'ok' if not errs else 'FEHLER: ' + '; '.join(errs)
    bad += bool(errs)
    print('%d/%d %s – %s (Einheit x%.2f, %d Dreiecke, %d Meshes)' % (i, len(rows), r['name'], status, k if root else 0, tris, len(names)), flush=True)
print('Ergebnis: %d von %d FBX ohne Fehler' % (len(rows) - bad, len(rows)))
