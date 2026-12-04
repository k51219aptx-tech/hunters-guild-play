import json
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',22)
FS=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',17)
meta=json.load(open('shots/new_meta.json'))
BG=(20,16,28)
def crop(tag,n,anc,w,h,dx=0,dy=0):
    im=Image.open(f'shots/{tag}_{n}.png').convert('RGB')
    if anc=='mid': cx=(meta[n]['h'][0]+meta[n]['m'][0])/2; cy=(meta[n]['h'][1]+meta[n]['m'][1])/2
    else: cx,cy=meta[n][anc]
    x=int(cx+dx-w/2); y=int(cy+dy-h/2); return im.crop((x,y,x+w,y+h))
def sheet(rows,cols,w,h,anc,dx,dy,title,out,note=None):
    # rows: [(shotname,label)], cols: [(tag,label,color)]
    pad=6; head=34; rl=0
    W=len(cols)*w+(len(cols)-1)*pad; Hh=head+len(rows)*(h+26+pad)+(30 if note else 0)
    o=Image.new('RGB',(W,Hh),BG); d=ImageDraw.Draw(o); d.text((6,5),title,font=F,fill=(255,255,255))
    y=head
    for n,lab in rows:
        for i,(tag,cl,col) in enumerate(cols):
            x=i*(w+pad)
            if tag=='old' and n=='s3_apex':
                d.rectangle((x,y+26,x+w,y+26+h),fill=(40,34,52)); d.text((x+14,y+26+h//2-12),'旧版には高さ(H)の概念がなく',font=FS,fill=(200,200,210)); d.text((x+14,y+26+h//2+12),'跳躍表示は作れない',font=FS,fill=(200,200,210))
            else: o.paste(crop(tag,n,anc,w,h,dx,dy),(x,y+26))
            d.text((x+4,y+2),f'{cl}｜{lab}',font=FS,fill=col)
        y+=h+26+pad
    if note: d.text((6,Hh-26),note,font=FS,fill=(170,170,190))
    o.save(out); print(out,o.size)
OLD=('old','旧版',(255,255,255)); NEW=('new','新版',(255,226,120)); NEWD=('newd','新版＋デバッグ表示',(120,240,255))
sheet([('s1_front','手前向き(画面下向き)'),('s1_back','奥向き(画面上向き)'),('s1_side','横向き(右)')],[OLD,NEW],380,330,'h',40,-60,
      '① 地面と立ち姿（同じ画角・同じ位置）','final/qv1_standing.png','旧版は向きが変わっても同じ正面絵。新版は前・後・横で肩/胴/脚の前後が変わる。')
sheet([('s1_front','手前向き'),('s1_back','奥向き'),('s1_side','横向き')],[NEWD],300,140,'h',0,-25,
      '① 接地の確認（シアン十字＝足元のX,Z地面点、影は H=0）','final/qv1b_feet.png')
sheet([('s2_behind','ハンターが敵の奥（Z小）'),('s2_front','ハンターが敵の手前（Z大）')],[OLD,NEW],520,330,'m',0,-30,
      '② 敵との前後関係（同じ画角）','final/qv2_overlap.png','奥のときは敵が上に描かれ（水色はX線輪郭）、手前のときはハンターが上に描かれる。')
sheet([('s3_ground','接地'),('s3_apex','跳躍頂点 H=56')],[OLD,NEW,NEWD],340,420,'h',0,-110,
      '③ 同じ位置で接地／跳躍頂点（旧版にはH(高さ)が無く跳躍表示不可）','final/qv3_jump.png','影の位置(X,Z)は不変。身体だけ画面上へ H×1 px 上がる。')
sheet([('s4_circle','円（半径145）'),('s4_fan','扇（半径180・110°）'),('s4_line','直線（長さ360・幅90）'),('s4_fand','扇（斜め）'),('s4_lined','直線（斜め）')],[NEWD],1080,520,'mid',-40,0,
      '④ 赤範囲＋判定形状の輪郭（黄線＝判定データ頂点の投影）','final/qv4_outline.png','赤塗りは判定関数 he() を画素ごとに評価した結果。黄線と赤塗りの縁が一致している。')
# old vs new at half scale, no overlay
rows=[('s4_circle','円'),('s4_fan','扇'),('s4_line','直線'),('s4_fand','扇(斜め)'),('s4_lined','直線(斜め)')]
w,h=1080,520
tiles=[]
for n,lab in rows:
    a=crop('old',n,'mid',w,h,-40,0).resize((w//2,h//2),Image.LANCZOS); b=crop('new',n,'mid',w,h,-40,0).resize((w//2,h//2),Image.LANCZOS)
    t=Image.new('RGB',(w+6,h//2+26),BG); t.paste(a,(0,26)); t.paste(b,(w//2+6,26)); d=ImageDraw.Draw(t)
    d.text((4,2),f'旧版｜{lab}',font=FS,fill=(255,255,255)); d.text((w//2+10,2),f'新版｜{lab}',font=FS,fill=(255,226,120)); tiles.append(t)
o=Image.new('RGB',(w+6,sum(t.height for t in tiles)+34),BG); d=ImageDraw.Draw(o); d.text((6,5),'④ 旧版／新版（同画角・オーバーレイなし）',font=F,fill=(255,255,255)); y=34
for t in tiles: o.paste(t,(0,y)); y+=t.height
o.save('final/qv4_compare.png'); print(o.size)
