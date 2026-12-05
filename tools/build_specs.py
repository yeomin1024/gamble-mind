"""Deterministic layout, editable SVG blueprints and UI source assets. Python 3 stdlib."""
from pathlib import Path
import json, math, html
ROOT = Path(__file__).resolve().parents[1]
def write(path, text):
    p=ROOT/path; p.parent.mkdir(parents=True,exist_ok=True); p.write_text(text,encoding='utf-8')
def dump(path,obj): write(path,json.dumps(obj,ensure_ascii=False,indent=2)+'\n')

item_dimensions = {
 'device_detector': (.086,.042,.366), 'polygraph': (.27,.12,.22),
 'magnifier': (.12,.025,.23), 'signal_blocker': (.19,.07,.13),
 'glass': (.14,.15,.14), 'bottle': (.085,.245,.085),
 'notebook': (.10,.022,.16), 'cigarette_pack': (.065,.026,.092),
 'lighter': (.085,.16,.035), 'alarm_switch': (.13,.065,.11),
}
patterns = {
 owner+'_'+side: [(item,'unchecked') for item in items]
 for owner in ('player','opponent')
 for side,items in (
  ('left',('device_detector','polygraph','magnifier','signal_blocker','notebook',None)),
  ('right',('glass','bottle','cigarette_pack','lighter','alarm_switch',None)),
 )
}
dump('data/table_items.json', item_dimensions)
slots=[]
for owner in ['opponent','player']:
 for side in ['left','right']:
  group=owner+'_'+side
  xs=[-1.44,-1.04,-.64] if side=='left' else [.64,1.04,1.44]
  zs=[-1.00,-.43] if owner=='opponent' else [.43,1.00]
  for row,z in enumerate(zs):
   for col,x in enumerate(xs):
    prop,status=patterns[group][row*3+col]
    slots.append({'id':f'{group}_r{row+1}c{col+1}','owner':owner,'group':group,'row':row+1,'column':col+1,'position':[x,.85,z],'size':[.36,.002,.44],'prop':prop,'reference_badge':status,'initial_game_badge':'unchecked','marking':'white_line_only','line_width':.006,'badge_position':[x,1.055,z-.20]})
layout={'version':'2026-12-05-final','units':'meters','coordinates':{'up':'+Y','player':'+Z','opponent':'-Z','screen_right':'+X','origin':'floor under table center','blender_mapping':'(godot.x, -godot.z, godot.y)'},
 'table':{'size':[4.2,.20,2.7],'top_y':.85,'felt_size':[3.38,.012,2.43],'slot_size':[.36,.002,.44],'card_size':[.22,.34,.006],'divider_segments':[{'position':[sign*.975,.862,0],'size':[1.43,.008,.014]} for sign in (-1,1)],'item_and_result_receptacles':'none; white line outlines only'},
 'slots':slots,
 'cards':[{'id':f'{owner}_{choice}','owner':owner,'choice':choice,'position':[x,1.05,z],'rotation_y_degrees':rot,'visible_surface_from_player':'front' if owner=='player' else 'back'} for owner,z,rot in [('opponent',-1.02,180),('player',1.02,0)] for choice,x in zip(['rock','paper','scissors'],[-.25,0,.25])],
 'result_slots':[{'id':'opponent_result','position':[0,.853,-.32],'size':[.25,.002,.37],'color':'#e2dfd1'},{'id':'player_result','position':[0,.853,.32],'size':[.25,.002,.37],'color':'#e2dfd1'}],
 'stake_control':{'id':'stake_control','position':[0,.85,0],'size':[.52,.06,.23],
                  'face_y':.85,'preview_range':[1,5],'preview_default':1,
                  'dial_center':[.132,.882,0],'dial_radius':.083,
                  'display_center':[-.112,.8505,0],'display_size':[.244,.198],
                  'texture':'stake_control.svg'},
 'monitors':[{'id':'stock','position':[-1.88, .82,0],'size':[.40,.06,1.86],'rotation_x_degrees':90,'texture':'monitor_stock.svg'},{'id':'life','position':[1.88, .82,0],'size':[.40,.06,1.86],'rotation_x_degrees':90,'texture':'monitor_life.svg'}],
 'room':{'interior_size':[7.4,3.3,6.8],'wall_thickness':.20,'floor_y':0,'rear_z':-3.4,'front_z':3.4},
 'cameras':{'table_review':{'position':[0,3.65,3.6],'target':[0,.75,0],'fov':45},'room_review':{'position':[0,1.75,3.0],'target':[0,1.6,-2.2],'fov':78}},
 'colors':{'opponent':'#db2d20','player':'#67c33b','unchecked':'#8c887d','clear':'#67c33b','found':'#db2d20'}}
