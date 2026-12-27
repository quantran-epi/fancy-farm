"""Export reduced, vertex-painted meshes from the current Blender scene."""
import bpy, struct
from mathutils import Vector

def append_variants(budget, payload, table):
    graph = bpy.context.evaluated_depsgraph_get()
    for name, faces in budget.items():
        source = bpy.data.objects[name]
        modifier = source.modifiers.new('Distant view', 'DECIMATE')
        modifier.ratio = faces/len(source.data.polygons)
        modifier.use_collapse_triangulate = True
        graph.update()
        mesh = source.evaluated_get(graph).data
        mesh.calc_loop_triangles()
        paint = mesh.color_attributes['Paint'].data
        table.append(['far_'+name,len(payload),len(mesh.vertices),len(mesh.loop_triangles)])
        for i, vert in enumerate(mesh.vertices):
            p = vert.co
            n = vert.normal if vert.normal.length_squared > .01 else Vector((0,0,1))
            rgb = [round(max(0,min(1,c))*255) for c in paint[i].color_srgb[:3]]
            payload.extend(struct.pack('<hhhbbbBBB',*[round(a*1000) for a in (p.x,p.z,-p.y)],
                                       *[round(a*127) for a in (n.x,n.z,-n.y)],*rgb))
        for tri in mesh.loop_triangles:
            payload.extend(struct.pack('<HHH',*tri.vertices))
        source.modifiers.remove(modifier)
