"""Sculpt the JessicAI bust for Roadshow. Standalone geometry, no image textures.
Use bpy 4.5 with OUT set to an empty output directory.
EXPORT=1 WIDTH=480 FIRST=1 LAST=16 SAMPLES=18 python jessicai.py
Compress portrait.glb with gltfpack -cc -ke -si 0.43 -se 0.001 for jessicai.glb.
Rebuild the matching poster and touch frames with design-lab/portrait.html.
"""

import os
from math import cos, exp, pi, sin, sqrt

from model import Vector, b, group, light, mat, out, put, render, sc, steel

sc.frame_end = 16
sc.world.color = (0.46, 0.414, 0.42)
head = group("Jessica")
portrait = group("Collar")
skin_tint = (0.825, 0.421, 0.294)
skin = mat("Apricot porcelain", skin_tint, 0, 0.49)
complexion = mat("Cheek tint", (1, 1, 1), 0, 0.48)
tree = complexion.node_tree
tone = tree.nodes.new("ShaderNodeVertexColor")
tone.layer_name = "Color"
tree.links.new(tone.outputs["Color"], tree.nodes.get("Principled BSDF").inputs["Base Color"])
ear = mat("Flush", (0.65, 0.217, 0.163), 0, 0.58)
lip = mat("Rose", (0.60, 0.121, 0.125), 0, 0.42)
lower = mat("Petal", (0.81, 0.223, 0.206), 0, 0.39)
mouth = mat("Smile", (0.106, 0.012, 0.018), 0, 0.6)
enamel = mat("Ivory", (0.98, 0.94, 0.887), 0, 0.36)
sclera = mat("Pearl", (0.94, 0.927, 0.907), 0, 0.29)
pupil = mat("Pupil", (0.003, 0.006, 0.012), 0, 0.26)
iris = mat("Sea glass", (0.034, 0.237, 0.257), 0, 0.28)
iris2 = mat("Limbal ring", (0.01, 0.034, 0.045), 0, 0.29)
shine = mat("Glint", (1, 0.995, 0.97), 0, 0.145, glow=0.8)
lash = mat("Espresso", (0.045, 0.012, 0.01), 0, 0.47)
brow = mat("Soft sable", (0.154, 0.056, 0.028), 0, 0.53)
hair = mat("Chestnut", (0.119, 0.031, 0.011), 0, 0.38)
lock = mat("Burnished copper", (0.199, 0.055, 0.019), 0, 0.365)
sienna = mat("Sienna", (0.261, 0.086, 0.029), 0, 0.375)
glint = mat("Amber", (0.327, 0.122, 0.04), 0, 0.34)
coat = mat("Midnight", (0.009, 0.019, 0.044), 0, 0.58)
piping = mat("Binding", (0.031, 0.052, 0.095), 0, 0.46)
shirt = mat("Cornflower", (0.185, 0.405, 0.657), 0, 0.63)
trim = mat("Rib", (0.123, 0.273, 0.512), 0, 0.57)


def surface(name, mt, nu, nv, point, wrap=False, parent=head, reverse=False, tint=None):
    verts = [point(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + int(not wrap))]
    width = nu + int(not wrap)
    faces = []
    for j in range(nv):
        for i in range(nu):
            a = j * width + i
            c = j * width + (i + 1) % width
            face = (a, c, c + width, a + width)
            faces.append(face[::-1] if reverse else face)
    data = b.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    if tint:
        attr = data.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
        for t, v in zip(attr.data, verts):
            t.color = (*tint(*v), 1)
        data.color_attributes.render_color_index = 0
    for f in data.polygons:
        f.use_smooth = True
    o = put(b.data.objects.new(name, data), parent, (0, 0, 0), name)
    data.materials.append(mt)
    return o


def expression(obj, name):
    obj.shape_key_add(name="Basis")
    return obj.shape_key_add(name=name, from_mix=False).data


