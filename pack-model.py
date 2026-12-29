"""Pack Pollen Robotics robot_walk visuals in Three.js coordinates (mm).
uv run --with trimesh --with scipy --with fast-simplification pack-model.py /path/to/microduck_rl
"""
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.spatial.transform import Rotation
import trimesh

source = Path(sys.argv[1]) / 'src/mjlab_microduck/robot/microduck'
xml = ET.parse(source / 'robot_walk.xml')
parts, meshes, joints = [], {}, []
data = bytearray()


def vec(node, key, default='0 0 0'):
    return np.fromstring(node.get(key, default), sep=' ')


def transform(node, p, r):
    q = vec(node, 'quat', '1 0 0 0')
    return p + r @ vec(node, 'pos') * 1000, r @ Rotation.from_quat(np.roll(q, -1)).as_matrix()


def walk(body, parent, pos, rot):
    p, r = transform(body, pos, rot)
    joint = body.find('joint')
    name = 'base' if joint is None else joint.get('name')
    axis = r[:, 2]
    joints.append([name, parent, p.round(4).tolist(), axis.round(5).tolist()])
    assert joint is None or joint.get('axis') == '0 0 1'
    for geom in body.findall("geom[@class='visual']"):
        key = geom.get('mesh')
        if key not in meshes:
            mesh = trimesh.load(source / 'assets' / (key + '.stl'))
            mesh.apply_scale(1000)
            if len(mesh.faces) > 5200:
                mesh = mesh.simplify_quadric_decimation(face_count=5200)
            assert len(mesh.vertices) < 65536
            meshes[key] = [len(data), len(mesh.vertices), mesh.faces.size]
            data.extend(mesh.vertices.astype('<f4').tobytes())
            data.extend(mesh.faces.astype('<u2').tobytes())
            data.extend(bytes(-len(data) % 4))
        offset, matrix = transform(geom, p, r)
        parts.append([key, name, offset.round(5).tolist(), Rotation.from_matrix(matrix).as_quat().round(7).tolist()])
    for child in body.findall('body'):
        walk(child, name, p, r)


walk(xml.find('worldbody/body'), None, np.zeros(3), np.array([[0, 1, 0], [0, 0, 1], [1, 0, 0]]))
header = json.dumps(dict(credit='Pollen Robotics https://github.com/pollen-robotics/microduck_rl simplified and converted CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/', joints=joints, meshes=meshes, parts=parts)).encode()
header += b' ' * (-len(header) % 4)
Path('docs/microduck.bin').write_bytes(len(header).to_bytes(4, 'little') + header + data)
