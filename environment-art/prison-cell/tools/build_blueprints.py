"""Draw the plan, section and reference-framing guide from the handoff data."""
from html import escape
import json
from math import cos, radians, sin
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
L = json.loads((ROOT / "layout.json").read_text())
W, D, H = (L["room"][key] for key in ("width", "depth", "height"))
SCALE = 88
EXIT = L["exit"]
DOOR = EXIT["door"]
OPEN_LEFT, OPEN_RIGHT = EXIT["opening_x"]
HALL = EXIT["corridor_depth"]
INK = "#e6edf0"
DIM = "#76aeb8"
GOLD = "#f1af68"
COOL = "#a5d9ea"

svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1480" height="1170" viewBox="0 0 1480 1170">',
       '<rect width="1480" height="1170" fill="#111a23"/>']


def rect(x,y,w,h,stroke=DIM,fill="none",line_width=1):
    svg.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" fill="{fill}" stroke="{stroke}" stroke-width="{line_width}"/>')


def line(x1,y1,x2,y2,stroke=DIM,width=1,dashed=False):
    dash = ' stroke-dasharray="6 6"' if dashed else ""
    svg.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{stroke}" stroke-width="{width}"{dash}/>')


def circle(x,y,r,fill):
    svg.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{fill}"/>')


def label(x,y,value,size=16,color=INK,anchor="start"):
    svg.append(f'<text x="{x:.2f}" y="{y:.2f}" fill="{color}" font-family="DejaVu Sans, sans-serif" font-size="{size}" text-anchor="{anchor}">{escape(value)}</text>')


def dim_x(x1,x2,y,value):
    line(x1,y,x2,y)
    for x in (x1,x2):
        line(x-4,y+5,x+4,y-5,DIM,2)
    label((x1+x2)/2,y-8,value,15,DIM,"middle")


def dim_y(x,y1,y2,value):
    line(x,y1,x,y2)
    for y in (y1,y2):
        line(x-5,y+4,x+5,y-4,DIM,2)
    label(x-9,(y1+y2)/2+5,value,15,DIM,"end")


def px(x,y):
    return 177 + x*SCALE, 875-y*SCALE


def plan_box(cx,cy,w,h,stroke,fill="none"):
    x,y=px(cx-w/2,cy+h/2)
    rect(x,y,w*SCALE,h*SCALE,stroke,fill,1.4)


tv = L["television"]
tv_x,tv_y,_ = tv["base_center"]
tv_heading = radians(tv["facing_deg_from_x"])


def draw_tv(project):
    c,s = cos(tv_heading),sin(tv_heading)
    half_depth,half_width = tv["depth"]/2,tv["width"]/2
    corners = [(tv_x+c*x-s*y,tv_y+s*x+c*y)
               for x,y in ((half_depth,-half_width),(half_depth,half_width),
                           (-half_depth,half_width),(-half_depth,-half_width))]
    corners = [project(x,y) for x,y in corners]
    points = " ".join(f"{x:.2f},{y:.2f}" for x,y in corners)
    svg.append(f'<polygon points="{points}" fill="#3e5658" stroke="{COOL}" stroke-width="2"/>')
    line(*corners[0],*corners[1],COOL,4)
    x,y = project(tv_x,tv_y)
    label(x,y+4,"TV",11,INK,"middle")


label(65,67,"PRISON CELL / MODELING BLUEPRINT",33)
label(66,99,"Meters   •   Proposed dimensions from one 16:9 view   •   Grid = 0.50 m",16,DIM)
label(66,139,"A   FLOOR PLAN",19)
left, top = px(0,D)
right, bottom = px(W,0)
for half in range(1,int(W*2)+1):
    x,_=px(half/2,0)
    line(x,top,x,bottom,"#223644")
for half in range(1,int(D*2)+1):
    _,y=px(0,half/2)
    line(left,y,right,y,"#223644")
