"""Builds the 3D files of the Monitor Phone Mount from its four STL parts.

python3 scripts/build_phone_mount.py BOLT.stl KNOB.stl CLAMP.stl CRADLE.stl OUT_DIR

Writes OUT_DIR/model.glb (four parts and one "Take apart" animation) and
OUT_DIR/monitor-phone-mount-stl.zip (the four parts as binary STL files).

Assembly frame, in mm: x points to the back of the monitor, y points up, z points along the hinge.
The clamp STL is already in this frame. Its hinge hole is at x=24, y=16.
"""
import json
import math
import os
import struct
import sys
import zipfile

ORANGE = [0.72, 0.145, 0.012, 1.0]  # linear RGB
HINGE = (24.0, 16.0)
PITCH = 3.5          # mm of travel for each knob turn, right-hand thread
KNOB_PHASE = 105.0   # degrees, the thread of the knob then fits the thread of the bolt
CENTER = (20.7, 9.5, 31.0)  # centre of the assembled model, becomes the glTF origin
CREASE = math.cos(math.radians(35))  # edges sharper than this stay hard


def read_stl(path):
    data = open(path, "rb").read()
    if len(data) > 84 and len(data) == 84 + 50 * struct.unpack_from("<I", data, 80)[0]:
        rows = struct.iter_unpack("<12fH", data[84:])
        return [(r[3:6], r[6:9], r[9:12]) for r in rows]
    points = [tuple(map(float, line.split()[1:4])) for line in data.decode().splitlines() if line.strip().startswith("vertex")]
    return [tuple(points[i:i + 3]) for i in range(0, len(points), 3)]


def normal(a, b, c):
    u = [b[i] - a[i] for i in range(3)]
    v = [c[i] - a[i] for i in range(3)]
    return (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])


def unit(v):
    length = math.sqrt(sum(x * x for x in v))
    return tuple(x / length for x in v) if length else (0.0, 0.0, 0.0)


def binary_stl(triangles):
    out = [b"Monitor Phone Mount, Ahmet Korkmaz".ljust(80, b"\0"), struct.pack("<I", len(triangles))]
    for t in triangles:
        out.append(struct.pack("<12fH", *unit(normal(*t)), *t[0], *t[1], *t[2], 0))
    return b"".join(out)


def place(triangles, move):
    """Moves a part into the assembly, then to glTF axes (m, y up, front of the monitor at +z)."""
    def convert(p):
        x, y, z = (a - c for a, c in zip(move(p), CENTER))
        return (z * 0.001, y * 0.001, -x * 0.001)
    return [tuple(convert(p) for p in t) for t in triangles]


def mesh(triangles):
    """Returns vertices, normals and indices. Curved faces get smooth normals, sharp edges stay hard."""
    raw = [normal(*t) for t in triangles]
    units = [unit(n) for n in raw]
    key = lambda p: tuple(round(x * 1e6) for x in p)
    around = {}
    for i, t in enumerate(triangles):
        for p in t:
            around.setdefault(key(p), []).append(i)
    index, positions, normals, indices = {}, [], [], []
    for i, t in enumerate(triangles):
        if len({key(p) for p in t}) < 3:
            continue
        for p in t:
            total = [0.0, 0.0, 0.0]
            for j in around[key(p)]:
                if sum(a * b for a, b in zip(units[i], units[j])) >= CREASE:
                    total = [a + b for a, b in zip(total, raw[j])]
            n = unit(total) if any(total) else units[i]
            k = (key(p), tuple(round(x * 200) for x in n))
            if k not in index:
                index[k] = len(positions)
                positions.append(p)
                normals.append(n)
            indices.append(index[k])
    return positions, normals, indices


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


bolt, knob, clamp, cradle = (read_stl(p) for p in sys.argv[1:5])
out_dir = sys.argv[5]
hx, hy = HINGE
phase = math.radians(KNOB_PHASE)
parts = [
    # The bolt lies on its cut side in the STL. Its axis is at z=3.2 and points to -y.
    ("Bolt", bolt, lambda p: (p[0] + hx, p[2] - 3.2 + hy, -p[1])),
    ("Knob", knob, lambda p: (p[0] * math.cos(phase) - p[1] * math.sin(phase) + hx,
                              p[0] * math.sin(phase) + p[1] * math.cos(phase) + hy, p[2] + 50)),
    ("Monitor clamp", clamp, lambda p: p),
    # The cradle prints upside down. A half turn around x puts its arms up.
    ("Phone cradle", cradle, lambda p: (p[0] + hx, hy - p[1], 50 - p[2])),
]

