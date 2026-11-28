"""Export the finished workshop and its original edges for the website."""
import bpy
import json
import math
import sys
from mathutils import Quaternion
from pathlib import Path

source = Path(sys.argv[sys.argv.index('--') + 1])
output = Path('model-preparation')
output.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
scene = bpy.context.scene
if not scene.camera or scene.camera.data.type != 'PERSP':
    raise RuntimeError('The workshop needs an interior perspective camera')

# Keep renderable objects. Collision proxies belong only to the Blender project.
for obj in scene.objects:
    if obj.hide_render or obj.name.startswith('COL_'):
        obj.hide_set(True)

# glTF stores point and spot lights. Area lights need their own export metadata.
to_gltf = Quaternion((1, 0, 0), -math.pi / 2)
area_lights = []
for obj in scene.objects:
    if obj.type != 'LIGHT' or obj.data.type != 'AREA' or not obj.visible_get():
        continue
    lamp = obj.data
    position, rotation, scale = obj.matrix_world.decompose()
    rotation = to_gltf @ rotation
    width = abs(lamp.size * scale.x)
    height = abs((lamp.size_y if lamp.shape in {'RECTANGLE', 'ELLIPSE'} else lamp.size) * scale.y)
    power = lamp.energy * 2 ** lamp.exposure
    if not lamp.normalize:
        power *= lamp.area(matrix_world=obj.matrix_world)
    if lamp.shape in {'DISK', 'ELLIPSE'}:
        # Match the luminous area when representing it as a rectangle.
        width *= math.sqrt(math.pi / 4)
        height *= math.sqrt(math.pi / 4)
    area_lights.append({
        'name': obj.name, 'position': list(to_gltf @ position),
        'rotation': [rotation.x, rotation.y, rotation.z, rotation.w],
        'color': list(lamp.color), 'power': power, 'width': width, 'height': height,
    })
metadata = bpy.data.objects.new('Workshop web lights', None)
scene.collection.objects.link(metadata)
metadata['areaLights'] = json.dumps(area_lights)

points = []
for obj in scene.objects:
    if obj.type != 'MESH' or not obj.visible_get():
        continue
    for edge in obj.data.edges:
        for index in edge.vertices:
            v = obj.matrix_world @ obj.data.vertices[index].co
            points.extend([round(v.x, 6), round(v.z, 6), round(-v.y, 6)])
(output / 'full-scene.edges.json').write_text(json.dumps(points, separators=(',', ':')), encoding='utf-8')
bpy.ops.export_scene.gltf(
    filepath=str((output / 'full-scene.glb').resolve()),
    export_format='GLB', use_visible=True, export_apply=True,
    export_animations=False, export_cameras=True, export_lights=True,
    export_extras=True, export_import_convert_lighting_mode='COMPAT',
)
