"""Sculpted wild nature & animal model library matching Village.blend ("Sun orchard") style.
Warm rounded silhouettes, chunky beveled timber/stone blocks, mauve-slate cliff harmony,
four-tier sunlit foliage puffs, glossy eyes with milk catchlights, rosy cheeks and baked AO.

Local Z points toward the viewer (animals face +Z), Y is up, feet/bases at Y=0.

Usage with Blender 4.x (generates Wilds.blend + dist/wilds.bin.gz):
    blender -b -t 4 --python-exit-code 1 -P tools/wilds.py

Standalone fallback when Blender is unavailable (generates identical
dist/wilds.bin.gz with beveled boxes, smooth UV spheres, beveled cones,
weighted normals and hemisphere ambient occlusion):
    python3 tools/wilds.py --standalone
"""
import sys, os, json, math, struct, gzip, random
from math import sin, cos, pi, sqrt, atan2, hypot

USE_BLENDER = '--standalone' not in sys.argv
try:
    if USE_BLENDER:
        import bpy
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from meshlib import (
            v, f, models, buf, B, S, C, line, spin, shift, prism, finish,
            R, pick, tau, wood, timber, cedar, honey, wheat, cream, milk, dark,
            gold, teal, blue, light, red, pink, leaf, pine
        )
    else:
        raise ImportError('standalone requested')
