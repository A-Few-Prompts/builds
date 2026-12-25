"""Builds every 3D asset for Open Water with Blender (bpy) and exports src/assets.glb.
Run:  python tools/build_assets.py      (pip install bpy)   or
      blender --background --python tools/build_assets.py
All coordinates below are written in the app's frame: +Y up, +Z = bow, +X = port."""
import bpy, bmesh, math, random, os, sys
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(7)
V = lambda x, y, z: Vector((x, -z, y))          # app frame -> Blender frame
MATS = {}

def mat(name, col, rough=.6, metal=0., emit=None, alpha=1.):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    lin = [(c / 255 / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in bytes.fromhex(col)]
    b.inputs['Base Color'].default_value = (*lin, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*lin, 1)
        b.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        m.surface_render_method = 'BLENDED'
    MATS[name] = m

mat('hull', '1d4a52', .28); mat('boot', 'f1ead8', .35); mat('bottom', '7d2f22', .7)
mat('topside', 'efe8d6', .4); mat('deck', 'b98a56', .62); mat('deckline', '4a3522', .8)
mat('varnish', '7a4320', .25); mat('glass', '20343c', .06, .2, None, .55); mat('chrome', 'c9ced0', .22, 1.)
mat('black', '1b1e20', .55); mat('rubber', '26282a', .85); mat('engine', '2b3337', .3, .3)
mat('orange', 'e2561b', .5); mat('white', 'f2f0ea', .5); mat('red', 'b3261c', .45); mat('rope', 'b9a47a', .95)
mat('lampwarm', 'ffd59a', .4, 0, 4.); mat('lampred', 'ff3a22', .4, 0, 3.); mat('lampgreen', '35ff7a', .4, 0, 3.)
mat('crate', 'a77a48', .85); mat('crateframe', '7f5830', .85); mat('barrel', '2166a0', .42, .35); mat('barrelrim', '184c78', .4, .5)
mat('pile', '5b4a39', .95); mat('plank', '8d7a62', .92); mat('stone', '8a857b', .95); mat('rock', '6d675e', .95)
mat('trunk', '806a50', .95); mat('frond', '4d7a33', .75); mat('frond2', '6a9140', .75); mat('thatch', 'a48a55', .95)
mat('yellow', 'e8b414', .45); mat('log', '6b5139', .95); mat('logend', 'c39a66', .9); mat('bush', '47692f', .85)

class Mesh:
    """Accumulates faces with materials; .done() makes the object."""
    def __init__(s, name): s.name = name; s.v = []; s.f = []; s.m = []; s.sm = []; s.mats = []
    def mi(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def add(s, vs, fs, m, smooth=True):
        o = len(s.v); s.v += vs
        for i, f in enumerate(fs):
            s.f.append([o + k for k in f]); s.m.append(s.mi(m[i] if isinstance(m, list) else m)); s.sm.append(smooth)
    def box(s, c, d, m, bev=.015, rot=None, taper=None):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            x, y, z = v.co.x * d[0], v.co.y * d[1], v.co.z * d[2]
            if taper and y > 0: x *= taper[0]; z = z * taper[1] + taper[2]
            v.co = Vector((x, y, z))
        if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(d) * .45), segments=2, affect='EDGES', profile=.6)
        R = rot or Matrix.Identity(3); C = Vector(c)
        vs = [(C + R @ v.co) for v in bm.verts]; bm.verts.index_update()
        fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
        s.add([V(*p) for p in vs], fs, m, bev > 0)
    def lathe(s, prof, m, seg=24, c=(0, 0, 0), axis='y', mats=None, sm=True):
        vs, fs, ms = [], [], []
        for r, h in prof:
            for i in range(seg):
                a = 2 * math.pi * i / seg; p = (r * math.cos(a), h, r * math.sin(a))
                if axis == 'z': p = (p[0], -p[2], p[1])
                if axis == 'x': p = (p[1], p[0], p[2]) 
                vs.append(V(p[0] + c[0], p[1] + c[1], p[2] + c[2]))
        for j in range(len(prof) - 1):
            for i in range(seg):
                a, b = j * seg + i, j * seg + (i + 1) % seg
                fs.append([a, a + seg, b + seg, b] if axis != 'x' else [a, b, b + seg, a + seg]); ms.append(mats[j] if mats else m)
        s.add(vs, fs, ms, sm)
    def tube(s, pts, r, m, seg=8, closed=False, rf=None):
        P = [Vector(p) for p in pts]; n = len(P); vs, fs = [], []
        up = Vector((0, 1, 0)); prev = None
        for i, p in enumerate(P):
            t = ((P[(i + 1) % n] - P[i - 1]) if closed else (P[min(i + 1, n - 1)] - P[max(i - 1, 0)])).normalized()
            a = prev - t * prev.dot(t) if prev else (up if abs(t.y) < .9 else Vector((1, 0, 0))).cross(t)
            a.normalize(); prev = a; b = t.cross(a); rr = r * (rf(i / max(n - 1, 1)) if rf else 1)
            for k in range(seg):
                q = 2 * math.pi * k / seg; vs.append(V(*(p + a * math.cos(q) * rr + b * math.sin(q) * rr)))
        for i in range(n if closed else n - 1):
            for k in range(seg):
                a, b = i * seg + k, i * seg + (k + 1) % seg; c, d = ((i + 1) % n) * seg + k, ((i + 1) % n) * seg + (k + 1) % seg
                fs.append([a, b, d, c])
        if not closed: fs += [list(range(seg))[::-1], [(n - 1) * seg + k for k in range(seg)]]
        s.add(vs, fs, m)
    def done(s, ao=.0, loc=(0, 0, 0), aorays=40, floor=False):
        me = bpy.data.meshes.new(s.name); me.from_pydata(s.v, [], s.f)
        for m in s.mats: me.materials.append(MATS[m])
        for p, m, sm in zip(me.polygons, s.m, s.sm): p.material_index = m; p.use_smooth = sm
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces) if not getattr(s, 'keep', False) else None
        bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(s.name, me); bpy.context.collection.objects.link(o)
        try: me.set_sharp_from_angle(angle=math.radians(38))
        except Exception as e: print('sharp', e)
        if ao: bake_ao(o, ao, aorays)
        o.location = V(*loc); return o