def ball(name, mt, pos, dims, p=head):
    b.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16)
    o = b.context.object
    o.name = name
    o.parent = p
    o.location = pos
    o.scale = dims
    o.data.materials.append(mt)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def sample(knots, x):
    i = min(len(knots) - 2, next((j for j in range(len(knots) - 1) if knots[j + 1][0] >= x), len(knots) - 2))
    a, b, c, d = [knots[max(0, min(len(knots) - 1, i + k))] for k in (-1, 0, 1, 2)]
    dx = c[0] - b[0]
    t = max(0, min(1, (x - b[0]) / dx))
    return tuple(
        b[k]
        + t * t * (3 - 2 * t) * (c[k] - b[k])
        + dx * t * (1 - t) * ((1 - t) * (c[k] - a[k]) / (c[0] - a[0]) - t * (d[k] - b[k]) / (d[0] - b[0]))
        for k in range(1, len(a))
    )


def stroke(name, mt, ctrl, aspect=1, p=head, n=30, sides=10, orient=(0, 1, 0)):
    knots = [(i, *c) for i, c in enumerate(ctrl)]

    def params(k):
        return sample(knots, k * (len(knots) - 1))

    def section(t):
        *xyz, r = params(t)
        diff = (Vector(params(t + 0.0001)[:3]) - Vector(params(t - 0.0001)[:3])).normalized()
        u = diff.cross(Vector(orient)).normalized()
        return Vector(xyz), u * r, diff.cross(u) * r * aspect

    spans = [section(j / n) for j in range(n + 1)]

    def tube(u, v):
        pos, y, z = spans[round(v * n)]
        return pos + y * cos(2 * pi * u) + z * sin(2 * pi * u)

    return surface(name, mt, sides, n, tube, True, p)


# Rings follow the jaw, cheekbones, forehead and crown. The front gets local relief.
profile = [
    (-1.15, 0.01, 0.423, -0.401),
    (-1.108, 0.308, 0.678, -0.196),
    (-0.985, 0.552, 0.818, 0.166),
    (-0.82, 0.705, 0.878, 0.469),
    (-0.58, 0.872, 0.925, 0.797),
    (-0.305, 0.971, 0.95, 1.005),
    (-0.075, 1, 0.942, 1.09),
    (0.23, 1.005, 0.958, 1.112),
    (0.6, 0.967, 0.94, 1.07),
    (0.89, 0.853, 0.837, 0.968),
    (1.105, 0.674, 0.641, 0.744),
    (1.28, 0.387, 0.35, 0.46),
    (1.36, 0.005, 0.01, 0.037),
]


def bulge(x, z):
    x = abs(x)

    def g(u, w, v, h):
        return exp(-(((x - u) / w) ** 2) - ((z - v) / h) ** 2)

    return (
        0.136 * g(0.586, 0.29, -0.258, 0.235)
        - 0.09 * g(0.367, 0.288, 0.025, 0.143)
        + 0.049 * g(0.389, 0.31, 0.242, 0.133)
        + 0.054 * g(0.125, 0.426, -0.56, 0.24)
        + 0.178 * g(0, 0.101, -0.149, 0.335)
        + 0.217 * g(0, 0.166, -0.312, 0.117)
        + 0.121 * g(0.148, 0.078, -0.346, 0.073)
        - 0.04 * g(0.115, 0.043, -0.384, 0.026)
        + 0.056 * g(0, 0.258, -0.947, 0.114)
        - 0.053 * g(0.467, 0.052, -0.495, 0.098)
        - 0.035 * g(0.459 + 0.641 * (z + 0.5), 0.046, -0.442, 0.124)
    )


def face(x, z):
    w, f, back = sample(profile, z)
    return -(f - back) / 2 - (f + back) / 2 * sqrt(max(0, 1 - (x / w) ** 2)) - bulge(x, z)


def skull(u, v):
    z = -1.15 + 2.51 * v
    w, f, back = sample(profile, z)
    x = w * sin(2 * pi * u)
    a = cos(2 * pi * u)
    return x, -(f - back) / 2 - (f + back) * a / 2 - bulge(x, z) * min(1, max(0, a * 3)), z