except ImportError:
    USE_BLENDER = False
    random.seed(52)
    R = random.uniform
    pick = random.choice
    tau = 2 * pi

    # --- Compact pure-Python implementation matching tools/meshlib.py ---
    class Vec:
        __slots__ = ('x', 'y', 'z')
        def __init__(self, x=0.0, y=0.0, z=0.0):
            self.x = float(x); self.y = float(y); self.z = float(z)
        def __add__(self, o): return Vec(self.x + o.x, self.y + o.y, self.z + o.z)
        def __sub__(self, o): return Vec(self.x - o.x, self.y - o.y, self.z - o.z)
        def __mul__(self, s): return Vec(self.x * s, self.y * s, self.z * s)
        def dot(self, o): return self.x * o.x + self.y * o.y + self.z * o.z
        def cross(self, o):
            return Vec(self.y * o.z - self.z * o.y,
                       self.z * o.x - self.x * o.z,
                       self.x * o.y - self.y * o.x)
        def length(self): return sqrt(self.x * self.x + self.y * self.y + self.z * self.z)
        def normalized(self):
            l = self.length() or 1.0
            return Vec(self.x / l, self.y / l, self.z / l)

    def _rot_mat_euler(rx, ry, rz):
        # Match meshlib: Ry @ Rx @ Rz
        cx, sx = cos(rx), sin(rx)
        cy, sy = cos(ry), sin(ry)
        cz, sz = cos(rz), sin(rz)
        def mul(a, b):
            return [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
        Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]]
        Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]
        Rz = [[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]
        return mul(Ry, mul(Rx, Rz))

    def _rot_mat_from_to(a, b):
        a = a.normalized(); b = b.normalized()
        c = a.dot(b)
        if c > 0.9999: return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
        if c < -0.9999: return [[1, 0, 0], [0, -1, 0], [0, 0, -1]]
        ax = a.cross(b).normalized()
        s = sqrt(max(0.0, 1.0 - c * c))
        t = 1.0 - c
        x, y, z = ax.x, ax.y, ax.z
        return [
            [t*x*x + c, t*x*y - s*z, t*x*z + s*y],
            [t*x*y + s*z, t*y*y + c, t*y*z - s*x],
            [t*x*z - s*y, t*y*z + s*x, t*z*z + c],
        ]

    def _apply(m, p):
        return Vec(
            m[0][0]*p.x + m[0][1]*p.y + m[0][2]*p.z,
            m[1][0]*p.x + m[1][1]*p.y + m[1][2]*p.z,
            m[2][0]*p.x + m[2][1]*p.y + m[2][2]*p.z,
        )

    def _col(s):
        return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))

    v = []; f = []; models = []; buf = bytearray(); _ao_spheres = []

    def _push_tri(p0, p1, p2, n0, n1, n2, rgb):
        fn = (p1 - p0).cross(p2 - p0)
        if fn.dot(n0 + n1 + n2) < 0:
            p1, p2 = p2, p1
            n1, n2 = n2, n1
        k = len(v)
        v.append((p0, n0.normalized(), rgb))
        v.append((p1, n1.normalized(), rgb))
        v.append((p2, n2.normalized(), rgb))
        f.append((k, k + 1, k + 2))

    def _emit_mesh_grid(grid, rgb, closed_u=False):
        # grid[j][i] = (pos, norm); shares vertices cleanly like Blender bmesh
        rows = len(grid)
        cols = len(grid[0])
        ids = [[0] * cols for _ in range(rows)]
        for j in range(rows):
            for i in range(cols):
                if closed_u and i == cols - 1:
                    ids[j][i] = ids[j][0]
                else:
                    p, no = grid[j][i]
                    ids[j][i] = len(v)
                    v.append((p, no.normalized(), rgb))
        for j in range(rows - 1):
            for i in range(cols - 1):
                a, b1, c1, d1 = ids[j][i], ids[j][i+1], ids[j+1][i+1], ids[j+1][i]
                for i0, i1, i2 in ((a, b1, c1), (a, c1, d1)):
                    p0, p1, p2 = v[i0][0], v[i1][0], v[i2][0]
                    if (p1 - p0).cross(p2 - p0).length() < 1e-8:
                        continue
                    fn = (p1 - p0).cross(p2 - p0)
                    ns = v[i0][1] + v[i1][1] + v[i2][1]
                    f.append((i0, i2, i1) if fn.dot(ns) < 0 else (i0, i1, i2))

    def _prim_box(x, y, z, dx, dy, dz, c, b=0.035, n=1, rot=None):
        rgb = _col(c)
        pos = Vec(x, y, z)
        rm = _rot_mat_euler(*rot) if isinstance(rot, tuple) else rot
        def tr(p): return pos + (_apply(rm, p) if rm else p)
        def trn(nv): return (_apply(rm, nv) if rm else nv).normalized()
        hx, hy, hz = dx * 0.5, dy * 0.5, dz * 0.5
        bv = min(b, hx * 0.55, hy * 0.55, hz * 0.55) if b > 0 else 0.0
        if bv <= 0.002:
            corners = [
                Vec(-hx, -hy, -hz), Vec(hx, -hy, -hz), Vec(hx, hy, -hz), Vec(-hx, hy, -hz),
                Vec(-hx, -hy, hz), Vec(hx, -hy, hz), Vec(hx, hy, hz), Vec(-hx, hy, hz),
            ]
            faces = [
                (0, 3, 2, 1, Vec(0, 0, -1)), (4, 5, 6, 7, Vec(0, 0, 1)),
                (0, 1, 5, 4, Vec(0, -1, 0)), (2, 3, 7, 6, Vec(0, 1, 0)),
                (1, 2, 6, 5, Vec(1, 0, 0)), (3, 0, 4, 7, Vec(-1, 0, 0)),
            ]
            for a, b1, c1, d1, no in faces:
                nn = trn(no)
                pa, pb, pc, pd = tr(corners[a]), tr(corners[b1]), tr(corners[c1]), tr(corners[d1])
                _push_tri(pa, pb, pc, nn, nn, nn, rgb)
                _push_tri(pa, pc, pd, nn, nn, nn, rgb)
        else:
            # Smooth chamfered cube matching Blender bmesh bevel + area-weighted vertex normals
            e = max(0.06, min(0.75, bv / max(min(hx, hy, hz), 1e-4)))
            ix, iy, iz = hx * (1 - e), hy * (1 - e), hz * (1 - e)
            rx, ry, rz = max(hx - ix, 1e-4), max(hy - iy, 1e-4), max(hz - iz, 1e-4)
            def surf(ux, uy, uz):
                px = ux * hx; py = uy * hy; pz = uz * hz
                cx = max(-ix, min(ix, px))
                cy = max(-iy, min(iy, py))
                cz = max(-iz, min(iz, pz))
                d = Vec((px - cx) / rx, (py - cy) / ry, (pz - cz) / rz)
                l = d.length()
                if l < 1e-6:
                    n0 = Vec(ux if abs(ux) >= max(abs(uy), abs(uz)) else 0,
                             uy if abs(uy) >= max(abs(ux), abs(uz)) else 0,
                             uz if abs(uz) >= max(abs(ux), abs(uy)) else 0).normalized()
                    return Vec(px, py, pz), n0
                dn = d * (1.0 / l)
                p = Vec(cx + dn.x * rx, cy + dn.y * ry, cz + dn.z * rz)
                no = Vec(dn.x / rx, dn.y / ry, dn.z / rz).normalized()
                return p, no
            # Shared-vertex chamfered face grids (cuts file size ~3.5x with identical shading)
            cuts = [-1.0, -0.76, 0.76, 1.0] if n >= 2 else [-1.0, -0.68, 0.68, 1.0]
            def face_grid(fn):
                g = [[surf(*fn(u, w)) for u in cuts] for w in cuts]
                g_tr = [[(tr(p), trn(no)) for p, no in row] for row in g]
                _emit_mesh_grid(g_tr, rgb)
            face_grid(lambda u, w: (u, w, 1))
            face_grid(lambda u, w: (-u, w, -1))
            face_grid(lambda u, w: (1, w, -u))
            face_grid(lambda u, w: (-1, w, u))
            face_grid(lambda u, w: (u, 1, -w))
            face_grid(lambda u, w: (u, -1, w))
        _ao_spheres.append((pos, max(dx, dy, dz) * 0.42))

    def B(x, y, z, dx, dy, dz, c, b=0.035, rot=None, n=1):
        _prim_box(x, y, z, dx, dy, dz, c, b, n, rot)

    def S(x, y, z, dx, dy, dz, c, n=10, rot=None):
        rgb = _col(c)
        pos = Vec(x, y, z)
        rm = _rot_mat_euler(*rot) if isinstance(rot, tuple) else rot
        def tr(p): return pos + (_apply(rm, p) if rm else p)
        def trn(nv): return (_apply(rm, nv) if rm else nv).normalized()
        u_segs = max(6, n)
        v_segs = max(4, n // 2)
        rings = []
        for j in range(v_segs + 1):
            phi = (j / v_segs - 0.5) * pi
            cp, sp = cos(phi), sin(phi)
            row = []
            for i in range(u_segs + 1):
                th = (i % u_segs) / u_segs * tau
                p = Vec(cp * cos(th) * dx, sp * dy, cp * sin(th) * dz)
                no = Vec(cp * cos(th) / max(dx, 1e-4), sp / max(dy, 1e-4), cp * sin(th) / max(dz, 1e-4)).normalized()
                row.append((tr(p), trn(no)))
            rings.append(row)
        _emit_mesh_grid(rings, rgb, closed_u=True)
        _ao_spheres.append((pos, (dx + dy + dz) * 0.28))

    def C(x, y, z, r, h, c, top=1.0, b=0.0, n=12, rot=None):
        rgb = _col(c)
        pos = Vec(x, y, z)
        rm = _rot_mat_euler(*rot) if isinstance(rot, tuple) else rot
        def tr(p): return pos + (_apply(rm, p) if rm else p)
        def trn(nv): return (_apply(rm, nv) if rm else nv).normalized()
        r1 = r; r2 = r * top; hh = h * 0.5
        slope = (r1 - r2) / max(h, 1e-4)
        # Beveled rim lip when b > 0 (gives the iconic soft cone edge of fir/crag/basalt!)
        lip = min(b, h * 0.16, r1 * 0.18) if b > 0 else 0.0
        def emit_ring(ya, yb, ra, rb, na_y, nb_y):
            for i in range(n):
                a0 = i / n * tau; a1 = (i + 1) / n * tau
                c0, s0 = cos(a0), sin(a0); c1, s1 = cos(a1), sin(a1)
                p0 = tr(Vec(c0 * ra, ya, s0 * ra))
                p1 = tr(Vec(c1 * ra, ya, s1 * ra))
                p2 = tr(Vec(c1 * rb, yb, s1 * rb))
                p3 = tr(Vec(c0 * rb, yb, s0 * rb))
                n0 = trn(Vec(c0, na_y, s0)); n1 = trn(Vec(c1, na_y, s1))
                n2 = trn(Vec(c1, nb_y, s1)); n3 = trn(Vec(c0, nb_y, s0))
                _push_tri(p0, p3, p2, n0, n3, n2, rgb)
                _push_tri(p0, p2, p1, n0, n2, n1, rgb)
        if lip > 0.004:
            br = max(0.002, r1 - lip * 0.72)
            tr_r = max(0.002, r2 - lip * 0.55) if r2 > 0.01 else r2
            emit_ring(-hh, -hh + lip * 0.55, br, r1, -0.55, slope)
            emit_ring(-hh + lip * 0.55, hh - (lip * 0.45 if r2 > 0.01 else 0), r1, r2, slope, slope)
            if r2 > 0.01:
                emit_ring(hh - lip * 0.45, hh, r2, tr_r, slope, 0.55)
            cap_br, cap_tr = br, tr_r
        else:
            emit_ring(-hh, hh, r1, max(0.002, r2), slope, slope)
            cap_br, cap_tr = r1, r2
        # Caps
        nt = trn(Vec(0, 1, 0)); nb = trn(Vec(0, -1, 0))
        for i in range(n):
            a0 = i / n * tau; a1 = (i + 1) / n * tau
            c0, s0 = cos(a0), sin(a0); c1, s1 = cos(a1), sin(a1)
            if cap_tr > 0.003:
                _push_tri(tr(Vec(0, hh, 0)), tr(Vec(c1*cap_tr, hh, s1*cap_tr)), tr(Vec(c0*cap_tr, hh, s0*cap_tr)), nt, nt, nt, rgb)
            _push_tri(tr(Vec(0, -hh, 0)), tr(Vec(c0*cap_br, -hh, s0*cap_br)), tr(Vec(c1*cap_br, -hh, s1*cap_br)), nb, nb, nb, rgb)
        _ao_spheres.append((pos, max(r1, r2, hh) * 0.65))

    def line(a, p, w, c, d=None, b=0.012):
        va, vp = Vec(*a), Vec(*p)
        vec = vp - va
        mid = (va + vp) * 0.5
        rm = _rot_mat_from_to(Vec(0, 1, 0), vec)
        B(mid.x, mid.y, mid.z, w, vec.length(), d or w, c, b, rm, 1)

    def spin(k, angle, x=0, y=0, z=0, axis='Y'):
        c, s = cos(angle), sin(angle)
        t = Vec(x, y, z)
        if axis == 'Y': rm = [[c, 0, s], [0, 1, 0], [-s, 0, c]]
        elif axis == 'X': rm = [[1, 0, 0], [0, c, -s], [0, s, c]]
        else: rm = [[c, -s, 0], [s, c, 0], [0, 0, 1]]
        for i in range(k, len(v)):
            p, no, col = v[i]
            v[i] = (t + _apply(rm, p - t), _apply(rm, no).normalized(), col)

    def shift(k, x, y, z, scale=1):
        t = Vec(x, y, z)
        for i in range(k, len(v)):
            p, no, col = v[i]
            v[i] = (p * scale + t, no, col)

    def prism(points, z, d, c):
        vv = [Vec(x, y, z + side * d * 0.5) for side in (-1, 1) for x, y in points]
        l = len(points); rgb = _col(c)
        for ids in [list(reversed(range(l))), list(range(l, 2 * l))] + [[i, (i+1)%l, (i+1)%l+l, i+l] for i in range(l)]:
            pa, pb, pe = vv[ids[0]], vv[ids[1]], vv[ids[2]]
            no = (pb - pa).cross(pe - pa).normalized()
            k = len(v)
            for idx in ids:
                v.append((vv[idx], no, rgb))
            for i in range(2, len(ids)):
                f.append((k, k + i - 1, k + i))

    def finish(name, ao=0.25):
        assert len(v) < 65535, f'{name} exceeds uint16'
        start = len(buf)
        for p, n, c in v:
            occ = 0.0
            if ao > 0:
                # Match Village.blend BVH crevice darkening: deeper inside clusters & under canopies
                if p.y < 0.35 and n.y < 0.45:
                    occ += (1.0 - max(0.0, p.y) / 0.35) * 0.38
                if len(_ao_spheres) > 2:
                    sample_p = p + n * 0.14
                    for sc, sr in _ao_spheres:
                        d = (sample_p - sc).length()
                        if 0.04 < d < sr * 1.18:
                            occ += (1.0 - d / (sr * 1.18)) * 0.125
                    occ = min(0.95, occ)
                sky_bias = 0.045 * n.y
                br = max(0.56, min(1.06, 1.0 - (0.28 + ao * 0.42) * occ + sky_bias))
            else:
                br = 1.0
            color = tuple(max(0, min(255, round(ch * br))) for ch in c)
            buf.extend(struct.pack(
                '<hhhbbbBBB',
                max(-32767, min(32767, round(p.x * 1000))),
                max(-32767, min(32767, round(p.y * 1000))),
                max(-32767, min(32767, round(p.z * 1000))),
                max(-127, min(127, round(n.x * 127))),
                max(-127, min(127, round(n.y * 127))),
                max(-127, min(127, round(n.z * 127))),
                *color
            ))
        for a, b1, c1 in f:
            buf.extend(struct.pack('<HHH', a, b1, c1))
        models.append([name, start, len(v), len(f)])
        print(f'{name:16s}  verts={len(v):5d}  tris={len(f):5d}', flush=True)
        v.clear(); f.clear(); _ao_spheres.clear()

    # Exact "Sun orchard" palette from tools/meshlib.py
    wood = 'a25934'; timber = '773e2b'; cedar = 'cc7d41'; honey = 'eda552'
    wheat = 'ffd57c'; cream = 'fff2c6'; milk = 'fff9e0'; dark = '432337'
    gold = 'ffbb29'; teal = '298c89'; blue = '415970'; light = '72d4dc'
    red = 'de4230'; pink = 'ff756d'; leaf = '68b933'; pine = '208057'

# Warm Sun-orchard helper for adorable glossy eyes with bright milk catchlights
def eye_pair(x, y, z, r=0.036, blush=True, blush_c='ed8059', pupil='271d25', bx=None, by=None, bz=None):
    for s in (-1, 1):
        S(s * x, y, z, r, r * 1.18, r * 0.65, pupil, 8)
        S(s * x + s * r * 0.22, y + r * 0.36, z + r * 0.56, r * 0.34, r * 0.36, r * 0.26, milk, 6)
        if blush:
            S(s * (bx if bx is not None else x * 1.48),
              by if by is not None else y - r * 1.85,
              bz if bz is not None else z - r * 1.1,
              r * 1.65, r * 0.85, r * 0.45, blush_c, 7, (0, s * 0.42, 0))

def daisy_cluster(cx, cy, cz, scale=1.0, count=3):
    for j in range(count):
        a = j * tau / count + 0.4
        px = cx + cos(a) * 0.22 * scale
        pz = cz + sin(a) * 0.22 * scale
        h = (0.24 + (j % 2) * 0.1) * scale
        line((px, cy, pz), (px, cy + h, pz), 0.032 * scale, '52a52a', 0.028 * scale, 0)
        for p_i in range(5):
            pa = p_i * tau / 5
            S(px + sin(pa) * 0.072 * scale, cy + h, pz + cos(pa) * 0.072 * scale,
              0.056 * scale, 0.04 * scale, 0.056 * scale, milk, 6)
        S(px, cy + h + 0.03 * scale, pz, 0.048 * scale, 0.048 * scale, 0.05 * scale, gold, 6)

# =====================================================================
# Sculpted wildlife models (all face +Z, feet on Y=0)
# Styled after miso, cow, hen, pig, sheep & trout0 in Village.blend
# =====================================================================

def build_deer(name, antlers=False, spotted=False, scale=1.0):
    k0 = len(v)
    fur = 'd9954c' if spotted else ('b86b3a' if antlers else 'd18a52')
    fur_hi = 'f2b26b' if spotted else ('cf844a' if antlers else 'e4a468')
    hoof = '533736'
    ear_in = 'ffad9b'
    horn = 'ffd886'

    # Plump storybook torso, chest & haunches
    S(0, .78, -.02, .31, .27, .54, fur, 11)
    S(0, .80, .30, .27, .26, .27, fur_hi, 10)
    S(0, .82, -.30, .29, .26, .26, fur, 10)
    S(0, .66, .02, .22, .16, .43, cream, 9)
    if spotted:
        for sx, sy, sz in [(-.26,.90,-.22),(.26,.90,-.08),(-.24,.95,.07),(.23,.93,.21),(-.16,1.02,-.28),(.15,1.02,.04),(.27,.84,-.29),(-.26,.85,.18)]:
            S(sx, sy, sz, .062, .042, .064, milk, 7)

    # Cozy neck with soft cream mane ruff & adorable rounded head
    C(0, 1.07, .42, .145, .44, fur, top=.76, n=10, rot=(.40, 0, 0))
    S(0, 1.04, .49, .125, .20, .135, milk, 9, rot=(.30, 0, 0))
    S(0, 1.32, .61, .205, .185, .24, fur_hi, 11, rot=(.16, 0, 0))
    S(0, 1.24, .79, .115, .095, .13, cream, 9)
    S(0, 1.27, .90, .056, .042, .046, dark, 7)
    eye_pair(.145, 1.35, .71, .044, blush=True, blush_c='f09068', bx=.185, by=1.27, bz=.72)
    for s in (-1, 1):
        # Plush pink-lined cupped ears
        S(s * .19, 1.47, .53, .062, .155, .085, fur, 8, rot=(-.2, s*.28, -s*.52))
        S(s * .195, 1.47, .555, .036, .115, .048, ear_in, 7, rot=(-.2, s*.28, -s*.52))

    # Cute fluffy white-tufted deer tail
    S(0, .92, -.55, .092, .115, .13, fur, 8, rot=(-.55, 0, 0))
    S(0, .87, -.58, .082, .10, .105, milk, 8, rot=(-.55, 0, 0))

    # Warm slender legs matching cow/sheep proportions + beveled dark hooves
    for sx, sz, lean in [(-.165, .31, -.04), (.165, .31, -.04), (-.165, -.31, .07), (.165, -.31, .07)]:
        C(sx, .50, sz, .072, .34, fur, top=1.18, n=8, rot=(lean, 0, 0))
        S(sx, .34, sz + lean * .2, .058, .056, .058, fur_hi, 7)
        C(sx, .19, sz - lean * .14, .054, .28, cream, top=1.1, n=8)
        C(sx, .046, sz - lean * .14 + .01, .062, .092, hoof, top=.88, b=.016, n=8)

    # Golden-cream proud antlers (echoing cow's warm honey horns!)
    if antlers:
        S(0, 1.47, .58, .125, .08, .09, cedar, 8)
        for s in (-1, 1):
            line((s*.09, 1.45, .56), (s*.22, 1.66, .48), .046, horn, b=.014)
            line((s*.22, 1.66, .48), (s*.35, 1.89, .46), .036, horn, b=.011)
            line((s*.35, 1.89, .46), (s*.30, 2.04, .54), .028, milk, b=.009)
            line((s*.20, 1.63, .49), (s*.26, 1.77, .66), .030, milk, b=.009)
            line((s*.31, 1.83, .48), (s*.43, 1.92, .60), .026, wheat, b=.008)
            line((s*.25, 1.73, .50), (s*.15, 1.89, .40), .024, wheat, b=.008)

    shift(k0, 0, 0, 0, scale)
    finish(name, .16)

build_deer('wildStag', antlers=True, spotted=False, scale=1.12)
build_deer('wildDoe', antlers=False, spotted=False, scale=0.98)
build_deer('wildFawn', antlers=False, spotted=True, scale=0.70)

# --- Fluffy storybook mountain goat (Sơn dương, echoing sheep!) ---
coat = milk; coat_sh = cream; g_hoof = '533736'; g_horn = 'cc9452'
S(0, .63, 0, .29, .26, .45, coat, 10)
# Soft wool/fleece cloud puffs just like models.py sheep
for n_i in range(10):
    a = n_i * 2.4
    S(.21 * cos(a), .67 + .12 * sin(n_i * 3.1), .29 * sin(a), .17, .17, .18, coat_sh if n_i % 3 == 0 else coat, 7)
C(0, .86, .34, .145, .28, coat, top=.82, n=9, rot=(.46, 0, 0))
S(0, 1.03, .48, .175, .165, .20, 'e9dcc4', 10, rot=(.2, 0, 0))
S(0, .96, .64, .105, .085, .10, cream, 8)
S(0, .98, .73, .044, .034, .036, dark, 7)
S(0, .85, .60, .062, .125, .068, cream, 7, rot=(.28, 0, 0))
eye_pair(.125, 1.06, .57, .038, blush=True, blush_c='f2a294', bx=.155, by=.99, bz=.58)
for s in (-1, 1):
    S(s * .175, 1.08, .41, .056, .11, .07, 'd9c4a6', 7, rot=(-.2, 0, -s*.78))
    S(s * .182, 1.08, .43, .032, .08, .042, 'ef9986', 6, rot=(-.2, 0, -s*.78))
    # Warm honey-amber curved horns matching cow/sheep palette
    line((s*.075, 1.16, .46), (s*.13, 1.32, .34), .046, g_horn, b=.014)
    line((s*.13, 1.32, .34), (s*.16, 1.36, .16), .036, 'b87d3e', b=.011)
    line((s*.16, 1.36, .16), (s*.165, 1.25, .05), .026, wheat, b=.009)
S(0, .75, -.47, .085, .115, .09, milk, 8, rot=(.62, 0, 0))
for sx, sz in [(-.165, .26), (.165, .26), (-.165, -.25), (.165, -.25)]:
    C(sx, .40, sz, .078, .25, cream, top=1.18, n=8)
    C(sx, .18, sz, .062, .22, 'e3d2b6', top=1.1, n=8)
    C(sx, .045, sz, .068, .09, g_hoof, top=.88, b=.016, n=8)
finish('wildGoat', .14)

# --- Endearing storybook forest boar (Lợn rừng, echoing pig!) ---
hide = '7a5140'; hide_hi = '966852'; bristle = '4a2e2c'; snout = 'ffad9b'; tusk = milk
S(0, .50, -.02, .35, .29, .48, hide, 11)
S(0, .53, .22, .32, .28, .26, hide_hi, 10)
S(0, .38, .02, .25, .12, .36, 'a87960', 8)
# Cozy rounded spine tuft ridge
for i in range(5):
    S(0, .76 - i * .018, .25 - i * .14, .095, .09 - i * .005, .12, bristle, 7)
S(0, .51, .45, .245, .225, .24, hide_hi, 10, rot=(.15, 0, 0))
C(0, .44, .65, .125, .15, snout, top=.86, b=.02, n=10, rot=(pi/2, 0, 0))
eye_pair(.158, .56, .54, .040, blush=True, blush_c='e88878', bx=.205, by=.49, bz=.53)
for s in (-1, 1):
    S(s * .045, .44, .722, .022, .028, .016, bristle, 6)
    S(s * .18, .69, .37, .062, .105, .072, bristle, 7, rot=(-.18, 0, -s*.48))
    S(s * .185, .69, .395, .036, .075, .04, snout, 6, rot=(-.18, 0, -s*.48))
    # Cute bright ivory tusks
    line((s*.10, .40, .62), (s*.17, .47, .67), .032, tusk, b=.01)
    line((s*.17, .47, .67), (s*.185, .55, .64), .022, cream, b=.007)
S(0, .52, -.52, .048, .052, .12, bristle, 7, rot=(.62, 0, 0))
for sx, sz in [(-.19, .26), (.19, .26), (-.19, -.26), (.19, -.26)]:
    C(sx, .27, sz, .078, .22, hide, top=1.22, n=8)
    C(sx, .11, sz, .062, .15, bristle, top=1.08, n=8)
    C(sx, .035, sz, .066, .07, dark, top=.9, b=.014, n=8)
finish('wildBoar', .16)

# --- Adorable fluffy red fox (Cáo đỏ, echoing miso!) ---
fox_c = 'f9942f'; fox_hi = 'ffad39'; fox_dk = 'c26126'; sock = '533736'
S(0, .44, -.02, .20, .17, .37, fox_c, 11)
S(0, .38, .08, .155, .115, .28, milk, 9)
S(0, .52, .27, .14, .16, .16, fox_hi, 9, rot=(.34, 0, 0))
# Big adorable round miso-style head & plush white cheek ruffs
S(0, .61, .37, .195, .175, .19, fox_hi, 11)
S(0, .54, .42, .215, .105, .135, milk, 9)
C(0, .54, .56, .072, .15, fox_hi, top=.58, n=9, rot=(pi/2 + .08, 0, 0))
S(0, .53, .64, .034, .026, .030, dark, 7)
eye_pair(.108, .63, .49, .036, blush=True, blush_c='ff856d', bx=.145, by=.57, bz=.49)
for s in (-1, 1):
    # Big cute fox ears with pink interiors & dark plum tips
    C(s * .125, .79, .36, .066, .18, fox_c, top=.12, b=.014, n=8, rot=(-.15, 0, -s*.26))
    C(s * .126, .78, .382, .042, .12, 'ff9d90', top=.15, n=7, rot=(-.15, 0, -s*.26))
    C(s * .148, .855, .348, .032, .058, sock, top=.1, n=7, rot=(-.15, 0, -s*.26))
# Giant lush curved tail echoing miso's striped curled tail!
for i in range(6):
    t = i / 5
    col_t = milk if i >= 4 else (fox_hi if i % 2 else fox_c)
    sz = .095 + sin(t * pi * .85) * .045
    S(0, .46 + sin(t * 1.1) * .16, -.36 - i * .092, sz, sz, .11, col_t, 8, rot=(.26, 0, 0))
for sx, sz in [(-.11, .22), (.11, .22), (-.11, -.22), (.11, -.22)]:
    C(sx, .27, sz, .052, .22, fox_c, top=1.18, n=8)
    C(sx, .11, sz, .044, .18, sock, top=1.08, n=8)
    S(sx, .036, sz + .015, .048, .036, .056, sock, 7)
finish('wildFox', .12)

# --- Majestic cozy golden eagle (body + symmetric feathered wing) ---
eb = '77432d'; eb_hi = '9e6138'; ehead = milk; ebeak = gold
S(0, 0, -.02, .22, .165, .44, eb, 11)
S(0, -.03, .08, .175, .135, .28, 'c88c58', 9)
S(0, .05, .37, .155, .145, .185, ehead, 10)
S(0, .04, .25, .18, .12, .11, cream, 8)
C(0, .02, .54, .066, .16, ebeak, top=.16, b=.01, n=8, rot=(pi/2 + .24, 0, 0))
eye_pair(.092, .08, .44, .028, blush=False)
for s in (-1, 1):
    S(s * .08, -.13, -.08, .046, .046, .095, ebeak, 7)
for i in range(5):
    a = (i - 2) * .17
    S(sin(a) * .18, -.01, -.52 + abs(i-2)*.03, .092, .028, .25, eb if i%2 else cream, 8, rot=(0, -a, 0))
finish('eagleBody', .12)

# Symmetric in Z so yaw / yaw+PI flip mirrors left & right wings naturally
S(.42, 0, 0, .46, .062, .27, eb_hi, 9)
S(.92, -.01, 0, .46, .048, .22, eb, 9)
for i in range(6):
    t = i / 5
    px = .32 + t * 1.04
    S(px, -.015, -.12, .11, .026, .20 + sin(t * pi * .85) * .10, '5c3322' if i >= 3 else eb, 7)
    S(px, -.015, .12, .11, .026, .14 + sin(t * pi * .85) * .06, eb_hi, 7)
for i in range(3):
    S(1.42 + i * .09, -.01, (i - 1) * .11, .22, .024, .065, '4f2b1e', 7)
finish('eagleWing', .08)

# --- Adorable plump mountain swallow (echoing quail & duck!) ---
bb = '35739e'; bb_hi = '4ea0c4'
S(0, 0, 0, .125, .105, .23, bb, 10)
S(0, -.025, .03, .11, .082, .17, milk, 9)
S(0, .05, .19, .095, .09, .105, bb_hi, 9)
C(0, .03, .295, .038, .085, gold, top=.1, n=7, rot=(pi/2, 0, 0))
eye_pair(.062, .07, .24, .024, blush=True, blush_c='ff9e8a', bx=.082, by=.04, bz=.23)
for s in (-1, 1):
    B(s * .068, .01, -.22, .086, .024, .18, '25567c', .008, (0, -s*.26, 0))
finish('birdBody', .08)

S(.20, 0, 0, .23, .032, .115, bb_hi, 8)
S(.45, 0, 0, .20, .024, .082, bb, 8)
S(.59, 0, 0, .11, .018, .055, '25567c', 7)
finish('birdWing', .06)

# --- River / lake fish (exact trout0 Sun-orchard charm!) ---
f_body = 'f2812a'; f_belly = 'fff1cf'; f_fin = 'ffb122'
S(0, 0, 0, .125, .17, .37, f_body, 11)
S(0, -.055, .04, .118, .125, .28, f_belly, 9)
eye_pair(.096, .055, .22, .042, blush=False)
for s in (-1, 1):
    S(s * .12, -.025, -.04, .032, .058, .12, f_fin, 8, rot=(0, -s*.35, -s*.38))
    S(0, s * .085, -.40, .038, .072, .15, f_fin, 8, rot=(-s*.58, 0, 0))
S(0, .16, -.05, .032, .088, .14, f_fin, 8, rot=(-.28, 0, 0))
finish('riverFish', .09)

# =====================================================================
# Sculpted flora, rock & natural landmark models (bases at Y=0)
# Exact 4-tier puff canopies, beveled fir cones & mauve-slate crags!
# =====================================================================

def build_puff_tree(name, palette, trunk_c=wood, lean=0.0, ao=0.58):
    # Matches models.py tree / oak / apple / cherry proportions & lush puff layering
    C(0, .92, 0, .30, 1.92, trunk_c, top=.58, b=.02, n=9, rot=(lean, 0, -lean * .7))
    for a in (0, 2.2, 4.3):
        line((cos(a)*.12, .35, sin(a)*.12), (cos(a)*.42, .02, sin(a)*.42), .13, timber, b=.022)
    for j in (-1, 1):
        line((0, .82, 0), (.66 * j, 1.72, j * .14), .20, trunk_c, b=.028)
    # 7 lush lower crown puffs
    for j in range(7):
        a = tau * j / 7 + 0.18
        r = 0.72 + (j % 2) * 0.16
        S(r * cos(a), 1.92 + (j % 3) * 0.18, r * sin(a),
          0.78 + (j % 2) * 0.12, 0.72 + (j % 3) * 0.10, 0.76 + ((j + 1) % 2) * 0.12,
          palette[j % 2], 9)
    # 4 mid-upper sunny puffs
    for j in range(4):
        a = tau * j / 4 + 0.42
        S(0.58 * cos(a), 2.66 + (j % 2) * 0.18, 0.58 * sin(a),
          0.84, 0.80, 0.84, palette[1 + (j % 2)], 9)
    # Big sunny crown dome
    S(0, 3.24, 0, 0.92, 0.80, 0.94, palette[3], 10)
    finish(name, ao)

# Broadleaf oak (exact models.py 'oak' palette!)
build_puff_tree('outerOak', ['228844', '359f41', '57b13d', '7ac939'])

# Warm golden-vermilion autumn maple (Sun orchard harmony!)
build_puff_tree('outerMaple', ['b8442a', 'de622e', 'f4982c', 'ffce48'], trunk_c='824930', lean=.04)

# Cherry blossom (exact models.py 'cherry' palette!)
build_puff_tree('outerBlossom', ['ea6591', 'f988a6', 'ffa6b5', 'ffbac4'], trunk_c='6f433b', lean=.06, ao=.46)

# Fir / alpine pine (exact models.py 'fir' beveled cone tiers + sunny top!)
C(0, .72, 0, .24, 1.50, wood, top=.62, b=.02, n=8)
for a in (0, 2.1, 4.2):
    line((cos(a)*.10, .30, sin(a)*.10), (cos(a)*.38, .02, sin(a)*.38), .11, timber, b=.018)
pine_spec = [
    (1.52, 1.38, 1.72, '19764a'),
    (2.44, 1.18, 1.62, '228e50'),
    (3.32, 0.96, 1.48, '339e48'),
    (4.12, 0.72, 1.32, '4da842'),
]
for ty, tr, th, tc in pine_spec:
    C(0, ty, 0, tr, th, tc, top=.06, b=.13, n=10)
finish('outerPine', .56)

# Frost-dusted highland fir (beveled teal-pine cones + plump cozy snow cushions!)
C(0, .72, 0, .24, 1.50, '6d4b3c', top=.62, b=.02, n=8)
frost_spec = [
    (1.52, 1.36, 1.70, '245e62', 'd7ecf0'),
    (2.42, 1.16, 1.58, '31797a', 'e7f4f7'),
    (3.30, 0.94, 1.44, '4d9b94', 'f4fafc'),
    (4.08, 0.70, 1.28, 'c8e2e8', 'fffef6'),
]
for ty, tr, th, tc, sc in frost_spec:
    C(0, ty, 0, tr, th, tc, top=.06, b=.13, n=10)
    for j in range(5):
        a = j * tau / 5 + ty * .5
        S(cos(a) * tr * .60, ty - th * .24, sin(a) * tr * .60, tr * .30, .18, tr * .30, sc, 7)
finish('outerFrostPine', .42)

# Graceful storybook bamboo grove (warm leaf greens + cream node rings)
stalks = [
    (-.44, -.22, 4.7, .07, .04),
    (.38, .22, 5.2, -.06, -.04),
    (0, 0, 5.6, .03, .03),
    (-.18, .44, 4.2, -.08, .05),
    (.46, -.34, 4.6, .07, -.05),
    (-.52, .26, 3.7, -.08, -.04),
]
for sx, sz, h, lx, lz in stalks:
    segs = 3
    for s_i in range(segs):
        t0, t1 = s_i / segs, (s_i + 1) / segs
        p0 = (sx + lx * t0 * 6, h * t0, sz + lz * t0 * 6)
        p1 = (sx + lx * t1 * 6, h * t1, sz + lz * t1 * 6)
        mid = ((p0[0] + p1[0]) * .5, (p0[1] + p1[1]) * .5, (p0[2] + p1[2]) * .5)
        dx, dy, dz = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
        seg_h = sqrt(dx*dx + dy*dy + dz*dz)
        rx = atan2(dz, dy); rz = -atan2(dx, dy)
        C(mid[0], mid[1], mid[2], .072 - t0 * .018, seg_h + .05, '7ac939' if s_i % 2 else '57b13d', .92, .01, 7, (rx, 0, rz))
        if s_i > 0:
            C(p0[0], p0[1], p0[2], .088 - t0 * .018, .065, wheat, 1, .01, 7)
    tip = (sx + lx * 6, h, sz + lz * 6)
    S(tip[0], tip[1] - .18, tip[2], .72, .48, .68, '89cd33', 9)
    S(tip[0] + lx * 2.2, tip[1] - .82, tip[2] + lz * 2.2, .56, .38, .54, '57b13d', 8)
finish('outerBamboo', .36)

# Warm mauve-slate mossy boulder matching basalt0..2 & crag0..3!
for k, (px, py, pz, r, h, c, top, ang) in enumerate([
    (0, .55, 0, 1.18, 1.15, '706678', .82, .15),
    (.62, .40, .48, .76, .84, '827581', .86, .85),
    (-.66, .36, -.38, .70, .78, '95858b', .84, -.55),
]):
    C(px, py, pz, r, h, c, top=top, b=.14, n=7, rot=(0, ang, 0))
B(.14, .88, .12, 1.48, .22, 1.05, 'cca160', .07, (.05, .3, -.04))
B(.06, 1.16, -.04, 1.45, .24, 1.12, '80b936', .08, (0, .2, 0))
S(.58, .82, .46, .58, .18, .50, '91be41', 8)
# Cute trailing vines echoing crag0..3
for vx, vz in [(.65, .72), (-.52, .58)]:
    for u in range(3):
        S(vx + .06 * sin(u * 2.1), .92 - u * .24, vz, .14, .18, .12, pick([leaf, pine, '8ab932']), 6)
daisy_cluster(-.72, .0, .66, .95, 2)
finish('outerBoulder', .34)

# Woodland fern tuft + golden reed plumes + cozy daisies
for i in range(7):
    a = i * tau / 7
    reed = i % 2 == 1
    h = .95 + (i % 3) * .18
    line((cos(a)*.12, 0, sin(a)*.12), (cos(a)*.52, h, sin(a)*.52), .062, 'b4b04e' if reed else '52a52a', b=.01)
    if reed:
        S(cos(a)*.55, h + .14, sin(a)*.55, .085, .21, .085, cream, 7)
    else:
        S(cos(a)*.58, h * .92, sin(a)*.58, .21, .072, .12, '7ac939', 7, rot=(0, -a, -.35))
daisy_cluster(.05, .0, .05, .92, 2)
finish('outerFern', .20)

# Storybook natural stone arch echoing basalt0..2 & crag0..3 harmony!
span = 10.5; height = 9.6; segs = 13
for i in range(segs):
    u0 = i / segs * 2 - 1; u1 = (i + 1) / segs * 2 - 1
    x0, x1 = u0 * span, u1 * span
    y0 = height * (1 - u0 * u0) - 2.2
    y1 = height * (1 - u1 * u1) - 2.2
    cx, cy = (x0 + x1) * .5, (y0 + y1) * .5
    dx, dy = x1 - x0, y1 - y0
    rz = atan2(dy, dx)
    thick = 1.9 + abs(u0) * 2.8
    w = 3.2 + abs(u0) * 1.3
    col_s = '706678' if abs(u0) > .65 else ('95858b' if i % 2 else '827581')
    B(cx, cy - thick * .28, 0, hypot(dx, dy) + .6, thick, w, col_s, .20, (0, 0, rz))
    # Warm sandstone strata band echoing crag0..3
    B(cx, cy + thick * .08, 0, hypot(dx, dy) + .5, .42, w * 1.03, 'cca160' if i % 2 else 'a5735b', .12, (0, 0, rz))
    # Lush sunlit grass cap
    B(cx, cy + thick * .34, 0, hypot(dx, dy) + .48, .48, w * .94, '91be41' if i % 2 else '80b936', .14, (0, 0, rz))
    if i % 2 == 1 and abs(u0) < .78:
        for side in (-1, 1):
            for u in range(3):
                S(cx + sin(u * 1.9) * .18, cy - thick * .20 - u * .62, side * w * .52,
                  .38, .48, .32, pick([pine, '588946', '8caa43']), 6)
for side in (-1, 1):
    # Faceted basalt abutment cliffs with lush grassy ledges
    C(side * (span + 2.5), -2.4, 0, 3.8, 11.4, '706678', top=.84, b=.24, n=7)
    C(side * (span + 2.5), 1.9, 0, 3.6, 1.4, 'a5735b', top=.96, b=.16, n=7)
    C(side * (span + 2.5), 3.1, 0, 3.7, .9, '91be41', top=.98, b=.14, n=7)
    S(side * (span + 1.4), 2.9, 1.8, 1.6, 1.1, 1.5, '827581', 8)
    S(side * (span + 1.5), 3.75, 1.6, 1.2, .35, 1.0, '80b936', 7)
finish('outerArch', .32)

# Soft layered storybook cumulus cloud
cloud_puffs = [
    (0, .18, 0, 3.8, 1.32, 2.5, 'fffdf8'),
    (2.9, -.08, .5, 2.8, 1.05, 2.0, 'f5f8ff'),
    (-3.0, -.12, -.4, 3.0, 1.0, 2.1, 'f0f5ff'),
    (.9, .86, -.2, 2.35, .98, 1.8, 'ffffff'),
    (-1.25, .62, .4, 2.15, .86, 1.7, 'f8fbff'),
]
for cx, cy, cz, rx, ry, rz, cc in cloud_puffs:
    S(cx, cy, cz, rx, ry, rz, cc, 10)
finish('outerCloud', 0.0)

# =====================================================================
# Additional handcrafted mountain, river, waterfall & forest models
# =====================================================================

# --- Natural sculpted mountain rock outcrop (replaces stacked cone tower) ---
def _mix_rgb(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def _hex_rgb(s):
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))

