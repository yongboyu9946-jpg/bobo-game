"""Review an externally supplied BOBO GLB. Does not confer visual approval.

  blender -b --factory-startup --python v13/tools/character-review.py -- candidate.glb /tmp/bobo-review
"""
import bmesh, bpy, json, math, pathlib, struct, sys
from mathutils import Vector

args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
if len(args) != 2:
    raise SystemExit("Pass a candidate .glb and private output directory after --")
source, out=map(pathlib.Path,args)
with source.open("rb") as f:
    magic, ver, size=struct.unpack("<4sII",f.read(12))
    chunk, kind=struct.unpack("<I4s",f.read(8))
    if magic != b"glTF" or ver != 2 or kind != b"JSON" or size != source.stat().st_size:
        raise SystemExit("Invalid glTF 2.0 binary header")
    raw=json.loads(f.read(chunk))
if any("uri" in x and not x["uri"].startswith("data:") for cat in ("buffers","images") for x in raw.get(cat,[])):
    raise SystemExit("Require self-contained binary/embedded textures")
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source.resolve()))
meshes=[o for o in bpy.context.scene.objects if o.type=="MESH"]
skins=[o for o in bpy.context.scene.objects if o.type=="ARMATURE"]
if not meshes:
    raise SystemExit("No character mesh")
deps=bpy.context.evaluated_depsgraph_get()
bounds=[o.matrix_world@Vector(v) for o in meshes for v in o.evaluated_get(deps).bound_box]
mins=Vector(tuple(min(v[k] for v in bounds) for k in range(3)))
maxs=Vector(tuple(max(v[k] for v in bounds) for k in range(3)))
height=maxs.z-mins.z
center=(mins+maxs)*.5
bones=sorted({b.name for o in skins for b in o.data.bones})
morphs=sorted({b.name for o in meshes if o.data.shape_keys for b in o.data.shape_keys.key_blocks if b.name!="Basis"})
triangles=0
for o in meshes:
    o.data.calc_loop_triangles()
    triangles+=len(o.data.loop_triangles)
required={
    "idle_breathe":"Breathe", "blink":"Blink", "look":"Look",
    "turn":"Turn", "smile":"Smile", "walk":"Walk", "sit":"Sit",
    "pickup":"Pick up", "drink":"Drink", "train":"Train",
    "reach":"Reach", "embrace":"Embrace", "farewell":"Farewell"
}
import re
lo=lambda x: re.sub(r"[^a-z0-9]", "", x.casefold())
primitives=[p for m in raw.get("meshes",[]) for p in m.get("primitives",[])]
clips=[a.get("name","") for a in raw.get("animations",[])]
review={
    "model":source.name,"bytes":source.stat().st_size,"triangles":triangles,
    "height_metres":round(height,4),"meshes":len(meshes),"armatures":len(skins),
    "armature_bone_names":bones,"morph_targets":morphs,"animation_clips":clips,
    "texture_dimensions":[{"name":i.name,"xy":list(i.size)} for i in bpy.data.images],
    "material_count":len(bpy.data.materials),
    "primitives_skinned":sum("JOINTS_0" in p.get("attributes",{}) and "WEIGHTS_0" in p.get("attributes",{}) for p in primitives),
    "reviewer_must_check":"Check identity, adult proportions, complete fingers/shoes, facial deformation, clothing, natural poses and lip sync visually. This report is not acceptance.",
}
review["checks"]={
    "human_scale_1_5_to_2_2m":1.5<=height<=2.2,
    "body_skin_exists":bool(skins and review["primitives_skinned"]),
    "face_has_morph_targets":bool(morphs),
    "named_blink_controls":[x for x in morphs if "blink" in lo(x)],
    "named_lipsync_controls":[x for x in morphs if any(k in lo(x) for k in ("viseme","mouthclose","jawopen","mouthfunnel","mouthpucker"))],
    "missing_named_actions":[k for k,label in required.items() if not any(lo(k) in lo(a) or lo(label) in lo(a) for a in clips)],
    "triangle_budget_up_to_120000":triangles<=120_000,
    "asset_budget_up_to_20MB":review["bytes"]<=20*1024*1024
}
(out/"inspection.json").write_text(json.dumps(review,indent=2,ensure_ascii=False))
if height<=0:
    raise SystemExit("Zero height")
scene=bpy.context.scene
scene.render.engine="CYCLES"
scene.cycles.device="CPU"
scene.cycles.samples=12
scene.cycles.use_denoising=False # Some headless CPU builds lack OpenImageDenoise.
scene.render.resolution_x=720
scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.view_settings.view_transform="AgX"
scene.world=bpy.data.worlds.new("Review world")
scene.world.color=(.16,.18,.20)
def aim(obj,p):obj.rotation_euler=(p-obj.location).to_track_quat("-Z","Y").to_euler()
def area(name, co, energy, size, color):
    dat=bpy.data.lights.new(name,"AREA")
    dat.energy,dat.shape,dat.size,dat.color=energy,"DISK",size,color
    obj=bpy.data.objects.new(name,dat)
    scene.collection.objects.link(obj)
    obj.location=co
    aim(obj,center)
area("Key",center+Vector((-2.1,-3.5,3.0)),410,3.3,(1,.90,.83))
area("Fill",center+Vector((2.7,-1.4,1.2)),165,2.4,(.78,.88,1))
area("Rim",center+Vector((1.1,2.3,2)),300,2.5,(.79,.88,1))
dat=bpy.data.cameras.new("Orthographic comparison")
cam=bpy.data.objects.new("Orthographic comparison",dat)
scene.collection.objects.link(cam)
dat.type="ORTHO"
scene.camera=cam
# Blender glTF imports +Z forward as -Y. Full-body frames also expose contours
# away from the portrait-matched front view.
for name,degrees,is_head in [
    ("01-front-face",0,True),("02-three-quarter-face",45,True),
    ("03-profile-face",90,True),("04-front-body",0,False),
    ("05-three-quarter-body",45,False),("06-back-body",180,False)
]:
    at=Vector((center.x,center.y,mins.z+height*.89)) if is_head else center
    angle=math.radians(degrees)
    cam.location=at+Vector((math.sin(angle),-math.cos(angle),0))*max(2.9,height*2)
    dat.ortho_scale=height*(.28 if is_head else 1.14)
    aim(cam,at)
    scene.render.filepath=str((out/(name+".png")).resolve())
    bpy.ops.render.render(write_still=True)