def bake_ao(o, dist, rays):
    """Ray-traced ambient occlusion stored as vertex colour."""
    me = o.data; bvh = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices[:] for p in me.polygons])
    col = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER'); me.color_attributes.active_color = col
    dirs = []
    for i in range(rays):
        z = 1 - (i + .5) / rays; a = i * 2.39996; r = math.sqrt(1 - z * z); dirs.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    cache = {}
    for p in me.polygons:
        q = p.normal.to_track_quat('Z', 'Y')
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index; k = (vi, tuple(round(c, 1) for c in p.normal))
            if k not in cache:
                org = me.vertices[vi].co.lerp(p.center, .06) + p.normal * .006; occ = w = 0
                for d in dirs:
                    h = bvh.ray_cast(org, q @ d, dist); w += d.z
                    if h[0] is not None: occ += d.z * (1 - h[3] / dist) ** .7
                cache[k] = max(.22, 1 - occ / w) ** 1.15
            c = cache[k]; col.data[li].color = (c, c, c, 1)

# ------------------------------------------------------------------ boat
# These hull functions are mirrored in src/hull.js so physics and the water mask use the same shape.
L = 3.8
def beam(t): return 1.32 * (.88 + .12 * t / .45 if t < .45 else max(0., 1 - ((t - .45) / .55) ** 2.3) ** .8)
def keel(t): return -.55 if t < .55 else -.55 + 1.25 * ((t - .55) / .45) ** 2.6
def gun(t): return .62 + .5 * t ** 2.4
def section(t):
    b, k, g = beam(t), keel(t), gun(t); ch = k + (.34 + .22 * t) * min(1, b / .6); cb = b * (.84 - .22 * t)
    ch = min(ch, g - .12)
    return b, k, g, ch, cb

def width(t, y):
    b, k, g, ch, cb = section(t); q = max(0., min(1., (y - ch) / (g - ch)))
    return cb + (b - cb) * q ** .75