def _ridge_disp(x, y, z, seed_off):
    # Layered sharp-creased angular rock facets (zero cylinder/cake bands)
    n1 = abs(sin(x * 1.15 + z * 0.85 + seed_off))
    n2 = abs(cos(z * 1.35 - y * 0.72 + seed_off * 1.7))
    n3 = sin(x * 2.1 - y * 1.5 + z * 1.8 + seed_off * 0.6)
    return 1.0 + (n1 - 0.52) * 0.24 + (n2 - 0.50) * 0.18 + n3 * 0.08

def sculpted_rock(cx, cy, cz, rx, ry, rz, base_hex, seed_off=0.0, tilt=(0.0, 0.0, 0.0),
                  moss_max_y=None, snow_min_y=None, u_segs=9, v_segs=6, ridge_sharp=0.35):
    base_c = _hex_rgb(base_hex)
    hi_c = _hex_rgb('a89698')
    dark_c = _hex_rgb('55495c')
    moss_c = _hex_rgb('70a63e')
    snow_c = _hex_rgb('eef5f8')
    tx, ty, tz = tilt
    cxr, sxr = cos(tx), sin(tx)
    cyr, syr = cos(ty), sin(ty)
    czr, szr = cos(tz), sin(tz)
    def xform(x, y, z):
        # Rz -> Rx -> Ry
        x1, y1, z1 = x*czr - y*szr, x*szr + y*czr, z
        x2, y2, z2 = x1, y1*cxr - z1*sxr, y1*sxr + z1*cxr
        return (cx + x2*cyr + z2*syr, cy + y2, cz - x2*syr + z2*cyr)
    # Build displaced vertex grid
    grid = []
    for j in range(v_segs + 1):
        v_t = j / v_segs
        phi = (v_t - 0.5) * pi
        cp, sp = cos(phi), sin(phi)
        # Broad grounded skirt, tapered chiseled summit crest
        taper = 1.24 - 0.72 * max(0.0, sp) if sp > 0 else 1.24 + 0.12 * sp
        row = []
        for i in range(u_segs):
            th = i / u_segs * tau
            lx = cp * cos(th) * rx * taper
            ly = sp * ry
            lz = cp * sin(th) * rz * taper
            # Slight asymmetric ridge pinch near the top
            if sp > 0.15:
                lz *= (1.0 - ridge_sharp * sp)
                lx += sp * rx * 0.14 * sin(seed_off + 1.2)
            d = _ridge_disp(lx / max(rx, .1), ly / max(ry, .1), lz / max(rz, .1), seed_off)
            if sp < -0.55:
                # Flatten deeply buried underside slightly
                ly *= 0.78
            px, py, pz = xform(lx * d, ly * (0.94 + 0.10 * d), lz * d)
            row.append((px, py, pz))
        grid.append(row)
    # Emit faceted rock triangles with natural flat-weighted normals & slope vertex paint
    def add_rock_tri(p0, p1, p2):
        ux, uy, uz = p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]
        vx, vy, vz = p2[0]-p0[0], p2[1]-p0[1], p2[2]-p0[2]
        nx, ny, nz = uy*vz - uz*vy, uz*vx - ux*vz, ux*vy - uy*vx
        nl = sqrt(nx*nx + ny*ny + nz*nz)
        if nl < 1e-6:
            return
        nx, ny, nz = nx/nl, ny/nl, nz/nl
        # Ensure outward orientation relative to rock center
        mx = (p0[0]+p1[0]+p2[0])/3 - cx
        my = (p0[1]+p1[1]+p2[1])/3 - cy
        mz = (p0[2]+p1[2]+p2[2])/3 - cz
        if nx*mx + ny*my + nz*mz < 0:
            p1, p2 = p2, p1
            nx, ny, nz = -nx, -ny, -nz
        avg_y = (p0[1]+p1[1]+p2[1])/3
        # Warm stone tone variation + upward face moss / high-altitude snow wisps
        lit_t = max(0.0, min(1.0, ny * 0.5 + 0.35 + (sin(avg_y * 0.9 + seed_off) * 0.12)))
        rgb = _mix_rgb(dark_c, base_c, min(1.0, 0.32 + lit_t * 0.85))
        if ny > 0.35 and (p0[0]*0.3 + p0[2]*0.2) < 1.8:
            rgb = _mix_rgb(rgb, hi_c, (ny - 0.35) * 0.45)
        if moss_max_y is not None and ny > 0.56 and avg_y < moss_max_y:
            mt = min(1.0, (ny - 0.56) * 2.4) * (1.0 - max(0.0, avg_y - (moss_max_y - 1.2)) / 1.2)
            rgb = _mix_rgb(rgb, moss_c, mt * 0.82)
        if snow_min_y is not None and ny > 0.50 and avg_y > snow_min_y:
            st = min(1.0, (ny - 0.50) * 2.5) * min(1.0, (avg_y - snow_min_y) / 1.6)
            rgb = _mix_rgb(rgb, snow_c, st * 0.88)
        k = len(v)
        if USE_BLENDER:
            from mathutils import Vector
            nv = Vector((nx, ny, nz))
            for pt in (p0, p1, p2):
                v.append((Vector(pt), nv, rgb))
        else:
            nv = Vec(nx, ny, nz)
            for pt in (p0, p1, p2):
                v.append((Vec(*pt), nv, rgb))
        f.append((k, k + 1, k + 2))
    for j in range(v_segs):
        for i in range(u_segs):
            i2 = (i + 1) % u_segs
            a, b1 = grid[j][i], grid[j][i2]
            c1, d1 = grid[j+1][i2], grid[j+1][i]
            if j > 0:
                add_rock_tri(a, b1, c1)
            if j < v_segs - 1:
                add_rock_tri(a, c1, d1)