def blush(x, y, z):
    warm = 0.47 * exp(-(((abs(x) - 0.59) / 0.26) ** 2) - ((z + 0.304) / 0.16) ** 2) + 0.303 * exp(
        -((x / 0.19) ** 2) - ((z + 0.33) / 0.13) ** 2
    )
    shade = 0.18 * exp(-(((abs(x) - 0.38) / 0.28) ** 2) - ((z - 0.08) / 0.15) ** 2)
    return tuple(c * (1 - shade) for c in (0.825 + 0.126 * warm, 0.421 - 0.373 * warm, 0.294 - 0.189 * warm))


surface("Face", complexion, 176, 127, skull, True, tint=blush)
for s in (-1, 1):
    ball("Ear", skin, (s * 0.991, -0.02, -0.166), (0.166, 0.143, 0.275)).rotation_euler.y = s * 0.13
    ball("Inner ear", ear, (s * 1.054, -0.137, -0.157), (0.068, 0.029, 0.151))
    ball("Lobe", skin, (s * 1.026, -0.13, -0.276), (0.065, 0.036, 0.093))
    ball("Stud", steel, (s * 1.039, -0.155, -0.338), (0.041, 0.039, 0.041))
    x = s * 0.11
    ball("Nostril", ear, (x, face(x, -0.39), -0.39), (0.036, 0.01, 0.016)).rotation_euler.y = -s * 0.18
    cx = 0.35

    def eye(u, s=s, cx=cx):
        f = 1 - u * u
        z = 0.011 + 0.02 * u
        return s * (cx + 0.228 * u), z + 0.107 * f**0.76, z - 0.075 * f**0.77

    def eyey(x, z, cx=cx):
        return (
            face(x, z)
            - 0.017
            - 0.102 * max(0, 1 - ((abs(x) - cx) / 0.228) ** 2 - ((z - 0.023) / 0.153) ** 2) ** 0.81
        )

    def white(u, v):
        x, top, bot = eye(2 * u - 1)
        z = bot + (top - bot) * v
        return x, eyey(x, z), z

    surface("Eye", sclera, 36, 15, white, reverse=s < 0)
    for mt, r, depth in [(iris2, 0.111, 0.006), (iris, 0.096, 0.01), (pupil, 0.065, 0.014)]:

        def disc(u, v, s=s, cx=cx, r=r, depth=depth):
            x = s * (cx - 0.018 + r * (2 * u - 1))
            h = r * sqrt(max(0, 1 - (u * 2 - 1) ** 2))
            _, top, bot = eye((abs(x) - cx) / 0.228)
            lo = max(0.026 - h, bot + 0.001)
            z = lo + v * (min(top - 0.002, 0.026 + h) - lo)
            return x, eyey(x, z) - depth, z

        surface("Iris", mt, 30, 12, disc, reverse=s < 0)
    for xo, z, r in [(-0.032, 0.061, 0.024), (0.026, -0.007, 0.01)]:
        x = s * (cx - 0.018) + xo
        ball("Catch light", shine, (x, eyey(x, z) - 0.018, z), (r, r * 0.52, r))
    for index, mt in [(1, lash), (2, ear)]:
        path = []
        for i in range(13):
            u = i / 6 - 1
            x, top, bot = eye(u)
            z = top if index == 1 else bot
            r = 0.003 + (0.017 if index == 1 else 0.008) * (1 - u * u) ** 0.51 * (1 + 0.43 * u)
            path.append((x, eyey(x, z) - 0.008, z, r))
        if index == 1:
            path[-1] = (*path[-1][:3], 0.013)
            path.append((s * 0.642, face(s * 0.642, 0.067) - 0.039, 0.067, 0.001))
        # The lashes travel over the cornea. Most of the travel is in the upper lid.
        def closed(x):
            u = (abs(x) - cx) / 0.228
            return 0.011 + 0.02 * u - 0.036 * max(0, 1 - u * u)

        lid = stroke("Lid", mt, path, 0.84)
        for point in expression(lid, "Blink"):
            x, y, z = point.co
            u = min(1, max(-1, (abs(x) - cx) / 0.228))
            _, top, bot = eye(u)
            f = 1 - u * u
            point.co.z += closed(x) - (top if index == 1 else bot)
            point.co.y += eyey(x, closed(x)) - eyey(x, z) - 0.055 * f

        # Skin slides over the stationary iris and catchlights instead of scaling the eyeball.
        def fold(u, v, shut=False):
            x, top, bot = eye(u * 2 - 1)
            f = 4 * u * (1 - u)
            edge = top if index == 1 else bot
            direction = 1 if index == 1 else -1
            rim = closed(x) - direction * 0.004 * f if shut else edge
            z = rim + (edge + direction * (0.085 if index == 1 else 0.038) * f - rim) * v
            y = eyey(x, z) - (0.055 * f if shut else 0.003)
            return x, y + v**3 * (face(x, z) + 0.012 - y), z

        flap = surface("Eyelid", skin, 36, 10, fold, reverse=(s < 0) != (index == 2))
        for i, point in enumerate(expression(flap, "Blink")):
            point.co = fold((i % 37) / 36, (i // 37) / 10, True)

    controls = [
        (0.153, 0.255, 0.006),
        (0.209, 0.293, 0.031),
        (0.341, 0.332, 0.041),
        (0.461, 0.332, 0.038),
        (0.57, 0.302, 0.024),
        (0.685, 0.239, 0.001),
    ]
    eyebrow = stroke("Brow", brow, [(s * x, face(x, z) - 0.016, z - 0.035, r * 0.87) for x, z, r in controls], 0.55)

    for point in expression(eyebrow, "Smile"):
        x, y, z = point.co
        lift = (0.065 if s > 0 else 0.043) * (1 - abs(x))
        point.co.y += face(x, z + lift) - face(x, z)
        point.co.z += lift


def smile(u):
    amt = 1 - u * u
    return 0.453 * u, -0.482 - 0.056 * amt - 0.007 * exp(-((u / 0.19) ** 2)), -0.482 - 0.205 * amt**1.17


for kind, mt in [("mouth", mouth), ("teeth", enamel), ("lip", lip), ("lower", lower)]:

    def grin(u, v, wide=False, kind=kind):
        t = (2 * u - 1) * (0.851 if kind == "teeth" else 1)
        x, upper, bottom = smile(t)
        f = 1 - t * t
        if kind == "mouth":
            z = bottom + v * (upper - bottom)
            bump = 0.013
        elif kind == "teeth":
            lo = (
                upper
                - 0.104 * max(0.0, 1 - (t / 0.864) ** 2) ** 0.59
                + 0.008 * (0.5 + 0.5 * cos(8 * pi * t / 0.86)) ** 3
            )
            z = lo + (upper + 0.003 - lo) * v
            bump = 0.027 + 0.004 * sin(v * pi)
        elif kind == "lip":
            z = upper + v * (0.037 + 0.011 * exp(-(((abs(t) - 0.22) / 0.14) ** 2))) * f**0.66
            bump = 0.004 + 0.052 * f**0.65 * (cos((v - 0.28) * 2.16))
        else:
            z = bottom - (1 - v) * 0.066 * f**0.75
            bump = 0.003 + 0.067 * f**0.54 * cos((v - 0.65) * 2.35)
        # Keep the lip volume as the mouth relaxes and the teeth recede.
        if not wide:
            x *= 0.935
            line = -0.526 - 0.078 * f + 0.013 * t
            if kind == "lip":
                z = line + (z - upper)
            elif kind == "lower":
                z = line + (z - bottom) - 0.008 * f
            else:
                z = line + (z - upper) * 0.05
                bump *= 0.1
        return x, face(x, z) - bump, z

    lips = surface(kind, mt, 60, 10, grin)
    for i, point in enumerate(expression(lips, "Smile")):
        point.co = grin((i % 61) / 60, (i // 61) / 10, True)


# Swept part and layers returning to the twist at the nape.
def crown(u, v):
    angle = 2 * pi * u
    front = cos(angle)
    edge = sample(
        [
            (-1, -0.82),
            (-0.38, -0.575),
            (0.0, -0.245),
            (0.25, 0.106),
            (0.48, 0.414),
            (0.69, 0.676),
            (0.88, 0.871),
            (1, 0.953),
        ],
        front,
    )[0]
    edge -= 0.245 * sin(angle) * max(0, front)
    z = edge + (1.49 - edge) * v
    w, f, back = sample(profile, min(1.36, (z - 0.073) * 0.959))
    return (w * 1.078 * sin(angle), -0.5 * (f - back) + 0.018 - 0.5 * (f + back) * front * 1.081, z)


surface("Hairline", hair, 94, 36, crown, True)
ball("Twist", hair, (0.332, 0.965, -0.391), (0.699, 0.553, 0.582))
for i in range(5):
    arc = []
    for j in range(11):
        a = 2 * pi * j / 10 + pi / 2
        arc.append(
            (
                0.332 + 0.625 * cos(a),
                0.81 + i * 0.119 + 0.08 * cos(a),
                -0.39 + 0.502 * sin(a),
                0.002 if j in (0, 10) else 0.089,
            )
        )
    stroke("Chignon", lock, arc, n=40)
# Layers have curved, tapered sections. Highlights follow individual ridges.
locks = [
    [
        (-0.75, -0.63, 0.912, 0.019),
        (-0.478, -0.854, 1.04, 0.127),
        (-0.171, -0.877, 1.118, 0.195),
        (0.225, -0.809, 1.001, 0.177),
        (0.58, -0.752, 0.73, 0.147),
        (0.871, -0.566, 0.467, 0.094),
        (1.045, -0.192, 0.292, 0.063),
        (1.093, 0.083, 0.213, 0.042),
        (0.969, 0.539, -0.024, 0.002),
    ],
    [
        (-0.72, -0.587, 1.006, 0.022),
        (-0.428, -0.696, 1.244, 0.098),
        (-0.158, -0.697, 1.306, 0.202),
        (0.33, -0.627, 1.145, 0.186),
        (0.685, -0.562, 0.936, 0.181),
        (0.953, -0.344, 0.606, 0.129),
        (1.06, 0.029, 0.362, 0.085),
        (1.046, 0.369, 0.171, 0.028),
        (0.853, 0.69, -0.039, 0.002),
    ],
    [
        (-0.712, -0.409, 1.042, 0.008),
        (-0.447, -0.506, 1.31, 0.093),
        (-0.094, -0.475, 1.381, 0.155),
        (0.326, -0.39, 1.284, 0.169),
        (0.735, -0.305, 1.038, 0.14),
        (0.961, -0.071, 0.748, 0.122),
        (1.032, 0.258, 0.401, 0.096),
        (0.929, 0.65, 0.099, 0.025),
        (0.722, 0.92, -0.196, 0.001),
    ],
    [
        (-0.593, -0.2, 1.23, 0.003),
        (-0.164, -0.178, 1.446, 0.084),
        (0.267, -0.095, 1.396, 0.125),
        (0.659, -0.005, 1.162, 0.15),
        (0.944, 0.199, 0.803, 0.111),
        (0.970, 0.45, 0.46, 0.08),
        (0.747, 0.855, 0.034, 0.016),
        (0.404, 1.02, -0.188, 0.001),
    ],
    [
        (-0.53, -0.727, 1.04, 0.009),
        (-0.689, -0.721, 0.858, 0.126),
        (-0.858, -0.599, 0.624, 0.132),
        (-0.982, -0.391, 0.393, 0.106),
        (-1.029, -0.088, 0.211, 0.083),
        (-1.012, 0.285, 0.04, 0.046),
        (-0.878, 0.651, -0.187, 0.001),
    ],
    [
        (-0.53, -0.47, 1.195, 0.005),
        (-0.723, -0.514, 1.009, 0.12),
        (-0.928, -0.354, 0.744, 0.144),
        (-1.05, -0.118, 0.431, 0.092),
        (-1.055, 0.231, 0.206, 0.068),
        (-0.925, 0.563, 0.018, 0.044),
        (-0.688, 0.844, -0.259, 0.001),
    ],
    [
        (-0.45, -0.258, 1.331, 0.003),
        (-0.726, -0.207, 1.104, 0.088),
        (-0.933, -0.063, 0.821, 0.115),
        (-1.03, 0.242, 0.491, 0.09),
        (-0.924, 0.579, 0.203, 0.06),
        (-0.668, 0.876, -0.119, 0.02),
        (-0.42, 1.02, -0.303, 0.002),
    ],
]
for i, path in enumerate(locks):
    stroke("Sweep", [lock, sienna, lock, lock, lock, sienna, lock][i], path, 0.97, n=38, sides=16)
    for sign in (1, -1):
        accent = []
        for j, (x, y, z, r) in enumerate(path):
            amt = r * 0.969
            accent.append(
                (
                    x,
                    y - amt * 0.934,
                    z + sign * amt * 0.337,
                    0.001 + r * (0.072 if j and j < len(path) - 1 else 0),
                )
            )
        stroke("Streak", glint if sign == 1 else hair, accent, n=38, sides=6)
for s in (-1, 1):
    stroke(
        "Tuck",
        lock,
        [
            (s * 0.895, -0.518, 0.55, 0.008),
            (s * 0.999, -0.334, 0.276, 0.058),
            (s * 0.991, -0.242, 0.059, 0.041),
            (s * 0.979, -0.196, -0.087, 0.002),
        ],
    )
    stroke(
        "Curl",
        lock,
        [
            (s * 0.99, 0.229, 0.011, 0.01),
            (s * 1.015, 0.26, -0.316, 0.035),
            (s * 0.87, 0.327, -0.568, 0.032),
            (s * 0.816, 0.414, -0.74, 0.016),
            (s * 0.873, 0.435, -0.862, 0.001),
        ],
    )

ball("Neck", skin, (0, 0.019, -1.143), (0.422, 0.415, 0.53), portrait)


def body(u, v):
    w, z, d = sample(
        [
            (0, 1.15, -1.82, 0.52),
            (0.12, 1.23, -1.786, 0.56),
            (0.32, 1.16, -1.599, 0.511),
            (0.64, 0.84, -1.426, 0.451),
            (1, 0.36, -1.294, 0.362),
        ],
        v,
    )
    return w * sin(2 * pi * u), -d * cos(2 * pi * u), z


surface("Tee", shirt, 68, 18, body, True, portrait)
stroke(
    "Neckline",
    trim,
    [
        (
            0.486 * sin(i * pi / 12 + pi),
            -0.487 * cos(i * pi / 12 + pi),
            -1.291 - 0.159 * cos(i * pi / 12 + pi),
            0.035,
        )
        for i in range(25)
    ],
    p=portrait,
    n=48,
)


def jacket(u, v):
    x, y, z = body(0.058 + 0.884 * u, v)
    return x * 1.05, y * 1.099, z + 0.034 * (1 - v)


surface("Jacket", coat, 68, 18, jacket, parent=portrait)
surface(
    "Base",
    coat,
    68,
    6,
    lambda u, v: (1.22 * sin(2 * pi * u) * v, 0.58 * cos(2 * pi * u) * v, -1.815 + 0.031 * v**6),
    True,
    portrait,
    True,
)
for s in (-1, 1):

    def lapel(u, v, s=s):
        x, y, z = jacket(0 if s > 0 else 1, v)
        return x * (1 - 0.12 * u), y + 0.17 * u, z

    surface("Lining", coat, 5, 18, lapel, parent=portrait, reverse=s < 0)
    stroke(
        "Collar",
        coat,
        [
            (s * 0.593, 0.268, -1.11, 0.002),
            (s * 0.627, -0.064, -1.205, 0.134),
            (s * 0.443, -0.318, -1.307, 0.156),
            (s * 0.326, -0.476, -1.601, 0.118),
            (s * 0.315, -0.522, -1.781, 0.041),
        ],
        1.0,
        portrait,
    )
    stroke(
        "Seam",
        piping,
        [
            (s * 0.562, 0.063, -1.081, 0.001),
            (s * 0.534, -0.284, -1.182, 0.022),
            (s * 0.354, -0.426, -1.33, 0.021),
            (s * 0.242, -0.55, -1.588, 0.018),
            (s * 0.288, -0.557, -1.742, 0.002),
        ],
        1,
        portrait,
    )

for frame, angle in [(1, (0.009, -0.038, 0.088)), (8, (0.009, 0.066, 0.129)), (16, (-0.056, 0.071, 0.115))]:
    head.rotation_euler = angle
    head.keyframe_insert("rotation_euler", frame=frame)
light("Key", (-4.1, -5.85, 5.75), (0, 0, 0.2), 538, (1, 0.919, 0.86), 5, 4)
light("Fill", (4.95, -4, 1.36), (0, 0, 0), 210, (0.85, 0.898, 1), 3, 4)
light("Crown", (-3.2, 2.96, 4.94), (0, 0, 0), 847, (1, 0.842, 0.706), 2.9, 3)
light("Rim", (3.7, 2, 2.7), (0, 0, 0.7), 414, (1, 0.84, 0.768), 1.9, 2.5)
camera = put(b.data.objects.new("Portrait", b.data.cameras.new("Portrait")), None, (0, 0, 0), "Portrait")
camera.data.type = "ORTHO"
camera.data.ortho_scale = 4.93
sc.camera = camera
view = Vector((float(os.getenv("SIDE", "0")), -16, 1.1))
camera.location = Vector((0, 0, -0.14)) + view
camera.rotation_euler = (-view).to_track_quat("-Z", "Y").to_euler()

def bake_contact_shadows():
    """Carry soft contact shadows into the live model without a WebGL shadow pass."""
    from mathutils.bvhtree import BVHTree

    meshes = [o for o in sc.objects if o.type == "MESH"]
    points, faces = [], []
    for obj in meshes:
        if obj.name.startswith("Eyelid"):
            continue
        start = len(points)
        points.extend(obj.matrix_world @ v.co for v in obj.data.vertices)
        faces.extend(tuple(start + i for i in face.vertices) for face in obj.data.polygons)
    tree = BVHTree.FromPolygons(points, faces)

    # Cosine-weighted directions on a hemisphere, rotated to each surface normal.
    rays = []
    for i in range(48):
        r = sqrt((i + 0.5) / 48)
        angle = i * 2.399963
        rays.append(Vector((r * cos(angle), r * sin(angle), sqrt(1 - r * r))))
    up = Vector((0, 0, 1))
    for obj in meshes:
        mesh = obj.data
        if obj.name.startswith("Eyelid"):
            continue
        if obj.active_material not in (complexion, skin, hair, lock, sienna, coat, shirt, trim):
            continue
        colors = mesh.color_attributes.get("Color")
        if not colors:
            colors = mesh.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
        normals = obj.matrix_world.to_3x3().inverted().transposed()
        for vertex, color in zip(mesh.vertices, colors.data):
            normal = (normals @ vertex.normal).normalized()
            origin = obj.matrix_world @ vertex.co + normal * 0.004
            rotate = up.rotation_difference(normal)
            obscured = 0
            for ray in rays:
                distance = tree.ray_cast(origin, rotate @ ray, 0.37)[3]
                if distance is not None:
                    obscured += 1 - distance / 0.37
            shade = max(0.26, 1 - 1.7 * obscured / len(rays))
            base = color.color[:3] if obj.active_material == complexion else (1, 1, 1)
            color.color = (*(c * shade for c in base), 1)


render()
if os.getenv("EXPORT"):
    sc.frame_set(1)
    bake_contact_shadows()
    b.ops.export_scene.gltf(
        filepath=str(out / "portrait.glb"),
        export_format="GLB",
        export_cameras=True,
        export_apply=False,
        export_vertex_color="ACTIVE",
        export_animation_mode="SCENE",
        export_frame_range=True,
        export_force_sampling=True,
    )
