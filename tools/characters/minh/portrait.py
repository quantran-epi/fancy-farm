"""Rebuild the transparent profile illustration with the source studio lights."""
from pathlib import Path
import sys

import bpy
from mathutils import Vector

dest = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
bpy.ops.wm.open_mainfile(filepath=str(Path(__file__).with_name('Minh.blend')),
                         load_ui=False, use_scripts=False)
scene = bpy.context.scene
# Keep the original hands, straps and lighting. Exclude the yard behind him.
for obj in scene.objects:
    if obj.type == 'MESH' and not obj.parent:
        obj.hide_render = True
cam = scene.camera
cam.location = (-.79, -5.2, 2.04)
cam.rotation_euler = (Vector((0,0,1.33))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens = 152
cam.data.dof.use_dof = False
for light in scene.objects:
    if light.name.startswith('Skylight'):
        light.data.energy *= 2
scene.cycles.samples = 128
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.resolution_x = 480
scene.render.resolution_y = 544
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 94
scene.render.filepath = str(dest/'minh.webp')
bpy.ops.render.render(write_still=True)