# Broad asymmetric interlocking natural mountain outcrop (zero cake layers!)
sculpted_rock(0.0, 2.2, 0.0, 4.6, 5.2, 3.8, '7a6f82', seed_off=0.7, tilt=(0.06, 0.3, -0.05),
              moss_max_y=3.4, snow_min_y=4.8, u_segs=9, v_segs=6, ridge_sharp=0.45)
# Sweeping left & right diagonal shoulder ridges anchored into the hillside
sculpted_rock(-3.3, 0.9, 0.6, 3.4, 3.1, 2.9, '827684', seed_off=2.1, tilt=(0.1, 0.5, 0.36),
              moss_max_y=2.8, snow_min_y=None, u_segs=8, v_segs=5, ridge_sharp=0.35)
sculpted_rock(3.1, 1.0, -0.8, 3.1, 3.4, 2.8, '6e6478', seed_off=3.8, tilt=(-0.08, -0.4, -0.34),
              moss_max_y=2.9, snow_min_y=None, u_segs=8, v_segs=5, ridge_sharp=0.38)
# Rear shaded cliff buttress for rich 3D mountain depth
sculpted_rock(0.8, 1.7, -2.5, 3.3, 4.1, 2.6, '665c70', seed_off=5.2, tilt=(-0.2, 0.2, -0.1),
              moss_max_y=2.6, snow_min_y=4.6, u_segs=8, v_segs=5, ridge_sharp=0.40)