lx, _ = px(OPEN_LEFT,D)
rx, _ = px(OPEN_RIGHT,D)
_, hall_end = px(0,D+HALL)
line(left,top,lx,top,INK,3)
line(rx,top,right,top,INK,3)
line(lx,top,lx,hall_end,INK,3)
line(rx,top,rx,hall_end,INK,3)
line(lx,hall_end,rx,hall_end,DIM,2)
label((lx+rx)/2,(top+hall_end)/2-4,"EXIT",13,GOLD,"middle")
label((lx+rx)/2,(top+hall_end)/2+15,"CORRIDOR",11,INK,"middle")
dim_x(lx,rx,hall_end-14,f"{OPEN_RIGHT-OPEN_LEFT:.2f} m")
line(left,top,left,bottom,INK,3)
line(right,top,right,bottom,INK,3)
line(left,bottom,right,bottom,INK,3)
dim_y(129,top,bottom,f"{D:.2f} m")
dim_x(left,right,924,f"{W:.2f} m")

for bed in L["beds"]:
    x,y=bed["center_xy"]
    w,d=bed["width"],bed["length"]
    plan_box(x,y,w,d,COOL,"#203b46")
    plan_box(x,y+d*.35,w*.65,.32,DIM)
    tx,ty=px(x,y)
    label(tx,ty,"BED",13,INK,"middle")

bench=L["bench"]
x,y=bench["center_xy"]
plan_box(x,y,bench["width"],bench["length"],GOLD,"#48362b")
tx,ty=px(x,y)
label(tx,ty+30,"BENCH",12,GOLD,"middle")
draw_tv(px)
bed_view = tv["bed_view"]["position"]
line(*px(*bed_view[:2]),*px(tv_x,tv_y),COOL,1,True)
circle(*px(*bed_view[:2]),4,COOL)
start = (OPEN_RIGHT-.025,D-.032)
a = radians(DOOR["angle_from_hinge_deg"])
end = (start[0]+DOOR["width"]*cos(a),start[1]+DOOR["width"]*sin(a))
u,v=px(*start)
uu,vv=px(*end)
line(u,v,uu,vv,GOLD,4)
line(u,v,u-DOOR["width"]*SCALE,v,GOLD,1,True)
for i in range(14):
    a0 = radians(180+(DOOR["angle_from_hinge_deg"]-180)*i/14)
    a1 = radians(180+(DOOR["angle_from_hinge_deg"]-180)*(i+1)/14)
    r=DOOR["width"]*SCALE
    line(u+r*cos(a0),v-r*sin(a0),u+r*cos(a1),v-r*sin(a1),GOLD)
circle(u,v,5,GOLD)
label(uu+5,vv+16,"BARRED EXIT DOOR",12,GOLD)

for lt in L["lights"]:
    tx,ty=px(*lt["position"][:2])
    color=COOL if lt["type"]=="AREA" else GOLD
    circle(tx,ty,5,color)
    if lt["type"]=="AREA":
        plan_box(*lt["position"][:2],*lt["size"],color)
    else:
        label(tx+17,ty-11,"WARM",11,GOLD)

for name in ("Rear_Shelf","Floor_Rubble","Floor_Bucket","Left_Recess","Right_Shelf"):
    p=next(p for p in L["props"] if p["id"]==name)
    plan_box(*p["center"][:2],*p["size"][:2],DIM)

cam=L["camera"]
cx,cy=px(*cam["position"][:2])
ax,ay=px(*cam["look_at"][:2])
line(cx,cy,ax,ay,COOL,1,True)
circle(cx,cy,6,COOL)
label(cx,cy+27,"REFERENCE CAMERA / FRONT WALL CUTAWAY",12,COOL,"middle")
label(176,1016,"Origin at inside southwest floor corner",14,DIM)
label(176,1046,"+X right    +Y toward rear    +Z up",14,DIM)

label(616,139,"B   LONGITUDINAL SECTION / WEST WALL + EXIT PROFILE",19)
def sx(y,z):
    return 676+y*SCALE, 501-z*SCALE

x0,y0=sx(0,0)
x1,y1=sx(D,H)
line(x0,y0,x1,y0,INK,3)
line(x0,y1,x1,y1,INK,3)
x2,_=sx(D+HALL,0)
_, lintel_y=sx(D, EXIT["clear_height"])
line(x1,y1,x1,lintel_y,INK,3)
line(x1,lintel_y,x2,lintel_y,DIM,2)
line(x1,y0,x2,y0,DIM,2)
line(x2,lintel_y,x2,y0,DIM,2)
label(x1+18,lintel_y+22,"EXIT CORRIDOR",13,GOLD)
dim_y(x0-19,y1,y0,f"{H:.2f} m")
dim_x(x0,x1,y0+44,f"{D:.2f} m")
for bed in L["beds"]:
    _,y=bed["center_xy"]
    length=bed["length"]
    z=bed["deck_z"]+bed["mattress_thickness"]
    a,b=sx(y-length/2,z)
    rect(a,b,length*SCALE,bed["mattress_thickness"]*SCALE,COOL,"#203b46",1.8)
    for yy,height in [(y-length/2,bed["foot_z"]),(y+length/2,bed["head_z"])]:
        line(*sx(yy,0),*sx(yy,height),COOL,2)
    label(a+4,b-11,"Single bed",12,COOL)
