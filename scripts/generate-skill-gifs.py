"""Create original training diagrams. Run with Python 3 and Pillow."""
from pathlib import Path
from math import sin, cos, pi, hypot
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / "public" / "skills"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 520, 292
GOLD, WHITE, RED, GREEN, LINE = "#f9cb70", "#f6f5e9", "#e79068", "#173b2b", "#74937b"
try:
    FONT = ImageFont.truetype("DejaVuSans.ttf", 14)
    BOLD = ImageFont.truetype("DejaVuSans-Bold.ttf", 15)
except OSError:
    FONT = BOLD = ImageFont.load_default()

def label(d, xy, msg, fill=WHITE, bold=False, anchor="mm"):
    d.text(xy, msg, font=BOLD if bold else FONT, fill=fill, anchor=anchor)

def field(title, caption, side=False):
    im = Image.new("RGB", (W,H), "#11281e")
    d = ImageDraw.Draw(im)
    d.rectangle((0,38,W,252), fill=GREEN)
    for i in range(0,W,104):
        if i%208==0: d.rectangle((i,38,i+104,252), fill="#1b4431")
    d.rounded_rectangle((15,47,505,243), radius=3, outline=LINE, width=2)
    if side:
        d.line((15,225,505,225), fill=LINE,width=2)
    else:
        d.line((260,47,260,243),fill="#416551",width=1)
        d.ellipse((223,108,297,182), outline="#416551", width=1)
    label(d,(19,19),title,GOLD,True,"lm")
    label(d,(260,272),caption)
    return im,d

def path(d, points, fill=GOLD, width=2, dashed=False, arrow=True):
    for a,b in zip(points,points[1:]):
        if dashed:
            length=hypot(b[0]-a[0],b[1]-a[1])
            for i in range(0,int(length),12):
                t0=i/max(length,1); t1=min(1,(i+6)/max(length,1))
                d.line([(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0),(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)],fill=fill,width=width)
        else: d.line([a,b],fill=fill,width=width)
    if arrow:
        a,b=points[-2:]; dx,dy=b[0]-a[0],b[1]-a[1]; l=max(1,hypot(dx,dy)); ux,uy=dx/l,dy/l
        d.polygon([b,(b[0]-ux*10-uy*5,b[1]-uy*10+ux*5),(b[0]-ux*10+uy*5,b[1]-uy*10-ux*5)],fill=fill)

def point(points,t):
    t=max(0,min(1,t))*(len(points)-1); i=min(int(t),len(points)-2); a,b=points[i],points[i+1]; f=t-i
    return a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f

def player(d,p,txt=None,enemy=False):
    x,y=p; fill=RED if enemy else GOLD
    d.ellipse((x-13,y-13,x+13,y+13),fill="#10271c",outline=fill,width=3)
    d.ellipse((x-6,y-6,x+6,y+6),fill=fill)
    if txt: label(d,(x,y-24),txt,fill,True)

def ball(d,p):
    x,y=p; d.ellipse((x-7,y-7,x+7,y+7),fill=WHITE,outline="#142820",width=2)
    d.regular_polygon((x,y,3.5),5,rotation=30,fill="#314138")

def cone(d,p):
    x,y=p;d.polygon([(x,y-10),(x-8,y+8),(x+8,y+8)],fill=RED,outline="#442d20")
    d.line((x-5,y+3,x+5,y+3),fill="#ffdbac",width=2)

def goal(d,y=145):
    d.rectangle((465,y-51,499,y+51),outline=WHITE,width=2)
    for x in range(470,499,7): d.line((x,y-50,x,y+50),fill="#779480")
    for k in range(y-44,y+51,9): d.line((465,k,498,k),fill="#779480")
    d.line((465,y-51,465,y+51),fill=WHITE,width=3)
    d.ellipse((468,y-43,482,y-29),outline=GOLD,width=3)

def sideplayer(d,x):
    d.ellipse((x-12,91,x+12,115),fill=GOLD)
    d.line((x,116,x,167),fill=GOLD,width=12)
    d.line((x,132,x-24,152),fill=GOLD,width=7)
    d.line((x,132,x+22,151),fill=GOLD,width=7)
    d.line((x,163,x-13,222),fill=GOLD,width=9)
    d.line((x,163,x+19,222),fill=GOLD,width=9)
    d.line((x-13,222,x-27,222),fill=WHITE,width=8)
    d.line((x+19,222,x+33,222),fill=WHITE,width=8)