def build_boat():
    m = Mesh('Boat'); N = 44
    ts = [i / N for i in range(N + 1)]; ts[-1] = .996
    rows = []; lev = []
    for t in ts:
        b, k, g, ch, cb = section(t); r = []
        for j in range(5): q = j / 4; r.append((cb * q, k + (ch - k) * q ** 1.15))
        for j in range(1, 8): q = j / 7; r.append((cb + (b - cb) * q ** .75, ch + (g - ch) * q))
        rows.append(r)
    nr = len(rows[0])
    for sgn in (1, -1):
        vs = [V(sgn * x, y, -L + 2 * L * t) for t, r in zip(ts, rows) for x, y in r]; fs, ms = [], []
        for i in range(N):
            for j in range(nr - 1):
                a = i * nr + j; f = [a, a + 1, a + nr + 1, a + nr]; fs.append(f if sgn > 0 else f[::-1])
                y = sum(rows[i + (q > 1)][j + (q in (1, 2))][1] for q in range(4)) / 4
                ms.append('bottom' if j < 4 else 'boot' if j == 4 else 'hull' if j < 9 else 'topside')
        m.add(vs, fs, ms)
    # transom
    r = rows[0]; pts = [(x, y) for x, y in r] ; ring = [V(x, y, -L) for x, y in pts] + [V(-x, y, -L) for x, y in pts[::-1][:-1]]
    m.add(ring, [list(range(len(ring)))], 'hull', False)
    # inner bulwark, cockpit sole, foredeck
    SOLE = .16; ins = .09
    aft = [t for t in ts if t <= .70]
    for sgn in (1, -1):
        vs = []; 
        for t in aft:
            b, k, g, *_ = section(t); z = -L + 2 * L * t + (.1 if t == 0 else 0)
            vs += [V(sgn * (b + .035), g + .01, z), V(sgn * (b + .035), g + .06, z), V(sgn * (b - ins), g + .06, z), V(sgn * (b - ins), g, z), V(sgn * (width(t, SOLE) - .05), SOLE - .03, z)]
        fs = []; ms = []
        for i in range(len(aft) - 1):
            for j in range(4): a = i * 5 + j; fs.append([a, a + 1, a + 6, a + 5]); ms.append(['varnish', 'varnish', 'varnish', 'topside'][j])
        m.add(vs, fs, ms)
    m.box((0, .40, -L + .06), (2.02, .5, .1), 'topside', .02); m.box((0, .665, -L + .05), (2.36, .05, .2), 'varnish', .02)
    # planked sole
    x = -1.08
    while x < 1.08:
        zs = [t for t in aft if width(t, SOLE - .06) - .03 > abs(x + .07) + .064]
        if zs: z0, z1 = -L + .1, -L + 2 * L * max(zs); m.box((x + .07, SOLE - .02, (z0 + z1) / 2), (.128, .04, z1 - z0), 'deck', .006)
        x += .14
    vs = [V(sg * (width(t, SOLE - .05) - .03), SOLE - .05, -L + 2 * L * t) for t in aft for sg in (1, -1)]
    m.add(vs, [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(len(aft) - 1)], 'deckline', False)
    # foredeck (cambered) with toe rail
    fd = [t for t in ts if t >= .68]; vs, fs, ms = [], [], []; K = 13
    for t in fd:
        b, k, g, *_ = section(t)
        for j in range(K): q = -1 + 2 * j / (K - 1); vs.append(V(q * (b + .02), g + .03 + .07 * (1 - q * q) * min(1, b), -L + 2 * L * t))
    for i in range(len(fd) - 1):
        for j in range(K - 1): a = i * K + j; fs.append([a, a + 1, a + K + 1, a + K]); ms.append('varnish' if j in (0, K - 2) else 'deck' if j % 2 else 'deck')
    m.add(vs, fs, ms)
    b, k, g, *_ = section(.68); ws = width(.685, SOLE); m.box((0, (SOLE + g) / 2, -L + 2 * L * .685), (2 * ws - .1, g - SOLE + .04, .05), 'topside', .01, None, ((b - .08) / (ws - .05), 1, 0))
    for sgn in (1, -1):
        m.tube([(sgn * (beam(t) + .03), gun(t) + .02, -L + 2 * L * t) for t in ts[:-1]], .045, 'varnish', 8)       # rub rail
        m.tube([(sgn * (beam(t) + .012), gun(t) - .2 - .02 * t, -L + 2 * L * t) for t in ts[:-2]], .018, 'boot', 6)
    m.tube([(0, keel(t) - .01 if t < .99 else gun(1) * .9, -L + 2 * L * t) for t in ts], .04, 'bottom', 6)
    m.tube([(0, y, -L + 2 * L * .99) for y in (.62, .9, 1.17)], .05, 'varnish', 8)
    m.box((0, -.62, -1.2), (.07, .22, 3.6), 'bottom', .02)                                                  # skeg
    # wheelhouse, z .15 .. 1.5
    z0, z1 = -.05, 1.42; w = .92; y0, yw, yr = SOLE, 1.18, 1.98
    for sgn in (1, -1):
        m.box((sgn * w, (y0 + yw) / 2, (z0 + z1) / 2), (.06, yw - y0, z1 - z0), 'topside', .012)
        for z, r in ((z0 + .04, 0), ((z0 + z1) / 2, 0), (z1 - .1, -.16)):
            m.tube([(sgn * w, yw - .02, z), (sgn * w * .96, yr, z + r)], .034, 'varnish', 8)
        m.box((sgn * w * .985, (yw + yr) / 2, (z0 + z1) / 2 - .06), (.012, yr - yw - .04, z1 - z0 - .2), 'glass', 0)
        m.box((sgn * w, yw, (z0 + z1) / 2), (.09, .045, z1 - z0 + .04), 'varnish', .012)
    m.box((0, (y0 + yw) / 2 + .1, z1), (2 * w, yw - y0 - .1, .06), 'topside', .012)
    m.box((0, yw, z1), (2 * w + .08, .045, .09), 'varnish', .012)
    tilt = Matrix.Rotation(-.2, 3, 'X')
    for sgn in (.5, -.5): m.box((sgn * w * .98, (yw + yr) / 2, z1 - .08), (w * .92, yr - yw, .012), 'glass', 0, tilt)
    m.tube([(0, yw, z1), (0, yr, z1 - .16)], .028, 'varnish', 8)
    m.box((0, yr + .04, (z0 + z1) / 2 - .08), (2 * w + .26, .07, z1 - z0 + .3), 'topside', .03)
    m.box((0, yr + .005, (z0 + z1) / 2 - .08), (2 * w + .3, .035, z1 - z0 + .34), 'varnish', .015)
    m.box((0, .95, 1.2), (1.6, .1, .42), 'varnish', .02); m.box((.45, 1.06, 1.24), (.36, .16, .1), 'black', .02)   # dash, plotter
    m.box((-.3, 1.03, 1.18), (.1, .1, .1), 'chrome', .02); m.tube([(-.3, 1.06, 1.18), (-.3, 1.2, 1.12)], .012, 'chrome', 6)
    m.box((.45, .42, .42), (.5, .5, .42), 'varnish', .03); m.box((.45, .72, .42), (.52, .1, .44), 'orange', .04); m.box((.45, .98, .2), (.52, .46, .09), 'orange', .04)
    # aft bench + cushions
    m.box((0, .33, -3.25), (1.8, .34, .5), 'topside', .02); m.box((0, .54, -3.25), (1.86, .09, .5), 'orange', .04)
    m.box((-.72, .36, -1.1), (.5, .4, .72), 'varnish', .02); m.box((-.72, .57, -1.1), (.54, .04, .76), 'topside', .015)
    m.lathe([(.0, .0), (.2, .0), (.21, .1), (.2, .14), (.1, .15), (0, .15)], 'rope', 20, (.7, SOLE, -2.2))
    for k in range(5): m.tube([(.7 + (.21 - .025 * k) * math.cos(a / 14 * 6.283), SOLE + .03 + .03 * k, -2.2 + (.21 - .025 * k) * math.sin(a / 14 * 6.283)) for a in range(14)], .02, 'rope', 6, True)
    # roof gear: mast, radar, nav lights, life ring
    m.tube([(0, yr + .05, .15), (0, 2.95, .05)], .03, 'white', 10, rf=lambda q: 1 - .35 * q); m.tube([(-.32, 2.6, .08), (.32, 2.6, .08)], .014, 'white', 6)
    m.lathe([(0, 0), (.21, 0), (.24, .05), (.2, .13), (0, .16)], 'white', 24, (0, 2.2, .52)); m.box((0, 2.14, .52), (.1, .14, .1), 'white', .02)
    m.lathe([(0, 0), (.045, 0), (.045, .08), (0, .1)], 'lampwarm', 12, (0, 2.95, .05))
    m.box((w + .08, yr - .02, 1.25), (.08, .1, .14), 'lampred', .02); m.box((-w - .08, yr - .02, 1.25), (.08, .1, .14), 'lampgreen', .02)
    m.tube([(.7, yr, -.12), (.72, 3.3, -.35)], .008, 'black', 5)
    ring = [(-w - .07 + 0, .78 + .25 * math.sin(a / 24 * 6.283), .6 + .25 * math.cos(a / 24 * 6.283)) for a in range(24)]; m.tube(ring, .055, 'orange', 10, True)
    # bow rail, cleats, fenders, anchor
    for sgn in (1, -1):
        tt = [.69 + .29 * i / 12 for i in range(13)]
        rail = [(sgn * (beam(t) - .06), gun(t) + .06 + .42 * min(1, (i + 1) / 3), -L + 2 * L * t) for i, t in enumerate(tt)]
        m.tube(rail, .016, 'chrome', 7)
        for i in (2, 5, 8, 11): m.tube([(rail[i][0], gun(tt[i]) + .03, rail[i][2]), rail[i]], .012, 'chrome', 6)
        for z in (-3.45, -.6): 
            t = (z + L) / 2 / L; m.box((sgn * (beam(t) - .03), gun(t) + .1, z), (.05, .035, .2), 'chrome', .012); m.box((sgn * (beam(t) - .03), gun(t) + .075, z), (.03, .05, .06), 'chrome', .01)
        for z in (-2.5, -.9, .7):
            t = (z + L) / 2 / L; xx = sgn * (beam(t) + .12); y = gun(t)
            m.lathe([(0, -.55), (.05, -.54), (.085, -.48), (.09, -.3), (.085, -.12), (.05, -.06), (.02, -.03), (0, -.03)], 'white', 14, (xx, y, z)); m.tube([(xx, y - .04, z), (xx - sgn * .1, y + .08, z)], .009, 'rope', 5)
    m.tube([(rail[-1][0] * -1, rail[-1][1], rail[-1][2]), (0, rail[-1][1] + .01, rail[-1][2] + .07), rail[-1]], .016, 'chrome', 7)
    m.box((0, 1.2, 3.35), (.14, .07, .5), 'chrome', .02); m.tube([(0, 1.17, 3.5), (0, 1.12, 3.75), (0, .95, 3.85)], .025, 'chrome', 8)
    m.box((0, 1.12, 2.2), (.55, .06, .55), 'topside', .025); m.box((0, 1.155, 2.2), (.44, .02, .44), 'glass', .005)
    # rudder/propeller tube + shaft
    m.tube([(0, -.5, -2.5), (0, -.52, -3.55)], .03, 'chrome', 8)
    m.done(.9)
    # separately animated parts, origin at the pivot
    w = Mesh('Wheel'); w.tube([(.2 * math.cos(a / 28 * 6.283), .2 * math.sin(a / 28 * 6.283), 0) for a in range(28)], .018, 'varnish', 8, True)
    for a in range(6): w.tube([(0, 0, 0), (.24 * math.cos(a * 1.0472), .24 * math.sin(a * 1.0472), 0)], .011, 'varnish', 6)
    w.lathe([(0, -.03), (.04, -.03), (.04, .03), (0, .03)], 'chrome', 12, axis='z'); w.done()
    p = Mesh('Propeller'); p.lathe([(0, -.1), (.03, -.09), (.05, 0), (.045, .08), (0, .08)], 'chrome', 14, axis='z')
    for q in range(3):
        a = q * 2.0944; vs = []
        for i in range(7):
            r = .03 + .17 * i / 6; wd = .09 * math.sin(math.pi * (.18 + .78 * i / 6)); tw = .95 - .6 * i / 6
            for sg in (-1, 1): x, y = r, sg * wd * math.cos(tw); vs.append(V(x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), sg * wd * math.sin(tw)))
        p.add(vs, [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(6)] + [[2 * i + 2, 2 * i + 3, 2 * i + 1, 2 * i] for i in range(6)], 'chrome')
    p.keep = True; p.done()
    r = Mesh('Rudder'); r.box((0, 0, -.16), (.045, .62, .36), 'bottom', .018); r.tube([(0, .2, 0), (0, .5, 0)], .025, 'chrome', 8); r.done()