dump('data/layout.json',layout)
dump('data/game_contract.json',{'confirmed':{'choices':['rock','paper','scissors'],'stock_per_choice':3,'life_per_side':5,'card_faces_visible_to_owner_only':True,'displayed_cards_per_side':3,'marked_item_slots':24,'groups':4,'slots_per_group':[3,2],'inspection_states':['unchecked','clear','found'],'monitor_count':2,'stock_monitor_side':'left','life_monitor_side':'right','opponent_color':'red','player_color':'green','center_monitors':0,'shared_stake_control':True},'provisional_for_first_playable':{'commit_simultaneously':True,'reveal_only_after_both_locked':True,'consume_both_choices_on_tie':True,'loser_loses_life':1,'tie_life_loss':0,'all_stock_exhausted':'compare remaining life; equal = draw','inspection_budget_per_round':1,'inspection_scope':'10 occupied item slots per side; two spare slots per side','cheat_skills':'not implemented until rules approved'},'open_decisions':['Confirm stake authorization, limits and how it modifies round damage.','Confirm which of the ten tabletop items can contain a cheat device.','Specify cheat actions, costs, counterplay and discovery penalties.','Opponent model and AI difficulty are outside the final room/table images.','Confirm stock exhaustion and tie policies before shipping.']})

# SVGs use fixed viewBoxes; standalone assets are editable and importable by Godot.
def svg(w,h,body,bg=None):
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'+(f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else '')+body+'</svg>'
def rect(x,y,w,h,fill='none',stroke='#b9c5c1',sw=2,rx=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def text(x,y,s,size=18,color='#dde5df'): return f'<text x="{x}" y="{y}" font-family="sans-serif" font-size="{size}" fill="{color}">{html.escape(str(s))}</text>'
def line(x1,y1,x2,y2,color='#71857a',sw=2): return f'<path d="M{x1},{y1} L{x2},{y2}" stroke="{color}" stroke-width="{sw}" fill="none"/>'
stake_art=rect(2,2,240,194,'#120e0a','#bc9f71',4,11)
stake_art+='<path d="M66 147 C57 136 28 113 28 85 C28 57 59 53 66 75 C76 53 104 57 104 85 C104 112 78 136 66 147 Z" fill="#f58458"/>'
stake_art+='<path d="M 158 48 V 150" stroke="#ffca86" stroke-width="13" stroke-linecap="round" fill="none"/>'
write('assets/ui/stake_control.svg',svg(244,198,stake_art,'#120e0a'))

detector_art=rect(4,4,232,624,'#242928','#b9aa54',9,18)
detector_art+=rect(19,19,202,594,'none','#857940',3,12)
for x,y in [(18,35),(224,35),(18,590),(224,590)]:
 detector_art+=f'<circle cx="{x}" cy="{y}" r="3" fill="#907d56"/>'
detector_art+='<g transform="translate(142 101) rotate(90)">'+text(0,0,'SCANNER',62,'#e2cf75')+'</g>'
for j in range(12):
 x=9+(j*71)%215
 y=30+(j*113)%570
 detector_art+=line(x,y,x+9,y+3,'#7c7356',1)
write('assets/ui/detector_paddle.svg',svg(240,632,detector_art,'#252a27'))
panel_art=rect(5,5,190,146,'#353831','#b9aa54',4,14)
panel_art+=text(22,42,'S-08',23,'#d0bb6a')
for x in [115,143,171]:
 panel_art+=f'<circle cx="{x}" cy="33" r="7" fill="#141815" stroke="#7d7252" stroke-width="2"/>'
for row in range(3):
 for col in range(6):
  panel_art+=f'<circle cx="{35+col*15}" cy="{76+row*15}" r="3" fill="#161715"/>'
panel_art+=rect(147,75,24,35,'#171a18','#736d49',3,4)
write('assets/ui/detector_panel.svg',svg(200,156,panel_art,'#292e27'))
trace_art=''
for x in range(0,480,24):
 trace_art+=line(x,0,x,180,'#ab8f66',1)
for y in range(0,180,20):
 trace_art+=line(0,y,480,y,'#ab8f66',1)
trace_art+='<path d="M0 103 L45 103 58 91 65 109 76 30 88 139 99 104 146 104 162 88 177 116 191 101 218 101 234 92 244 107 263 71 277 118 288 104 338 105 354 92 368 110 386 101 480 101" fill="none" stroke="#633a2d" stroke-width="4"/>'
write('assets/ui/polygraph_trace.svg',svg(480,180,trace_art,'#cab184'))

paths={
 'rock':'M28 85 L19 63 Q14 52 22 48 L30 52 L30 30 Q30 20 39 23 L42 41 L43 20 Q46 12 54 20 L56 42 L60 21 Q66 15 71 23 L72 45 L78 30 Q85 26 89 34 L87 64 L75 85 Z M30 52 L55 54 L64 65 M41 42 L75 47',
 'paper':'M32 85 L13 55 Q10 48 17 46 L30 58 L28 26 Q28 18 36 20 L42 48 L42 15 Q44 7 51 13 L54 46 L59 15 Q64 9 70 17 L68 49 L77 26 Q83 20 88 28 L80 64 L68 85 Z',
 'scissors':'M32 86 L26 63 Q22 53 30 49 L40 54 L27 20 Q25 11 34 12 L53 46 L65 13 Q71 6 77 13 L66 53 Q86 47 88 59 L78 84 Z M42 55 L63 63 L60 74 M66 53 L65 65',
 'heart':'M50 84 L16 52 C-5 25 29 6 50 29 C71 6 105 25 84 52 Z',
 'ecg':'M3 56 L27 56 L34 48 L42 67 L50 12 L58 81 L66 45 L74 56 L97 56',
 'clear':'M21 50 L41 71 L80 27',
 'unchecked':'M24 50 L76 50',
 'found':'M50 18 L50 61 M50 76 L50 82'}
def icon(key,color='#67c33b',fill=False): return f'<path d="{paths[key]}" fill="{color if fill else "none"}" stroke="{color}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'
for key in paths:
 col={'found':'#db2d20','unchecked':'#8c887d'}.get(key,'#67c33b')
 write(f'assets/ui/{key}.svg',svg(100,100,icon(key,col,key=='heart')))
for choice,col in [('rock','#98291f'),('paper','#28658b'),('scissors','#37774b')]:
 body=rect(5,5,210,330,'#bba883','#483e2c',5,10)+rect(14,14,192,312,'none',col,2,6)
 body+=f'<g transform="translate(25 80) scale(1.7)">{icon(choice,col)}</g>'
 write(f'assets/ui/card_{choice}.svg',svg(220,340,body))
body=rect(5,5,210,330,'#39291d','#705436',5,10)
for i in range(5): body+=f'<path d="M110 {30+i*12} L{195-i*10} 170 L110 {310-i*12} L{25+i*10} 170 Z" fill="none" stroke="#88623a" stroke-width="2"/>'
write('assets/ui/card_back.svg',svg(220,340,body))
for name in ['stock','life']:
 body=rect(5,5,310,1014,'#030804','#283126',4,20)
 for yy in range(20,1000,20): body+=line(14,yy,306,yy,'#0d1b0e',1)
 for yy,col in [(0,'#db2d20'),(512,'#67c33b')]:
  if name=='stock':
   for i,ch in enumerate(['rock','paper','scissors']):
    body+=f'<g transform="translate(25 {yy+30+i*155}) scale(1.15)">{icon(ch,col)}</g>'+text(210,yy+115+i*155,'3',80,col)
  else:
   body+=f'<g transform="translate(25 {yy+65}) scale(2.7 1.7)">{icon("ecg",col)}</g>'
   for i in range(5): body+=f'<g transform="translate({22+i*56} {yy+300}) scale(.50)">{icon("heart",col,True)}</g>'
 body+=line(12,512,308,512,'#67c33b',3)
 write(f'assets/ui/monitor_{name}.svg',svg(320,1024,body))

# Dimensioned top plan; exact geometry, unlike generative form studies.
S=250; ox=650; oy=465
def mapxz(x,z): return ox+x*S,oy+z*S
b=text(35,38,'TABLE TOP PLAN | meters | +Z = player / bottom',25)
x,y=mapxz(-2.1,-1.35); b+=rect(x,y,4.2*S,2.7*S,'#1b2521')
for slot in slots:
 x,y=mapxz(slot['position'][0]-.18,slot['position'][2]-.22)
 b+=rect(x,y,.36*S,.44*S,'none','#e2dfd1')+text(x+8,y+25,list(item_dimensions).index(slot['prop'])+1 if slot['prop'] else '·',20)+text(x+5,y+94,slot['id'].replace('opponent','O').replace('player','P'),10)
for c in layout['cards']:
 x,y=mapxz(c['position'][0]-.11,c['position'][2]-.045)
 b+=rect(x,y,.22*S,.09*S,'#9c8b68')+text(x,y-12,c['choice'][0].upper(),16)
for r in layout['result_slots']:
 x,y=mapxz(-.125,r['position'][2]-.185); b+=rect(x,y,.25*S,.37*S,'none',r['color'],3)
for left,right in [(-1.69,-.26),(.26,1.69)]:
 b+=line(*mapxz(left,0),*mapxz(right,0),'#a68b5b',3)
x,y=mapxz(-.26,-.115)
b+=rect(x,y,.52*S,.23*S,'#111c16','#b99d68',3)+text(x+7,y+34,'STAKE',16)

for m in layout['monitors']:
 x,y=mapxz(m['position'][0]-.20,-.90); b+=rect(x,y,.40*S,1.8*S,'#101914','#8c887d')+text(x+5,y+200,m['id'].upper(),15)
b+=line(125,95,1175,95)+text(555,83,'4.20 m',22)+text(36,470,'2.70 m',20)
b+=text(35,865,'24 WHITE LINE slots = 4 banks x (3 columns x 2 rows). Each slot 0.36 x 0.44 m. Numbers match the tabletop item sheet.',18)
b+=text(35,898,'Cards upright: 0.22 x 0.34 m. Flat result outlines: 0.25 x 0.37 m. Shared stake control: 0.52 x 0.23 m, flush at Y = 0.85 m.',18)
write('blueprints/table-top.svg',svg(1300,940,b,'#111b20'))

b=text(35,38,'TABLE ELEVATIONS / SECTION | proposed modeling dimensions in meters',24)
b+=text(40,100,'FRONT (+Z)',20)+rect(100,180,1050,50,'#282b27')+rect(100,230,1050,55,'#242322')
for xx in [120,1040]: b+=rect(xx,285,90,160,'#222827')
b+=line(65,180,65,445)+text(10,325,'.85',18)+line(100,470,1150,470)+text(570,500,'4.20',20)
for xx in [520,582,644]: b+=rect(xx,95,55,85,'#8c7c59')
b+=text(40,550,'SIDE SECTION (+X)',20)+rect(100,660,675,50,'#282b27')
for xx in [125,660]: b+=rect(xx,710,90,160,'#222827')
b+=rect(210,645,110,12,'none')+text(200,625,'white line .002 high',16)
b+=line(100,900,775,900)+text(400,929,'2.70',20)
b+=text(835,605,'Cross section:',20)+text(835,645,'felt 0.012',18)+text(835,680,'structural slab 0.20',18)+text(835,715,'line width 0.006',18)+text(835,750,'bevel 0.003 - 0.015',18)+text(835,785,'screen face Y = 0.850 m',18)+text(835,820,'card front normal +Z',18)
write('blueprints/table-elevations.svg',svg(1300,970,b,'#111b20'))

room_props=[
 {'id':'steel_door','position':[0,1.25,3.30],'size':[1.35,2.5,.16]},
 {'id':'relay_cabinet','position':[-3.44,1.45,-2.95],'size':[.34,1.35,.80]},
 {'id':'storage_cage','position':[-3.25,1.25,-1.65],'size':[.60,2.5,1.55]},
 {'id':'telephone_shelf','position':[-3.16,1.04,-.25],'size':[.70,.08,.6]},
 {'id':'crt_security','position':[-3.25,2.74,-1.40],'size':[.55,.44,.44]},
 {'id':'wall_fan','position':[3.48,2.25,-1.8],'size':[.15,.65,.65]},
 {'id':'chain_hoist','position':[2.95,2.65,-1.6],'size':[.25,.40,.25]},
 {'id':'cashbox_shelf','position':[3.32,1.2,.15],'size':[.70,.08,.85]},
 {'id':'opponent_chair','position':[0,.82,-1.97],'size':[.79,1.64,.82]},
 {'id':'player_chair','position':[0,.82,1.97],'size':[.79,1.64,.82]},
 {'id':'intake_lockers','position':[-3.36,1.02,1.68],'size':[.62,2.04,1.60]},
 {'id':'evidence_drawers','position':[-3.36,.52,.53],'size':[.60,1.04,.66]},
 {'id':'shock_prop_cabinet','position':[3.35,.85,-1.89],'size':[.62,1.70,1.26]},
 {'id':'tool_rack','position':[3.40,1.23,1.48],'size':[.50,2.46,1.43]},
 {'id':'breaker_column','position':[3.43,1.22,2.76],'size':[.43,2.44,.72]},
 {'id':'intake_boxes','position':[-3.39,.40,2.95],'size':[.54,.80,.70]},
 {'id':'junction_stack','position':[3.48,1.19,-2.96],'size':[.34,2.38,.66]},
 {'id':'cctv','position':[3.1,2.8,-2.0],'size':[.22,.18,.40]},
 {'id':'pendant','position':[0,2.8,.0],'size':[.50,.30,.50]},
 {'id':'wall_cables','position':[3.41,2.63,-.90],'size':[.20,.48,3.1]}]
ceiling_cuffs=[
 {'position':[-1.33,3.27,-2.09],'links':12,'cuffs':2},
 {'position':[1.49,3.27,-1.73],'links':10,'cuffs':1},
 {'position':[-2.48,3.27,-.52],'links':8,'cuffs':1},
]
dump('data/room_props.json',room_props)
dump('data/ceiling_cuffs.json',ceiling_cuffs)
b=text(35,38,'ENCLOSED ROOM PLAN | 7.40 x 6.80 x 3.30 m | NO CORRIDOR',24)
rs=110; rx=520; rz=425
for xx,zz,ww,dd in [(-3.7,-3.4,7.4,6.8)]: b+=rect(rx+xx*rs,rz+zz*rs,ww*rs,dd*rs,'#202828','#a4b4aa',8)
b+=rect(rx-2.1*rs,rz-1.35*rs,4.2*rs,2.7*rs,'#393b2f','#c4a676')+text(rx-95,rz,'TABLE',24)
for p in room_props:
 x,y,z=p['position']; w,h,d=p['size']
 if p['id'] in ('wall_cables','pendant','cctv','chain_hoist','wall_fan','crt_security'):
  continue
 label=p['id'].replace('_',' ')
 b+=rect(rx+(x-w/2)*rs,rz+(z-d/2)*rs,w*rs,d*rs,'#494940','#8d9d91')+text(rx+x*rs-30,rz+z*rs,label,11)
b+=text(rx-54,rz-2.57*rs,'OPPONENT',16)+text(rx-39,rz+2.60*rs,'PLAYER',16)
for z in [-1.97,1.97]:
 points=[(rx+x*rs,rz+zz*rs) for x,zz in [(3.0,-1.89),(2.80,-1.89),(2.80,z),(.38,z)]]
 b+='<polyline points="'+' '.join(f'{x},{y}' for x,y in points)+'" fill="none" stroke="#ecc47c" stroke-width="3" stroke-dasharray="7 5"/>'
b+=text(55,835,'Centered door on +Z wall. Two chairs align with the table centerline.',18)
b+=text(55,865,'Dashed lines: decorative cable bundles along the right wall and behind the chairs.',18)
for bundle in ceiling_cuffs:
 x,_,z=bundle['position']
 b+=f'<circle cx="{rx+x*rs}" cy="{rz+z*rs}" r="9" fill="none" stroke="#dbb576" stroke-width="2"/>'
b+=text(980,35,'SHARED STAKE DIAL | TOP',20)
b+=rect(980,103,482,211,'#1e241e','#b49c72',3,8)
b+=f'<g transform="translate(993 117) scale(.92)">{stake_art}</g>'
b+='<circle cx="1343" cy="209" r="76" fill="#39372e" stroke="#b49c72" stroke-width="4"/>'
b+=line(1343,209,1311,250,'#e5b879',6)
b+=text(980,350,'One heart + number display. One mechanical dial.',17)
b+=text(980,380,'Scroll over the dial to change the preview value (1–5).',17)
b+=text(980,410,'Display flush with felt; dial rises 32 mm above it.',17)
b+=text(980,460,'Gold circles on plan: ceiling chains and empty cuffs.',17)
b+=text(980,570,'STORAGE CAGE | PLAN DETAIL',20)
cx,cy=1010,610
b+=rect(cx,cy,120,232,'#283335','#c4a676',4)
for x in [cx,cx+120]:
 for j in range(1,10): b+=rect(x-3,cy+j*23-3,6,6,'#ddd')
for y in [cy,cy+232]:
 for j in range(1,5): b+=rect(cx+j*24-3,y-3,6,6,'#ddd')
b+=text(1150,656,'Bars on front, back and both ends',16)
b+=text(1150,690,'Four posts and perimeter rails',16)
b+=text(1150,724,'0.60 W × 2.50 H × 1.55 D m',16)
write('blueprints/room-plan.svg',svg(1510,900,b,'#111b20'))

b=text(35,38,'INTERFACE / PRIVACY / INSPECTION CONTRACT',26)
for idx,name in enumerate(['stock','life']): b+=f'<image x="{50+idx*250}" y="80" width="170" height="544" href="../assets/ui/monitor_{name}.svg"/>'
b+=text(540,110,'TOP: opponent / RED',24)+text(540,160,'BOTTOM: player / GREEN',24)
b+=text(540,230,'No portrait. No center result monitor.',21)+text(540,270,'Reveal on TWO flat white card outlines.',21)
for i,k in enumerate(['clear','unchecked','found']):
 b+=f'<g transform="translate({560+i*190} 340) scale(.8)">{icon(k,layout["colors"][k])}</g>'+text(540+i*190,465,k,20)
b+=text(540,525,'Color AND symbol identify state.',20)+text(540,560,'Reference badges are NOT live initial state.',20)
b+=text(50,690,'Card fronts face owner: player normal +Z / opponent normal -Z. Model thickness 0.006 m.',20)
b+=text(50,735,'Never reveal opponent selection via back art, badge, hover label, animation or hidden viewport.',19)
write('blueprints/interface-contract.svg',svg(1180,800,b,'#111b20'))

materials={
 'wood':{'base_color':'#231e18','roughness':.90,'metallic':0,'detail':'splits, rubbed edges, black grime; grain follows each board'},
 'iron':{'base_color':'#302b25','roughness':.86,'metallic':.65,'detail':'intact metal only metallic; oxide mask drives metallic to zero'},
 'felt':{'base_color':'#26301e','roughness':.98,'metallic':0,'detail':'short fibers, dark worn patches; never cracked stone'},
 'concrete':{'base_color':'#38362e','roughness':.95,'metallic':0,'detail':'pores, moisture lower walls, peeling paint decals'},
 'paper':{'base_color':'#bba883','roughness':.92,'metallic':0,'detail':'stains at edges; preserve large readable hand silhouette'},
 'glass':{'base_color':'#aca28b','roughness':.22,'metallic':0,'detail':'glass outer shell, separate liquid; avoid emissive whiskey'},
 'red':{'base_color':'#db2d20','roughness':.65,'metallic':0,'emission_energy':.65},
 'green':{'base_color':'#67c33b','roughness':.65,'metallic':0,'emission_energy':.65}}
dump('data/materials.json',materials)
b=text(35,40,'MATERIAL / LIGHTING TARGETS | starting values, calibrate against FINAL images',25)
for i,(name,m) in enumerate(materials.items()):
 y=90+i*75; b+=rect(40,y,90,50,m['base_color'],'none')+text(160,y+25,f'{name}: roughness {m["roughness"]} / metallic {m["metallic"]}',21)
b+=text(40,750,'One weak tungsten pool over table. Back wall near-black. No automatic exposure brightening.',22)
b+=text(40,800,'Keep gameplay icons legible; no gold sheen, cyan player LEDs or emissive glass.',22)
write('blueprints/material-lighting.svg',svg(1220,850,b,'#111b20'))
print('Built layout JSON, five SVG diagrams and fifteen SVG UI assets.')

b=text(40,50,'TABLETOP ITEMS | W × H × D (mm)',28)
for i,(name,(w,h,d)) in enumerate(item_dimensions.items()):
 x=40+(i%5)*240
 y=115+(i//5)*570
 b+=text(x,y-15,f'{i+1:02}  {name.replace("_"," ").upper()}',16)
 b+=rect(x,y,216,264,'none','#ddd')
 b+=rect(x+108-w*300,y+132-d*300,w*600,d*600,'#69786d','#a7c5ae')
 b+=text(x,y+300,f'{w*1000:.0f} × {h*1000:.0f} × {d*1000:.0f}',18)
 b+=text(x,y+326,'Top view inside 360 × 440 slot',12)
write('blueprints/table-items.svg',svg(1260,1070,b,'#111b20'))
