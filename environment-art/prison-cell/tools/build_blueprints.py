"""Draw the plan, section and reference-framing guide from the handoff data."""
from html import escape
import json
from math import cos, radians, sin
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
L = json.loads((ROOT / "layout.json").read_text())
W, D, H = (L["room"][key] for key in ("width", "depth", "height"))
SCALE = 105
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
line(left,top,right,top,INK,3)
line(left,top,left,bottom,INK,3)
line(right,top,right,bottom,INK,3)
line(left,bottom,left+.34*SCALE,bottom,INK,3)
line(right-.30*SCALE,bottom,right,bottom,INK,3)
dim_y(129,top,bottom,f"{D:.2f} m")
dim_x(left,right,924,f"{W:.2f} m")

for i, bed in enumerate(L["beds"],1):
    x,y=bed["center_xy"]
    w,d=bed["width"],bed["length"]
    plan_box(x,y,w,d,COOL,"#203b46")
    plan_box(x,y+d*.35,w*.65,.32,DIM)
    tx,ty=px(x,y)
    label(tx,ty,f"BED {i}",13,INK,"middle")

bench=L["bench"]
x,y=bench["center_xy"]
plan_box(x,y,bench["width"],bench["length"],GOLD,"#48362b")
tx,ty=px(x,y)
label(tx,ty,"BENCH",12,GOLD,"middle")
for name, color in (("fixed",GOLD),("rear",DIM),("gate",GOLD)):
    panel=L["ironwork"][name]
    if name=="gate":
        start=panel["hinge_xy"]
        a=radians(panel["angle_from_hinge_deg"])
        endpoint=(start[0]+panel["width"]*cos(a),start[1]+panel["width"]*sin(a))
    else:
        start,endpoint=panel["start_xy"],panel["end_xy"]
    u,v=px(*start)
    uu,vv=px(*endpoint)
    line(u,v,uu,vv,color,4)
    if name=="gate":
        circle(u,v,6,GOLD)
        label(uu-6,vv-8,"OPEN LEAF",11,GOLD,"end")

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
label(cx,cy+27,"REFERENCE CAMERA",12,COOL,"middle")
label(176,1016,"Origin at inside left corner of entrance",14,DIM)
label(176,1046,"+X right    +Y toward rear    +Z up",14,DIM)

label(616,139,"B   LONGITUDINAL SECTION / WEST WALL",19)
def sx(y,z):
    return 676+y*SCALE, 501-z*SCALE

x0,y0=sx(0,0)
x1,y1=sx(D,H)
line(x0,y0,x1,y0,INK,3)
line(x0,y1,x1,y1,INK,3)
line(x1,y1,x1,y0,INK,3)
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
    label(a+4,b-11,bed["id"].replace("_"," "),12,COOL)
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
        label(tx+11,ty-7,"WALL SCONCE (FAR SIDE)",12,GOLD)
gate=L["ironwork"]["gate"]
gx,gy=sx(gate["hinge_xy"][1],gate["bottom_z"])
line(gx,gy,gx,gy-gate["height"]*SCALE,GOLD,2,True)
label(gx+10,gy-140,f"GATE HINGE   {gate['height']:.2f} m LEAF",13,GOLD)

label(616,617,"C   REFERENCE FRAME / 16:9",19)
fx,fy,fw,fh=676,654,720,405
rect(fx,fy,fw,fh,DIM,"#141d25")
for i in (1,2):
    line(fx+fw*i/3,fy,fx+fw*i/3,fy+fh,"#304753",1,True)
    line(fx,fy+fh*i/3,fx+fw,fy+fh*i/3,"#304753",1,True)
targets=[
    (.29,.75,.27,.84,"01  Near bed",COOL),
    (.44,.58,.38,.53,"02  Rear bed",COOL),
    (.62,.63,.59,.71,"03  Open gate",GOLD),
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
label(66,1137,"LAYOUT.JSON   /   BLENDER Z-UP   /   USE FRONT VIEW CAMERA MARKER FROM THE BLOCKOUT",14,DIM)
svg.append("</svg>")
(ROOT/"blueprints"/"prison-cell-blueprint.svg").write_text("\n".join(svg)+"\n")