# Lower angular talus boulders flanking the front skirt
sculpted_rock(-1.8, -0.3, 2.6, 2.1, 1.7, 1.8, '8f7f86', seed_off=6.6, tilt=(0.12, 0.9, 0.14),
              moss_max_y=1.8, snow_min_y=None, u_segs=7, v_segs=4, ridge_sharp=0.22)
sculpted_rock(2.1, -0.2, 2.2, 1.9, 1.5, 1.7, '7d707f', seed_off=7.9, tilt=(0.1, -0.7, -0.12),
              moss_max_y=1.7, snow_min_y=None, u_segs=7, v_segs=4, ridge_sharp=0.22)
finish('outerPeakCrag', 0.12)

# --- Smooth river rapids boulder cluster with wet base & foaming collar ---
sculpted_rock(0.0, 0.25, 0.0, 1.25, 0.85, 0.98, '7e7282', seed_off=1.4, tilt=(0.06, 0.4, -0.05),
              moss_max_y=1.1, snow_min_y=None, u_segs=8, v_segs=5, ridge_sharp=0.18)
sculpted_rock(-0.88, 0.14, 0.48, 0.72, 0.56, 0.62, '8d7f88', seed_off=2.9, tilt=(-0.08, -0.5, 0.12),
              moss_max_y=0.72, snow_min_y=None, u_segs=7, v_segs=4, ridge_sharp=0.16)
