"""Import base models or --wardrobe outfits into an editable Blender scene. Run in background only."""
from pathlib import Path
from math import pi
from sys import argv

import bpy
from mathutils import Euler

ASSETS = Path(__file__).resolve().parents[1] / 'assets/characters'
if not bpy.app.background:
    raise RuntimeError('Run from a fresh background Blender instance')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 60
scene.frame_start = 0
scene.frame_end = 359
wardrobe = '--wardrobe' in argv
starter = ['starter-male', 'starter-female']
names = ['minh', 'an', 'hai', 'navigator', 'scout', *starter] if wardrobe else ['male', 'female']
for index, name in enumerate(names):
    x = (index - (len(names) - 1) / 2) * .74
    path = ASSETS / 'outfits' / f'{name}.glb' if wardrobe else ASSETS / f'base-{name}.glb'
    before = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    group = bpy.data.collections.new(name)
    scene.collection.children.link(group)
    rig, = [o for o in set(scene.objects) - before if o.type == 'ARMATURE']
    objects = {rig, *rig.children_recursive}
    assert len(rig.pose.bones) == 55
    assert len([o for o in objects if o.parent_type == 'BONE']) == 14
    # The 4.0 importer creates a helper sphere for the joints. Use sticks instead.
    for bone in rig.pose.bones:
        bone.custom_shape = None
    for helper in set(scene.objects) - before - objects:
        if helper.name.startswith('Icosphere'):
            bpy.data.objects.remove(helper, do_unlink=True)
    rig.data.display_type = 'STICK'
    rig.show_in_front = True
    rig.location.x = x
    for obj in objects:
        for original in list(obj.users_collection):
            original.objects.unlink(obj)
        group.objects.link(obj)
        obj.name = name + '_' + obj.name
        if obj.type == 'EMPTY':
            obj.empty_display_size = .022
        if obj.type == 'MESH':
            assert obj.find_armature() == rig and obj.data.color_attributes
            obj.data.color_attributes.active_color_index = 0
    actions = {track.name: track.strips[0].action for track in rig.animation_data.nla_tracks}
    assert set(actions) == {'Idle', 'Walk', 'Build'}
    rig.animation_data.action = None
    for track in rig.animation_data.nla_tracks:
        track.mute = True
    expected_frames = {'Idle': 360, 'Walk': 48, 'Build': 144}
    for label, action in actions.items():
        action.name = name + '_' + label
        assert abs(action.frame_range[1] - expected_frames[label]) < .01
    for bone in rig.pose.bones:
        bone.matrix_basis.identity()
    # Exercise the actual armature modifier, then restore the neutral pose.
    body = group.objects[name + '_Body']
    def positions():
        deps = bpy.context.evaluated_depsgraph_get()
        return [v.co.copy() for v in body.evaluated_get(deps).data.vertices]
    rest = positions()
    bone = rig.pose.bones['LeftForearm']
    bone.rotation_mode = 'XYZ'
    bone.rotation_euler.x = .75
    assert max((a - b).length for a, b in zip(rest, positions())) > .05
    bone.rotation_euler.x = 0
    assert max((a - b).length for a, b in zip(rest, positions())) < 1e-5
    bone.rotation_mode = 'QUATERNION'
    for label, joint in [('Walk', 'LeftThigh'), ('Idle', 'Head'), ('Build', 'RightUpperArm')]:
        rig.animation_data.action = actions[label]
        scene.frame_set(0)
        start = rig.pose.bones[joint].rotation_quaternion.copy()
        scene.frame_set(int(actions[label].frame_range[1] / 4))
        assert start.rotation_difference(rig.pose.bones[joint].rotation_quaternion).angle > .02
    scene.frame_set(0)
    print(name, 'rig and all three actions verified')
    if wardrobe:
        layers = [obj for obj in objects if '_Wear_' in obj.name]
        assert all(any('_Wear_' + slot + '_' in obj.name for obj in layers)
                   for slot in (['top', 'bottom'] if name in starter else ['top', 'bottom', 'boots']))
        if name in starter:
            assert len(layers) == 2  # deliberately barefoot and without accessories
        assert all(obj.find_armature() == rig for obj in layers)
if not wardrobe:
    assert len(scene.objects) == 2 * (1 + 4 + 14)
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active = scene.objects[names[0] + '_Avatar']
bpy.context.view_layer.objects.active.select_set(True)
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        view = area.spaces.active
        view.shading.color_type = 'VERTEX'
        view.shading.light = 'STUDIO'
        view.overlay.show_overlays = False
        view.region_3d.view_distance = 5.25 if wardrobe else 2.2
        view.region_3d.view_location = (0, 0, .64)
        view.region_3d.view_rotation = Euler((pi / 2, 0, 0)).to_quaternion()
        view.region_3d.view_perspective = 'ORTHO'
bpy.context.preferences.filepaths.save_version = 0
output = 'wardrobe.blend' if wardrobe else 'survivors.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(ASSETS / output), compress=True)