# Animation, 3 s: the knob unscrews, the bolt slides out, the cradle lifts off.
FRAMES, LENGTH = 90, 3.0
UNSCREW = 12.6  # mm, the thread is then free
times = [LENGTH * i / FRAMES for i in range(FRAMES + 1)]
hinge_y = (hy - CENTER[1]) * 0.001
hinge_z = -(hx - CENTER[0]) * 0.001
moves = {name: [] for name in ("Bolt", "Knob", "Phone cradle")}
turns = []
for t in times:
    screw = UNSCREW * ease(t / 1.5)
    angle = 2 * math.pi * screw / PITCH
    moves["Knob"].append(((screw + 24 * ease((t - 1.4) / 0.8)) * 0.001, hinge_y, hinge_z))
    turns.append((math.sin(angle / 2), 0.0, 0.0, math.cos(angle / 2)))
    moves["Bolt"].append((-76 * ease((t - 1.3) / 1.1) * 0.001, 0.0, 0.0))
    moves["Phone cradle"].append((0.0, 26 * ease((t - 2.2) / 0.8) * 0.001, 0.0))

binary, views, accessors = bytearray(), [], []


def add(fmt, rows, kind, component, target=None):
    flat = [x for r in rows for x in r]
    width = len(rows[0])
    while len(binary) % 4:
        binary.append(0)
    view = {"buffer": 0, "byteOffset": len(binary), "byteLength": struct.calcsize(fmt) * len(flat)}
    if target:
        view["target"] = target
    binary.extend(struct.pack(f"<{len(flat)}{fmt}", *flat))
    views.append(view)
    accessor = {"bufferView": len(views) - 1, "componentType": component, "count": len(rows), "type": kind}
    if fmt == "f":
        stored = [struct.unpack("<f", struct.pack("<f", x))[0] for x in flat]
        accessor["min"] = [min(stored[i::width]) for i in range(width)]
        accessor["max"] = [max(stored[i::width]) for i in range(width)]
    accessors.append(accessor)
    return len(accessors) - 1


nodes, meshes = [], []
for name, triangles, move in parts:
    points, normals, indices = mesh(place(triangles, move))
    node = {"name": name, "mesh": len(meshes)}
    if name == "Knob":  # the knob turns around the hinge, so its origin is on the hinge
        points = [(x, y - hinge_y, z - hinge_z) for x, y, z in points]
        node["translation"] = [0.0, hinge_y, hinge_z]
    nodes.append(node)
    meshes.append({"name": name, "primitives": [{
        "attributes": {"POSITION": add("f", points, "VEC3", 5126, 34962), "NORMAL": add("f", normals, "VEC3", 5126, 34962)},
        "indices": add("H", [(i,) for i in indices], "SCALAR", 5123, 34963),
        "material": 0,
    }]})
    print(f"{name}: {len(indices) // 3} triangles, {len(points)} vertices")

clock = add("f", [(t,) for t in times], "SCALAR", 5126)
tracks = [(name, "translation", add("f", rows, "VEC3", 5126)) for name, rows in moves.items()]
tracks.append(("Knob", "rotation", add("f", turns, "VEC4", 5126)))
names = [n["name"] for n in nodes]
gltf = {
    "asset": {"version": "2.0", "generator": "build_phone_mount.py"},
    "scene": 0,
    "scenes": [{"nodes": list(range(len(nodes)))}],
    "nodes": nodes,
    "meshes": meshes,
    "materials": [{"name": "Orange PLA", "pbrMetallicRoughness": {"baseColorFactor": ORANGE, "metallicFactor": 0.0, "roughnessFactor": 0.55}}],
    "animations": [{
        "name": "Take apart",
        "samplers": [{"input": clock, "output": a, "interpolation": "LINEAR"} for _, _, a in tracks],
        "channels": [{"sampler": i, "target": {"node": names.index(n), "path": p}} for i, (n, p, _) in enumerate(tracks)],
    }],
    "buffers": [{"byteLength": len(binary)}],
    "bufferViews": views,
    "accessors": accessors,
}
while len(binary) % 4:
    binary.append(0)
gltf["buffers"][0]["byteLength"] = len(binary)
text = json.dumps(gltf, separators=(",", ":")).encode()
text += b" " * (-len(text) % 4)
os.makedirs(out_dir, exist_ok=True)
with open(os.path.join(out_dir, "model.glb"), "wb") as out:
    out.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(text) + 8 + len(binary)))
    out.write(struct.pack("<II", len(text), 0x4E4F534A) + text)
    out.write(struct.pack("<II", len(binary), 0x004E4942) + binary)

with zipfile.ZipFile(os.path.join(out_dir, "monitor-phone-mount-stl.zip"), "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for file, triangles in zip(("1-bolt", "2-knob", "3-monitor-clamp", "4-phone-cradle"), (bolt, knob, clamp, cradle)):
        z.writestr(zipfile.ZipInfo(f"{file}.stl", (2026, 12, 25, 0, 0, 0)), binary_stl(triangles), zipfile.ZIP_DEFLATED, 9)