sculpted_rock(0.84, 0.10, 0.36, 0.66, 0.48, 0.58, '6e6375', seed_off=4.1, tilt=(0.05, 1.1, -0.1),
              moss_max_y=0.65, snow_min_y=None, u_segs=7, v_segs=4, ridge_sharp=0.16)
# Soft white water foam collars hugging the submerged rapids base
for fx, fz, rx, rz in [
    (0, 1.02, .88, .36), (.90, .80, .60, .32), (-.96, .78, .64, .34),
    (.52, -.92, .72, .34), (-.70, -.82, .62, .30),
]:
    S(fx, .07, fz, rx, .11, rz, 'eafafe', 7)
finish('outerRiverRock', .18)

# --- Mossy basalt waterfall lip ledge with sandstone band & vines ---
B(0, -.32, 0, 5.2, 1.45, 2.7, '706678', .22)
B(0, .28, .18, 5.3, .38, 2.8, 'cca160', .10)
for side in (-1, 1):
    C(side * 2.55, .42, .12, 1.18, 2.55, '827581', top=.80, b=.16, n=7, rot=(0, side*.4, 0))
    S(side * 2.55, 1.72, .14, 1.02, .34, .98, '91be41', 7)
    S(side * 2.15, .75, 1.28, .78, .62, .70, '95858b', 7)
    S(side * 2.15, 1.28, 1.28, .56, .20, .52, '80b936', 6)
    for u in range(3):
        S(side * 1.95 + sin(u * 2.1) * .12, .20 - u * .46, 1.38, .24, .34, .20, pick([pine, '588946', '8caa43']), 6)
