"""Validate the delivered handoff contract, assets and binary mesh containers."""
from pathlib import Path
from collections import Counter
import json, struct, re, xml.etree.ElementTree as ET
R=Path(__file__).resolve().parents[1]
def read(p): return json.loads((R/p).read_text())
d=read('data/layout.json'); rules=read('data/game_contract.json')
slots=d['slots']; assert len(slots)==24
assert Counter(s['group'] for s in slots)==dict.fromkeys(['opponent_left','opponent_right','player_left','player_right'],6)
assert len({s['id'] for s in slots})==24
for group in {s['group'] for s in slots}:
    assert {(s['row'],s['column']) for s in slots if s['group']==group}=={(r,c) for r in [1,2] for c in [1,2,3]}
for s in slots:
    assert s['marking']=='white_line_only' and s['size'][1]<=.002
    assert s['initial_game_badge']=='unchecked'
    assert s['reference_badge'] in {'clear','unchecked','found'}
    if s['prop'] is not None:
        item_w, _, item_d = read('data/table_items.json')[s['prop']]
        assert item_w < s['size'][0] and item_d < s['size'][2]
    assert s['position'][2]<0 if s['owner']=='opponent' else s['position'][2]>0
    # Footprints must remain inside felt and leave a central card lane.
    x,y,z=s['position']; w,h,depth=s['size']
    assert abs(x)+w/2<=d['table']['felt_size'][0]/2
    assert abs(z)+depth/2<=d['table']['felt_size'][2]/2+.01
    assert abs(x)-w/2>.125
for i,a in enumerate(slots):
    for b in slots[i+1:]:
        assert abs(a['position'][0]-b['position'][0]) >= (a['size'][0]+b['size'][0])/2 or abs(a['position'][2]-b['position'][2]) >= (a['size'][2]+b['size'][2])/2
assert len(d['cards'])==6 and len(d['result_slots'])==2 and len(d['monitors'])==2
for owner in ['player','opponent']:
    cards=[c for c in d['cards'] if c['owner']==owner]
    assert {c['choice'] for c in cards}=={'rock','paper','scissors'}
    assert all(c['rotation_y_degrees']==(0 if owner=='player' else 180) for c in cards)
assert all(s['color']=='#e2dfd1' and s['size'][1]<=.002 for s in d['result_slots'])
assert rules['confirmed']['marked_item_slots']==24
for p in list((R/'blueprints').glob('*.svg'))+list((R/'assets/ui').glob('*.svg')):
    ET.parse(p)
    assert p.with_suffix('.png').is_file(), p
for p in (R/'assets/reference').rglob('*.png'):
    assert p.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
surface_count=0
for p in sorted((R/'assets/models').glob('*.glb')):
    data=p.read_bytes();magic,version,length=struct.unpack_from('<4sII',data)
    assert magic==b'glTF' and version==2 and length==len(data),p
    size,kind=struct.unpack_from('<II',data,12);assert kind==0x4e4f534a
    gltf=json.loads(data[20:20+size]); assert gltf.get('meshes') and gltf.get('scenes'),p
    for mesh in gltf['meshes']:
        for primitive in mesh['primitives']:
            surface_count+=1
            assert 'TEXCOORD_0' in primitive['attributes'], (p,mesh.get('name'))
            mat=gltf['materials'][primitive['material']]
            base=mat.get('pbrMetallicRoughness',{}).get('baseColorTexture')
            assert base is not None, (p,mesh.get('name'),mat.get('name'))
            texcoord=f"TEXCOORD_{base.get('texCoord',0)}"
            assert texcoord in primitive['attributes'], (p,mesh.get('name'),texcoord)
            texture=gltf['textures'][base['index']]
            assert 'bufferView' in gltf['images'][texture['source']], (p,mat.get('name'))
    names=[n.get('name','') for n in gltf['nodes']]
    assert not any('tray' in n.lower() or 'well' in n.lower() for n in names),p
    if p.name=='table_blockout.glb':
        assert sum('_paint_' in n for n in names)==26*4
        assert sum(n.endswith('_front') for n in names)==6
        assert sum(n.endswith('_back') for n in names)==6
for p in [R/'README.md',*(R/'docs').glob('*.md')]:
    for link in re.findall(r'\]\(([^)]+)\)',p.read_text()):
        if not link.startswith(('http','#')):assert (p.parent/link.split('#')[0]).exists(),(p,link)
print('PACK_VALIDATION_OK: 24 nonoverlapping marked item slots; 6 owner-facing cards; 2 white result outlines; 2 CRTs; GLBs; SVG/PNG pairs and doc links valid.')
print(f'SURFACE_AUDIT_OK: {surface_count} mesh primitives have mapped UVs and embedded albedo images.')