def draw_skill(skill,t):
    if skill=="first-touch":
        im,d=field("FIRST TOUCH","Receive the pass  /  Guide the ball into space")
        a,b,c=(70,168),(252,168),(353,91)
        path(d,[a,b],WHITE);path(d,[b,c],GOLD)
        player(d,(62,188));player(d,(242,190))
        label(d,(62,215),"PASS",GOLD,True); label(d,(242,219),"RECEIVE",GOLD,True)
        label(d,(381,76),"OPEN SPACE",GOLD,True)
        ball(d,point([a,b] if t<.52 else [b,c],t/.52 if t<.52 else (t-.52)/.48))
    elif skill=="dribbling":
        im,d=field("CLOSE CONTROL","Small touches  /  Weave around the cones")
        xs=[105,180,255,330,405]
        pts=[(55,145)]+[(x,105 if i%2==0 else 187) for i,x in enumerate(xs)]+[(465,145)]
        path(d,pts,GOLD)
        for x in xs:cone(d,(x,145))
        p=point(pts,t);player(d,(p[0]-12,p[1]+15));ball(d,(p[0]+7,p[1]-4))
    elif skill=="passing":
        im,d=field("INSIDE-FOOT PASS","Aim through the gate  /  Keep the ball on the ground")
        path(d,[(100,145),(419,145)],WHITE)
        player(d,(76,145),"PASSER");player(d,(440,145),"TARGET")
        for p in [(260,102),(260,188)]:cone(d,p)
        label(d,(260,70),"GATE",GOLD,True)
        ball(d,point([(100,145),(419,145)],t))
    elif skill=="give-and-go":
        im,d=field("GIVE-AND-GO","1. Pass   2. Run around the defender   3. Receive")
        a,b,c=(99,182),(260,83),(410,182)
        run=[a,(180,221),(321,221),c]
        path(d,[a,b],WHITE,2);path(d,run,GOLD,3,True);path(d,[b,c],WHITE,2)
        label(d,(158,105),"1",WHITE,True);label(d,(260,234),"2",GOLD,True);label(d,(360,110),"3",WHITE,True)
        player(d,b,"B");player(d,(260,178),"DEFENDER",True)
        player(d,point(run,max(0,(t-.22)/.78)),"A")
        p=point([a,b],t/.32) if t<.32 else point([b,c],max(0,(t-.56)/.44))
        ball(d,p)
    elif skill in ("laces-shot","curve-shot"):
        curve=skill=="curve-shot"
        im,d=field("CURVE SHOT" if curve else "LACES SHOT","Bend around the wall" if curve else "Pick a corner  /  Strike through the ball")
        goal(d); player(d,(57,170),"SHOOTER")
        a,b=(80,170),(475,108)
        if curve:
            pts=[((1-u)**3*a[0]+3*(1-u)**2*u*220+3*(1-u)*u*u*390+u**3*b[0],(1-u)**3*a[1]+3*(1-u)**2*u*36+3*(1-u)*u*u*28+u**3*b[1]) for u in [i/40 for i in range(41)]]
            for y in (133,159,185):player(d,(271,y),None,True)
            label(d,(271,212),"WALL",RED,True)
        else:
            pts=[a,b]
        path(d,pts,WHITE,3); ball(d,point(pts,t))
    elif skill=="stepover":
        im,d=field("STEPOVER","Fake to one side  /  Exit the other")
        center=(235,143);player(d,(332,145),"DEFENDER",True)
        arc=[(235+34*cos(ang),143+34*sin(ang)) for ang in [pi*.65-i*pi*1.3/24 for i in range(25)]]
        path(d,arc,RED,3);label(d,(240,83),"FOOT FAKE",RED,True)
        exitpath=[center,(315,192),(418,212)]
        path(d,exitpath,GOLD,3);label(d,(405,185),"EXIT",GOLD,True)
        if t<.5:
            player(d,(178,144),"PLAYER");ball(d,center)
            x,y=point(arc,t*2);d.rounded_rectangle((x-5,y-8,x+5,y+8),radius=4,fill=RED)
        else:
            p=point(exitpath,(t-.5)*2);player(d,(p[0]-32,p[1]+8));ball(d,p)
    elif skill=="rainbow-flick":
        im,d=field("RAINBOW FLICK","Lift gently  /  Let the ball drop into open space",True)
        sideplayer(d,253)
        pts=[(157+246*u,220-168*4*u*(1-u)) for u in [i/40 for i in range(41)]]
        path(d,pts,GOLD,3);label(d,(410,193),"OPEN SPACE",GOLD,True);ball(d,point(pts,t))
    else:
        im,d=field("OVERHEAD KICK","Ball path only  /  Learn the movement with a coach",True)
        sideplayer(d,246)
        # Conceptual contact point and trajectory; intentionally no airborne body or landing pose.
        pts=[(112,116),(170,70),(232,63),(290,76),(365,106),(453,163)]
        path(d,pts,WHITE,2);label(d,(230,50),"CONTACT AREA",GOLD,True)
        d.rectangle((453,139,497,225),outline=WHITE,width=2)
        for x in range(461,498,9):d.line((x,141,x,223),fill=LINE)
        for y in range(148,225,12):d.line((454,y,495,y),fill=LINE)
        ball(d,point(pts,t))
    return im

def main():
    for skill in ("first-touch","dribbling","passing","give-and-go","laces-shot","curve-shot","stepover","rainbow-flick","bicycle-kick"):
        frames=[draw_skill(skill,i/23) for i in range(24)]
        frames[7].save(OUT/f"{skill}.png",optimize=True)
        palette=frames[7].quantize(colors=48)
        frames=[im.quantize(palette=palette,dither=Image.Dither.NONE) for im in frames]
        frames[0].save(OUT/f"{skill}.gif",save_all=True,append_images=frames[1:],duration=[120]*23+[600],loop=0,optimize=True,disposal=1)
        print(skill,(OUT/f"{skill}.gif").stat().st_size)

if __name__=="__main__": main()