finish('outerWaterfallLedge', .30)

# --- Broad layered highland cedar / cypress (picturesque mountain silhouette) ---
C(0, 1.15, 0, .29, 2.42, wood, top=.54, b=.02, n=9, rot=(.04, 0, -.05))
for a in (0, 2.1, 4.2):
    line((cos(a)*.12, .42, sin(a)*.12), (cos(a)*.46, .02, sin(a)*.46), .13, timber, b=.02)
for b_ang, by, bl in [(0.4, 2.1, 1.25), (2.5, 2.4, 1.15), (4.5, 2.8, 1.05)]:
    line((0, by - .35, 0), (cos(b_ang)*bl, by + .35, sin(b_ang)*bl), .16, wood, b=.025)
cedar_pads = [
    (0, 2.55, 0, 1.85, .58, 1.72, '1f764e'),
    (1.08, 2.88, .52, 1.22, .46, 1.16, '2d9658'),
    (-1.02, 3.18, -.46, 1.28, .48, 1.20, '268952'),
    (.18, 3.68, .12, 1.48, .52, 1.38, '4bb546'),
    (-.28, 4.42, -.14, 1.06, .44, 1.02, '66c448'),
    (.08, 4.98, .05, .64, .34, .62, '84d452'),
]
for px, py, pz, rx, ry, rz, pc in cedar_pads:
    S(px, py, pz, rx, ry, rz, pc, 10)
finish('outerCedar', .52)

# --- Wild mountain apple tree (matching Village.blend 'apple' charm!) ---
apple_pal = ['258e49', '57b234', '79bf2d', '9dd031']
C(0, .92, 0, .30, 1.92, wood, top=.58, b=.02, n=9)
for a in (0, 2.2, 4.3):
    line((cos(a)*.12, .35, sin(a)*.12), (cos(a)*.42, .02, sin(a)*.42), .13, timber, b=.022)
for j in (-1, 1):
    line((0, .82, 0), (.66 * j, 1.72, j * .14), .20, wood, b=.028)
for j in range(7):
    a = tau * j / 7 + .18
    r = .72 + (j % 2) * .16
    S(r * cos(a), 1.92 + (j % 3) * .18, r * sin(a), .80, .74, .78, apple_pal[j % 2], 9)
for j in range(4):
    a = tau * j / 4 + .42
    S(.58 * cos(a), 2.66 + (j % 2) * .18, .58 * sin(a), .84, .80, .84, apple_pal[1 + (j % 2)], 9)
S(0, 3.24, 0, .92, .80, .94, apple_pal[3], 10)
# Bright crisp apples with tiny green leaf specks
for j in range(12):
    a = j * 2.399
    ay = 1.88 + (j % 5) * .26
    ar = 1.38 - (ay - 1.88) * .28
    ax, az = ar * cos(a), ar * sin(a)
    S(ax, ay, az, .185, .19, .185, [red, 'ff3f2b', 'ff5b30'][j % 3], 7)
    S(ax + .05, ay + .16, az, .085, .048, .05, '358b25', 6)
finish('outerAppleWild', .54)

# --- Graceful lakeside weeping willow with cascading vine curtains ---
C(0, 1.15, 0, .30, 2.40, '7c5438', top=.56, b=.02, n=9, rot=(.08, 0, -.12))
for a in (.5, 2.6, 4.7):
    line((cos(a)*.12, .35, sin(a)*.12), (cos(a)*.48, .02, sin(a)*.48), .13, timber, b=.02)
line((.12, 1.7, -.08), (.78, 2.65, .36), .16, '7c5438', b=.025)
line((-.08, 1.85, .1), (-.72, 2.55, -.38), .15, '7c5438', b=.025)
S(.12, 3.35, -.05, 1.48, .92, 1.42, '6ab838', 10)
S(.82, 2.95, .42, .95, .72, .92, '89cd33', 9)
S(-.76, 3.0, -.40, .98, .74, .94, '57b13d', 9)
S(.16, 3.88, -.08, .92, .62, .88, 'a4dc4e', 8)
# Flowing draped weeping willow fronds
for j in range(12):
    a = j * tau / 12 + .15
    rad = 1.38 + (j % 3) * .16
    wx, wz = cos(a) * rad + .08, sin(a) * rad
    drops = 4 + (j % 2)
    for u in range(drops):
        S(wx + cos(a) * u * .06, 2.68 - u * .48, wz + sin(a) * u * .06,
          .20 - u * .022, .34, .18 - u * .02,
          '89cd33' if u % 2 == 0 else '57b13d', 6)