# ------------------------------------------------------------------ props
def build_props():
    m = Mesh('Crate'); s = .9
    for ax in range(3):
        for sg in (1, -1):
            for k in range(5):
                q = (-.4 + .2 * k) * s; c = [0, 0, 0]; d = [0, 0, 0]; u, w = [(1, 2), (2, 0), (0, 1)][ax]
                c[ax] = sg * s * .47; c[u] = q; d[ax] = .03; d[u] = .185 * s; d[w] = .96 * s; m.box(c, d, 'crate', .006)
            for e in (1, -1):
                u, w = [(1, 2), (2, 0), (0, 1)][ax]; c = [0, 0, 0]; d = [0, 0, 0]; c[ax] = sg * s * .5; c[w] = e * s * .44; d[ax] = .04; d[u] = s * 1.0; d[w] = .1; m.box(c, d, 'crateframe', .008)
    m.done(.25)
    m = Mesh('Barrel'); R, H = .3, .45; pr = [(0, -H + .02), (R - .02, -H + .02), (R, -H), (R + .012, -H + .015), (R, -H + .04)]
    for y in (-.15, .15): pr += [(R, y - .03), (R + .016, y), (R, y + .03)]
    pr += [(R, H - .04), (R + .012, H - .015), (R, H), (R - .02, H - .02), (0, H - .02)]
    m.lathe(pr, 'barrel', 28); m.lathe([(0, H - .02), (.04, H - .02), (.04, H + .005), (0, H + .005)], 'barrelrim', 10, (.17, 0, 0)); m.done(.2)
    m = Mesh('Ring'); n = 40; R = .34
    for q in range(8): m.tube([(R * math.cos((q + k / 6) * .7854), 0, R * math.sin((q + k / 6) * .7854)) for k in range(7)], .1, 'orange' if q % 2 else 'white', 14)
    for q in range(4):
        a = q * 1.5708 + .39; m.tube([((R + .1 + .07 * math.sin(math.pi * k / 8)) * math.cos(a + 1.5708 * k / 8), .0, (R + .1 + .07 * math.sin(math.pi * k / 8)) * math.sin(a + 1.5708 * k / 8)) for k in range(9)], .014, 'rope', 6)
    m.done(.2)
    m = Mesh('Log'); pts = [(.03 * math.sin(k * 1.3), .03 * math.cos(k * 1.7), -1.3 + 2.6 * k / 12) for k in range(13)]
    m.tube(pts, .19, 'log', 14, rf=lambda q: 1 + .07 * math.sin(q * 21) - .15 * q); m.tube([(0, .1, .3), (.12, .36, .42)], .05, 'log', 8)
    m.lathe([(0, 0), (.165, 0)], 'logend', 14, (.0, .03, -1.305), 'z', sm=False); m.lathe([(0, 0), (.14, 0)], 'logend', 14, (-.02, .0, 1.305), 'z', sm=False); m.done(.25)
    # navigation buoy: float, lattice tower, lamp. Origin at design waterline.
    m = Mesh('Buoy'); m.lathe([(0, -.75), (.35, -.72), (.8, -.35), (.98, -.05), (1., .22), (.9, .36), (.3, .42), (0, .42)], 'red', 32, mats=['black', 'black', 'red', 'red', 'red', 'red', 'red'])
    m.tube([(1.0 * math.cos(a / 32 * 6.283), .1, 1.0 * math.sin(a / 32 * 6.283)) for a in range(32)], .06, 'rubber', 8, True)
    m.tube([(0, -.7, 0), (0, -1.5, 0)], .07, 'black', 8); m.lathe([(0, -1.75), (.2, -1.7), (.2, -1.5), (0, -1.45)], 'black', 16)
    for q in range(4):
        a = q * 1.5708 + .785; c, s_ = math.cos(a), math.sin(a); m.tube([(.62 * c, .38, .62 * s_), (.2 * c, 2.1, .2 * s_)], .032, 'red', 8)
        for h in (.8, 1.35, 1.85):
            r0 = .62 - (h - .38) * .244; a2 = a + 1.5708; m.tube([(r0 * c, h, r0 * s_), (r0 * math.cos(a2), h, r0 * math.sin(a2))], .018, 'red', 6)
    m.box((0, 1.6, 0), (.5, .5, .5), 'red', .02, Matrix.Rotation(.785, 3, 'Y')); m.lathe([(0, 2.1), (.28, 2.1), (.28, 2.15), (.1, 2.18), (.1, 2.2), (0, 2.2)], 'black', 20)
    m.lathe([(0, 2.2), (.1, 2.2), (.1, 2.42), (0, 2.5)], 'lampred', 16); m.done(.6)
    m = Mesh('Ball'); seg = 24
    for q in range(6): 
        vs = [V(.32 * math.sin(math.pi * j / 14) * math.cos(6.283 * (q + i / 4) / 6), .32 * math.cos(math.pi * j / 14), .32 * math.sin(math.pi * j / 14) * math.sin(6.283 * (q + i / 4) / 6)) for j in range(15) for i in range(5)]
        m.add(vs, [[j * 5 + i, j * 5 + i + 1, j * 5 + i + 6, j * 5 + i + 5] for j in range(14) for i in range(4)], ['yellow', 'white', 'red', 'white', 'barrel', 'white'][q])
    m.done()