pipe=next(p for p in L["props"] if p["id"]=="Left_Pipe")
_,y,z=pipe["center"]
half=pipe["size"][1]/2
line(*sx(y-half,z),*sx(y+half,z),DIM,3)
label(*sx(y-half,z+.12),"PIPE / SPALLED PLASTER BAND",12,DIM)
for light in L["lights"]:
    _,y,z=light["position"]
    tx,ty=sx(y,z)
    color=COOL if light["type"]=="AREA" else GOLD
    circle(tx,ty,5,color)
    if light["type"]=="AREA":
        line(tx,ty+5,tx-23,ty+50,color,1,True)
        line(tx,ty+5,tx+23,ty+50,color,1,True)
    else:
        label(tx+11,ty+9,"WALL SCONCE (FAR SIDE)",12,GOLD)
gx,gy=sx(D-.032,DOOR["bottom_z"])
line(gx,gy,gx,gy-DOOR["height"]*SCALE,GOLD,2,True)
label(gx+11,gy-130,f'HINGED LEAF  {DOOR["height"]:.2f} m',12,GOLD)

label(616,617,"C   REFERENCE FRAME / 16:9",19)
fx,fy,fw,fh=676,654,720,405
rect(fx,fy,fw,fh,DIM,"#141d25")
for i in (1,2):
    line(fx+fw*i/3,fy,fx+fw*i/3,fy+fh,"#304753",1,True)
    line(fx,fy+fh*i/3,fx+fw,fy+fh*i/3,"#304753",1,True)
targets=[
    (.29,.75,.27,.84,"01  Single bed",COOL),
    (.43,.45,.43,.40,"02  Rear wall shelf",DIM),
    (.62,.63,.59,.71,"03  Barred exit door",GOLD),
    (.84,.70,.83,.79,"04  Bench",GOLD),
    (.69,.34,.70,.30,"05  Amber sconce",GOLD),
    (.51,.11,.56,.13,"06  Cool ceiling strips",COOL),
    (.34,.28,.18,.31,"07  Plaster loss",DIM),
    (.51,.87,.46,.95,"08  Debris / cord",DIM),
]
for tx,ty,lx,ly,name,color in targets:
    x,y=fx+tx*fw,fy+ty*fh
    a,b=fx+lx*fw,fy+ly*fh
    circle(x,y,4,color)
    line(x,y,a,b-5,color)
    label(a,b,name,13,color,"end" if a<x else "start")
label(676,1092,"Approximate centers measured in the supplied frame. Compare silhouette and overlap before surface polish.",13,DIM)
label(66,1137,"LAYOUT.JSON   /   BLENDER Z-UP   /   FRONT WALL HIDDEN ONLY FOR THE REFERENCE RENDER",14,DIM)
svg.append("</svg>")
(ROOT/"blueprints"/"prison-cell-blueprint.svg").write_text("\n".join(svg)+"\n")

svg[:] = ['<svg xmlns="http://www.w3.org/2000/svg" width="1480" height="830" viewBox="0 0 1480 830">',
          '<rect width="1480" height="830" fill="#111a23"/>']