finish('outerWillow', .46)

# --- Plump flowering hillside shrub (matching Village.blend 'bush' / 'rose'!) ---
for j in range(7):
    a = j * 2.38
    S(.38 * sin(a), .34 + .24 * j / 7, .34 * cos(a), .42, .40, .42, ['308c3e', '55ac35', '81c22f'][j % 3], 8)
for j in range(8):
    a = j * 2.379 + .4
    S(.66 * sin(a), .52 + .22 * j / 8, .58 * cos(a), .115, .11, .115, [pink, milk, gold, 'ff9ab2'][j % 4], 6)
finish('outerShrub', .30)

# --- Floating lake lily pads & soft pink lotus blossoms ---
for px, pz, pr, pyaw in [
    (-.48, -.32, .62, .2), (.56, .28, .56, 1.4),
    (-.16, .66, .48, 2.8), (.68, -.52, .44, 4.1),
]:
    C(px, .04, pz, pr, .08, pick(['3ca04a', '58b846', '74c852']), top=1.0, b=.02, n=10, rot=(0, pyaw, 0))
for lx, lz, ls in [(-.46, -.28, 1.0), (.54, .26, .84)]:
    for i in range(6):
        a = i * tau / 6
        S(lx + cos(a) * .16 * ls, .12, lz + sin(a) * .16 * ls, .11 * ls, .07 * ls, .085 * ls,
          'ffa6b5' if i % 2 else milk, 6, (0, -a, -.38))
    S(lx, .16, lz, .09 * ls, .08 * ls, .09 * ls, gold, 6)
finish('outerLily', .10)

# =====================================================================
# Outer wild zombies & prey carcass (exact Village.blend walker/gnaw style)
# =====================================================================
def build_outer_zombie(name, i, cloth, flesh, tilt_z, head_pitch=-.18):
    ink = '30364a'
    # Grounded boots + legs (standing shambler pose, feet at Y=0)
    for a in (-1, 1):
        B(a * .17, .12, 0, .18, .22, .22, '392a3d', .03)
        B(a * .17, .35, 0, .16, .28, .20, cloth, .02, (0, 0, a * .12))
    # Slouched torso with cream collar & burgundy tie
    B(0, .70, 0, .56, .62, .37, cloth, .086, (0, 0, .08))
    B(.055, .86, .185, .20, .26, .042, 'd9c79b', .012, (0, 0, -.20))
    B(.035, .72, .212, .076, .33, .036, '713340', .011, (0, 0, -.26))
    # Outstretched grabbing arms
    for a in (-1, 1):
        line((a * .24, .85, 0), (a * .39, .85 + a * .12, .39), .175, cloth, b=.042)
        line((a * .38, .85 + a * .12, .33), (a * .36, .91 + a * .12, .65), .14, flesh, b=.038)
        B(a * .355, .90 + a * .12, .70, .20, .15, .21, flesh, .052)
    # Expressive boxy-beveled head with glowing yellow eyes & toothy grin
    k = len(v)
    B(0, 1.21, .12, .81, .73, .72, flesh, .135, None, 2)
    B(0, 1.52, .06, .84, .21, .72, ink, .082)
    for j in range(i + 1):
        B(.28 - .19 * j, 1.44, .43, .145, .195, .072, ink, .024, (0, 0, -.22))
    for a in (-1, 1):
        S(.18 * a, 1.26, .48, .122, .122, .042, '334451', 8)
        S(.18 * a, 1.256, .518, .065, .071, .034, 'ffef64', 8)
        S(.41 * a, 1.16, .085, .07, .10, .065, flesh, 7)
    B(.035, 1.045, .494, .325, .145, .052, '472d41', .021, (0, 0, .14))
    B(-.032, 1.08, .532, .066, .076, .032, cream, .01)
    spin(k, tilt_z, 0, 1.17, .11, 'Z')
    spin(k, head_pitch, 0, 1.23, .11, 'X')
    finish(name, .16)

build_outer_zombie('wildZombie0', 0, '854965', '90c887', -.12)
build_outer_zombie('wildZombie1', 1, '416e83', '85c49b', .19)
build_outer_zombie('wildZombie2', 2, '8f684f', 'b0c878', .13)

# Kneeling scavenging/feeding zombie matching Village.blend kneel+gnaw
cloth_f, flesh_f, ink_f = '894569', '90c887', '30364a'
for side in (-1, 1):
    B(.18 * side, .15, -.08, .24, .25, .56, blue, .065)
    B(.18 * side, .14, -.41, .21, .26, .22, ink_f, .038)
    line((side * .24, .60, .14), (side * .34, .20, .56), .19, cloth_f, b=.04)
    line((side * .34, .20, .56), (side * .27, .16, .84), .15, flesh_f, b=.035)
    B(side * .29, .16, .85, .21, .14, .22, flesh_f, .034)
B(0, .48, .06, .56, .60, .38, cloth_f, .08, (.58, 0, 0))
B(0, .26, -.09, .59, .15, .45, blue, .045)
kh = len(v)
B(0, .74, .46, .79, .68, .73, flesh_f, .13, None, 2)
B(0, 1.04, .39, .82, .20, .70, ink_f, .08)
for a in (-1, 1):
    S(.18 * a, .76, .80, .12, .12, .04, '334451', 8)
    S(.18 * a, .756, .838, .064, .07, .034, 'ffef64', 8)
    S(.40 * a, .70, .42, .068, .098, .064, flesh_f, 7)
B(0, .52, .815, .36, .18, .052, '472d41', .02)
for a in (-1, 1):
    B(a * .10, .55, .85, .054, .07, .032, cream, .01)
spin(kh, .62, 0, .68, .30, 'X')
finish('wildZombieFeed', .14)

# Fallen wild deer/prey carcass lying on its side (for zombie feeding scenes)
kc = len(v)
fur_c, belly_c, meat_c, bone_c = 'a86b42', 'dfd0b4', 'b84c48', 'f0e6d2'
S(0, .22, -.02, .28, .22, .50, fur_c, 10)
S(0, .18, .26, .24, .21, .24, fur_c, 9)
S(0, .20, -.30, .25, .21, .24, fur_c, 9)
S(0, .29, .02, .18, .10, .34, meat_c, 8)
for r_i in (-1, 0, 1):
    B(0, .34, r_i * .11, .16, .04, .04, bone_c, .01, (0, .18, .22))
C(0, .30, .46, .12, .34, fur_c, top=.76, n=8, rot=(1.05, .35, 0))
S(.14, .24, .64, .16, .14, .20, fur_c, 9, rot=(.2, .45, .8))
S(.22, .19, .78, .08, .07, .10, belly_c, 7)
for sx, sz in [(-.16, .28), (.18, .26), (-.16, -.30), (.18, -.28)]:
    C(sx * 1.4, .14, sz, .052, .38, fur_c, top=1.1, n=7, rot=(0, 0, -1.25 if sx > 0 else 1.25))
    C(sx * 2.1, .10, sz, .052, .08, '4a3532', top=.88, n=7, rot=(0, 0, -1.25 if sx > 0 else 1.25))
spin(kc, 1.32, 0, .20, 0, 'Z')
shift(kc, 0, .18, 0, 1.0)
finish('wildCarcass', .16)

# =====================================================================
# Pack gzipped library using the exact dist/warehouse.js / hydro.js spec
# =====================================================================
index = json.dumps(models, separators=(',', ':')).encode()
index += b' ' * (-len(index) % 4)
out_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'wilds.bin.gz'))
os.makedirs(os.path.dirname(out_path), exist_ok=True)
with open(out_path, 'wb') as out_f:
    out_f.write(gzip.compress(struct.pack('<I', len(index)) + index + buf, compresslevel=8, mtime=0))
print(f'Wrote {out_path} ({os.path.getsize(out_path)} bytes, {len(buf)} raw bytes, {len(models)} models)')

if USE_BLENDER:
    blend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'Wilds.blend'))
    bpy.ops.wm.save_as_mainfile(filepath=blend_path, compress=True)
    print(f'Saved editable Blender library: {blend_path}')
