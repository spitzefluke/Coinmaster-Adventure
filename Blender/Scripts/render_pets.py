"""Render-Vorschau je Pet (Cycles, CPU) und ein Gesamtbild aller Pets.

Aufruf:  python render_pets.py <Blender-ordner> [pet-id,...] [--samples N] [--size PX]
Liest Export/_rows.json, öffnet Pets/<Ei>/<Name>.blend, stellt Kamera, Licht und einen Sockel in der
Seltenheitsfarbe dazu (nur fürs Bild, nicht in der Datei gespeichert) und schreibt Renders/<Ei>/<Name>.png.
Am Ende entsteht Renders/Alle_Pets.png (eine Zeile pro Ei, von Common bis Secret).
"""
import bpy, json, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0])
opts = {argv[i]: argv[i + 1] for i in range(len(argv) - 1) if argv[i].startswith('--')}
pos = [a for i, a in enumerate(argv[1:], 1) if not a.startswith('--') and not argv[i - 1].startswith('--')]
ONLY = set(pos[0].split(',')) if pos else None
SAMPLES, PX = int(opts.get('--samples', 48)), int(opts.get('--size', 512))
RAR_COL = {'common': '#b8b3a7', 'uncommon': '#6fd36a', 'rare': '#4aa8ff', 'epic': '#b77bff', 'legendary': '#ffb02e',
           'mythic': '#ff4f7b', 'divine': '#fff1a8', 'celestial': '#5ff3ff', 'secret': '#ff5af0'}
RAR_NAME = {k: k.capitalize() for k in RAR_COL}


def lin(h):
    c = [int(h.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def emit_mat(name, col, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = (*col, 1)
    bs.inputs['Emission Color'].default_value = (*col, 1)
    bs.inputs['Emission Strength'].default_value = strength
    return m


def render(r):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, r['blend']))
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = 'CPU', SAMPLES, True
    sc.render.resolution_x = sc.render.resolution_y = PX
    sc.render.film_transparent = False
    sc.view_settings.view_transform, sc.view_settings.look = 'Standard', 'None'
    w = bpy.data.worlds.new('Studio'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (*lin('#17131f'), 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.3
    W, H, D = r['size']
    R = max(W, D) / 2
    col = lin(RAR_COL[r['rarity']])
    # Sockel: dunkle Scheibe mit leuchtendem Ring in der Seltenheitsfarbe
    pr = max(R * 1.15, 1.4)
    bpy.ops.mesh.primitive_cylinder_add(radius=pr, depth=0.25, location=(0, 0, -0.125), vertices=96)
    ped = bpy.context.object; ped.data.materials.append(emit_mat('Sockel', lin('#2a2434'), 0)); bpy.ops.object.shade_smooth()
    ped.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.35
    bpy.ops.mesh.primitive_torus_add(major_radius=pr, minor_radius=0.06, location=(0, 0, 0.0))
    bpy.context.object.data.materials.append(emit_mat('Ring', col, 6))
    bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -0.25))
    bpy.context.object.data.materials.append(emit_mat('Boden', lin('#15111c'), 0))
    # Licht: Key, Fill, Rim (weiß) und ein farbiges Kantenlicht in der Seltenheitsfarbe
    def light(name, typ, loc, energy, color=(1, 1, 1), size=3):
        L = bpy.data.lights.new(name, typ); L.energy, L.color = energy, color
        if typ == 'AREA': L.size = size
        o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
        d = Vector((0, 0, H * 0.45)) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    k = max(H, R * 1.6)
    light('Key', 'AREA', (4 * k, -5 * k, 6 * k), 1500 * k * k / 4, (1, 0.96, 0.9), 4 * k)
    light('Fill', 'AREA', (-6 * k, -3 * k, 2.5 * k), 520 * k * k / 4, (1, 0.9, 0.85), 4 * k)
    light('Rim', 'AREA', (-2 * k, 6 * k, 5 * k), 700 * k * k / 4, (1, 1, 1), 3 * k)
    light('RimCol', 'AREA', (5 * k, 5 * k, 2 * k), 380 * k * k / 4, tuple(col), 3 * k)
    # Kamera: leicht von oben, 3/4-Ansicht von vorn links
    cam = bpy.data.objects.new('Kamera', bpy.data.cameras.new('Kamera')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.lens = 60
    tgt = Vector((0, 0, H * 0.42))
    dist = max(H * 1.1, pr * 1.9) * 2.2
    az, el = math.radians(-32), math.radians(20)
    cam.location = tgt + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
    cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
    path = os.path.join(OUT, 'Renders', r['folder'], os.path.splitext(os.path.basename(r['fbx']))[0] + '.png')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


def sheet(rows):
    from PIL import Image, ImageDraw, ImageFont
    cols, cw, ch, lab, head = 9, 300, 330, 200, 90
    eggs = []
    for r in rows:
        if r['folder'] not in eggs: eggs.append(r['folder'])
    img = Image.new('RGB', (lab + cols * cw + 20, head + len(eggs) * ch + 20), (19, 16, 26))
    d = ImageDraw.Draw(img)
    def font(sz, bold=False):
        for f in (['DejaVuSans-Bold.ttf', 'DejaVuSans.ttf'] if bold else ['DejaVuSans.ttf']):
            for base in ('/usr/share/fonts/truetype/dejavu/', ''):
                try: return ImageFont.truetype(base + f, sz)
                except OSError: pass
        return ImageFont.load_default()
    d.text((24, 22), 'Coinmaster Adventure – alle %d Pets (Blender, Cycles)' % len(rows), fill=(255, 255, 255), font=font(34, True))
    for ei, egg in enumerate(eggs):
        y0 = head + ei * ch
        d.rounded_rectangle((10, y0 + 6, img.width - 10, y0 + ch - 6), 14, fill=(27, 23, 36))
        d.text((24, y0 + ch // 2 - 14), egg.replace('Egg', ' Egg'), fill=(255, 220, 150), font=font(22, True))
        for i, r in enumerate([r for r in rows if r['folder'] == egg]):
            p = os.path.join(OUT, 'Renders', r['folder'], os.path.splitext(os.path.basename(r['fbx']))[0] + '.png')
            if not os.path.exists(p): continue
            im = Image.open(p).convert('RGB').resize((cw - 20, cw - 20))
            x = lab + i * cw
            img.paste(im, (x + 10, y0 + 12))
            name = r['name'] if len(r['name']) < 26 else r['name'][:24] + '…'
            f = font(15, True); tw = d.textlength(name, font=f)
            d.text((x + (cw - tw) / 2, y0 + cw - 6), name, fill=(255, 255, 255), font=f)
            rc = tuple(int(RAR_COL[r['rarity']][j:j + 2], 16) for j in (1, 3, 5)); f2 = font(13)
            tw = d.textlength(RAR_NAME[r['rarity']], font=f2)
            d.text((x + (cw - tw) / 2, y0 + cw + 14), RAR_NAME[r['rarity']], fill=rc, font=f2)
    out = os.path.join(OUT, 'Renders', 'Alle_Pets.png'); img.save(out); return out


if __name__ == '__main__':
    rows = json.load(open(os.path.join(OUT, 'Export', '_rows.json'), encoding='utf-8'))
    for i, r in enumerate(rows, 1):
        if ONLY and r['id'] not in ONLY: continue
        render(r); print('%d/%d gerendert: %s' % (i, len(rows), r['name']), flush=True)
    if not ONLY: print('Gesamtbild:', sheet(rows))