label(65,67,"PRISON CELL / BED FRAME, DOOR AND BENCH",32)
label(66,101,"Meters   •   Bed and door elevations are drawn to the same scale",16,DIM)
label(65,153,"A   BED END ELEVATIONS",19)
detail_scale, floor = 245, 518
for bed in L["beds"]:
    x = 108
    width = bed["width"]*detail_scale
    radius = bed["frame_corner_radius"]*detail_scale
    foot = floor-bed["foot_z"]*detail_scale
    head = floor-bed["head_z"]*detail_scale
    deck = floor-bed["deck_z"]*detail_scale
    line(x-13,floor,x+width+13,floor,DIM)
    for rail, color, weight in ((head,DIM,4),(foot,COOL,5)):
        y0=rail+radius
        end=x+width
        svg.append(f'<path d="M {x} {floor-8} V {y0} Q {x} {rail} {x+radius} {rail} '
                   f'H {end-radius} Q {end} {rail} {end} {y0} V {floor-8}" fill="none" '
                   f'stroke="{color}" stroke-width="{weight}"/>')
    line(x,deck+19,x+width,deck+19,COOL,3)
    for i in range(1,5):
        xx=x+width*i/5
        line(xx,foot+4,xx,deck+19,COOL,2)
    label(x+width/2,557,"SINGLE BED",15,INK,"middle")
    dim_x(x,x+width,594,f'{bed["width"]:.2f} m')
    label(x+width/2,624,f'Foot {bed["foot_z"]:.3f} m   /   Head {bed["head_z"]:.3f} m',13,DIM,"middle")
    label(x+width/2,649,f'Corner R {bed["frame_corner_radius"]:.3f} m',13,DIM,"middle")
    label(363,370,"HEAD RAIL",13,DIM)
    line(x+width+2,head+11,354,363,DIM)
    label(363,424,"FOOT RAIL",13,COOL)
    line(x+width+2,foot+9,354,417,COOL)
    label(363,475,"STRAIGHT UPRIGHTS",13,COOL)
    line(x+width,470,354,470,COOL)

label(716,153,"B   BARRED DOOR ELEVATION",19)
x, floor = 717, 742
bw = DOOR["width"]*detail_scale
bh = DOOR["height"]*detail_scale
top = floor-(DOOR["bottom_z"]+DOOR["height"])*detail_scale
rect(x,top,bw,bh,GOLD,"#191f24",4)
line(x,top+bh*.64,x+bw,top+bh*.64,GOLD,4)
for i in range(1,DOOR["bar_count"]+1):
    xx=x+bw*i/(DOOR["bar_count"]+1)
    line(xx,top,xx,top+bh,GOLD,2)
rect(x+5,floor-1.12*detail_scale,21,38,GOLD,"#554031",2)
dim_y(x-17,top,top+bh,f'{DOOR["height"]:.2f} m')
dim_x(x,x+bw,778,f'{DOOR["width"]:.2f} m')
label(x+9,top+bh-20,"SWINGS INTO CELL",12,GOLD)

label(1060,153,"C   BENCH TOP",19)
bench = L["bench"]
bx, by = bench["center_xy"]
table_scale = 225
table_w, table_l = bench["width"], bench["length"]
tx,ty=1096,277
rect(tx,ty,table_w*table_scale,table_l*table_scale,GOLD,"#49372a",2)
for i in range(1,4):
    xx = tx+table_w*table_scale*i/4
    line(xx,ty,xx,ty+table_l*table_scale,"#775943")
for i,(key,label_text) in enumerate((
    ("Bench_Mug","Dark mug"), ("Bench_Plate","Pale plate"), ("Bench_Can","Tall tin"),
    ("Bench_Rags","Folded cloth"), ("Bench_Bowl","Dark bowl"), ("Bench_Tray","Shallow tray"),
),1):
    prop=next(p for p in L["props"] if p["id"]==key)
    cx0,cy0,_=prop["center"]
    u,v=tx+(cx0-bx+table_w/2)*table_scale,ty+(by+table_l/2-cy0)*table_scale
    radius=table_scale*min(prop["size"][:2])/2
    circle(u,v,radius,"#815e43" if key=="Bench_Rags" else "#d1b886" if key=="Bench_Plate" else "#38322a")
    circle(u,v,9,"#121a22")
    label(u,v+4,str(i),11,INK,"middle")
    label(1266,ty+32+i*32,f"{i}  {label_text}",13,INK)
draw_tv(lambda x,y: (tx+(x-bx+table_w/2)*table_scale,ty+(by+table_l/2-y)*table_scale))
label(1266,ty+257,"TV   Worn CRT",13,COOL)
label(1266,ty+277,f'{tv["width"]:.2f} × {tv["depth"]:.2f} m footprint',12,DIM)
label(tx,ty-15,"REAR",12,DIM)
label(tx,ty+table_l*table_scale+24,"CAMERA SIDE",12,DIM)
svg.append("</svg>")
(ROOT/"blueprints"/"prison-cell-details.svg").write_text("\n".join(svg)+"\n")