def build_island():
    # lighthouse 13 m
    m = Mesh('Lighthouse'); pr, ms = [], []
    m.lathe([(0, -1.2), (3.2, -1.2), (3.1, .3), (2.9, .45), (0, .45)], 'stone', 32)
    bands = 6
    for i in range(bands * 3 + 1): q = i / (bands * 3); pr.append((1.9 - .75 * q ** .85, .45 + 9 * q)); ms.append('red' if (i // 3) % 2 else 'white')
    m.lathe(pr, 'white', 40, mats=ms); m.lathe([(1.15, 9.4), (1.75, 9.65), (1.8, 9.85), (0, 9.85)], 'white', 40)
    for a in range(16): c, s = math.cos(a * .3927), math.sin(a * .3927); m.tube([(1.68 * c, 9.8, 1.68 * s), (1.68 * c, 10.7, 1.68 * s)], .022, 'black', 5)
    for h in (10.25, 10.7): m.tube([(1.68 * math.cos(a / 40 * 6.283), h, 1.68 * math.sin(a / 40 * 6.283)) for a in range(40)], .026, 'black', 6, True)
    m.lathe([(0, 9.85), (.95, 9.85), (.95, 10.3), (.9, 10.3)], 'white', 32); m.lathe([(.88, 10.3), (.88, 11.6)], 'glass', 24)
    for a in range(8): c, s = math.cos(a * .7854), math.sin(a * .7854); m.tube([(.9 * c, 10.3, .9 * s), (.9 * c, 11.6, .9 * s)], .03, 'black', 5)
    m.lathe([(1.1, 11.55), (1.12, 11.65), (.6, 12.25), (.12, 12.5), (.1, 12.8), (0, 12.9)], 'red', 32); m.lathe([(0, 10.5), (.28, 10.55), (.34, 10.95), (.28, 11.35), (0, 11.4)], 'lampwarm', 20)
    m.box((0, 1.45, 1.85), (.95, 2., .25), 'varnish', .04); m.box((0, 2.55, 1.85), (1.2, .16, .45), 'white', .03); m.box((0, .5, 2.5), (1.6, .2, 1.1), 'stone', .04)
    for h, a in ((4.2, .3), (6.4, -.4), (8.2, .5)): r = 1.9 - .75 * ((h - .45) / 9) ** .85; m.box((r * math.sin(a), h, r * math.cos(a)), (.42, .7, .16), 'black', .03, Matrix.Rotation(a, 3, 'Y'))
    m.done(1.4)
    # jetty: along +Z, deck at y = 0 of the node, 26 m long
    m = Mesh('Jetty')
    for i in range(104): m.box((random.uniform(-.03, .03), random.uniform(-.008, .008), .125 + i * .25), (2.3, .06, .232), 'plank', .008, Matrix.Rotation(random.uniform(-.008, .008), 3, 'Y'))
    for x in (-.85, .85): m.box((x, -.13, 13), (.16, .2, 26), 'pile', .015)
    for i in range(9):
        z = .8 + i * 3.05
        for x in (-1.02, 1.02): h = .95 if i % 2 == 0 else .35; m.lathe([(.13, -9), (.13, h), (.1, h + .05), (0, h + .06)], 'pile', 12, (x, 0, z))
        m.box((0, -.3, z), (2.4, .18, .2), 'pile', .015)
    for x in (-1.02, 1.02):
        P = []
        for i in range(5):
            z = .8 + i * 6.1
            if i: P += [(x, .8 - .28 * math.sin(math.pi * k / 6), z - 6.1 + 6.1 * k / 6) for k in range(1, 6)]
            P.append((x, .8, z))
        m.tube(P, .025, 'rope', 6)
    m.done(.5, aorays=20)
    for n in range(3):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); m = Mesh('Rock%d' % n); o = Vector((n * 11.3, 4.1, n * 3.7))
        for v in bm.verts:
            d = v.co.normalized(); cell = noise.voronoi(d * 1.5 + o)[0]; h = .72 + .5 * (cell[1] - cell[0]) + .16 * noise.fractal(d * 2.6 + o, 1, 2, 5) ; v.co = Vector((d.x * h * 1.15, d.y * h, d.z * h * .8))
        bm.verts.index_update(); m.add([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], 'rock'); bm.free(); m.done(.7, aorays=24)
    for n in range(2):
        m = Mesh('Palm%d' % n); H = 6.4 + n * 1.5; lean = 1.5 - n * .5
        tr = [(lean * (k / 16) ** 1.8, H * k / 16, .25 * math.sin(k / 16 * 3)) for k in range(17)]
        m.tube(tr, .19, 'trunk', 10, rf=lambda q: 1.35 - .75 * q ** .5 + .05 * math.sin(q * 90)); top = Vector(tr[-1])
        for f in range(15):
            a = f * 2.39996; up = .95 - f * .1; ln = 2.7 + random.uniform(-.3, .3); vs, fs = [], []; S = 12; spine = []
            for k in range(S + 1):
                q = k / S; r = ln * q * (1 - .12 * q); y = up * ln * q * .75 - 1.55 * q * q * ln * .62; spine.append(top + Vector((math.cos(a) * r, y + .05, math.sin(a) * r)))
            side = Vector((-math.sin(a), 0, math.cos(a)))
            for k in range(1, S + 1):
                q = k / S; wd = .62 * math.sin(math.pi * min(1, .12 + .84 * q)) ** .7; fw = (spine[k] - spine[k - 1])
                for sg in (1, -1):
                    b0 = spine[k - 1]; b1 = spine[k - 1] + fw * .72; tip = spine[k - 1] + fw * 1.7 + side * sg * wd + Vector((0, -.3 * wd - .1 * q, 0)); i0 = len(vs); vs += [V(*b0), V(*b1), V(*tip)]; fs.append([i0, i0 + 1, i0 + 2])
            m.add(vs, fs, 'frond' if f % 3 else 'frond2', False); m.tube(spine, .025, 'frond2', 4, rf=lambda q: 1 - .8 * q)
        for f in range(4): a = f * 1.6; c = top + Vector((math.cos(a) * .2, -.12, math.sin(a) * .2)); m.lathe([(0, -.14), (.1, -.1), (.13, 0), (.1, .1), (0, .14)], 'trunk', 10, tuple(c))
        m.keep = True; m.done(1.2, aorays=20)
    m = Mesh('Bush'); 
    for k in range(9):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); a = k * 2.4; r = .55 * math.sqrt(k / 9); c = Vector((math.cos(a) * r, .28 + .2 * random.random(), math.sin(a) * r)); s = random.uniform(.28, .45)
        for v in bm.verts: v.co = v.co * s * (1 + .35 * noise.noise(v.co * 3.1 + Vector((k, 0, 0))))
        bm.verts.index_update(); m.add([V(*(c + v.co)) for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], 'bush' if k % 3 else 'frond2', False); bm.free()
    m.done(.5, aorays=20)
    # beach hut
    m = Mesh('Hut')
    for x in (-1.6, 1.6):
        for z in (-1.4, 1.4): m.lathe([(.09, -1), (.09, 2.5), (0, 2.5)], 'pile', 10, (x, 0, z))
    for i in range(14): m.box((-1.75 + i * .27, .5, 0), (.25, .05, 3.3), 'plank', .008)
    for i in range(9): m.box((-1.62, .75 + i * .2, 0), (.05, .18, 2.8), 'plank', .008); m.box((0, .75 + i * .2, -1.42), (3.2, .18, .05), 'plank', .008)
    for sg in (1, -1): m.box((sg * 1.12, 2.92, 0), (2.7, .16, 4.1), 'thatch', .06, Matrix.Rotation(-sg * .52, 3, 'Z'))
    m.done(.8)

build_boat(); build_props(); build_island()
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True, export_normals=True, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(OUT.replace('src/assets.glb', 'tools/assets.blend')))
print('OK', os.path.getsize(OUT), {o.name: len(o.data.polygons) for o in bpy.data.objects})
