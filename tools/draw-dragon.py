"""Draws the dragon and the butterfly on What I try to live by, in brush and ink, straight into values.html.

The colors come from the page (.dragonfly in styles.css), so one drawing serves light and dark.
Run from the repo root after changing the drawing:
  python3 tools/draw-dragon.py
"""
import math, random, re
rng = random.Random(8)
def cat(P, n=24):
    out=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n
            out.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in (0,1)))
    return out+[P[-1]]
def even(p, step):
    out=[p[0]]; need=step
    for a,b in zip(p,p[1:]):
        L=math.dist(a,b); pos=0
        while L-pos>=need:
            pos+=need; out.append((a[0]+(b[0]-a[0])*pos/L,a[1]+(b[1]-a[1])*pos/L)); need=step
        need-=L-pos
    return out
def nrm(p,i):
    a,b=p[max(i-1,0)],p[min(i+1,len(p)-1)]; L=math.dist(a,b) or 1
    return (-(b[1]-a[1])/L,(b[0]-a[0])/L)      # right-hand side: down when heading right
f=lambda q:f"{q[0]:.1f} {q[1]:.1f}"
poly=lambda P,close=True:"M"+"L".join(map(f,P))+("Z" if close else "")
def brush(P,w,a=.15,b=1.0,n=6):
    """One stroke that swells and tapers; a is where it's fattest"""
    p=cat(P,n); N=len(p)-1; l=[];r=[]
    for i,q in enumerate(p):
        t=i/N; k=(t/a)**.6 if t<a else (1-(t-a)/(1-a))**.8*b+(1-b)
        h=w/2*max(.12,k); x=nrm(p,i); l.append((q[0]-x[0]*h,q[1]-x[1]*h)); r.append((q[0]+x[0]*h,q[1]+x[1]*h))
    return poly(l+r[::-1])
o=[]
def add(c,d,extra=""): o.append(f'<path class="{c}" d="{d}"{extra}/>')

# ---- body
C=[(48,96),(66,168),(128,236),(226,254),(312,196),(378,112),(478,78),(566,128),(604,214),(674,282),(772,272),(834,204),(872,142),(934,122)]
p=even(cat(C),4); N=len(p)-1
def wid(i):
    t=i/N
    return 2+31*min(1,t/.42)**.85 if t<.42 else 33-8*((t-.42)/.58)**1.5
def at(i,v):
    i=max(0,min(N,i)); x=nrm(p,i); w=wid(i); return (p[i][0]+x[0]*w*v,p[i][1]+x[1]*w*v)
def leg(i,pts,flip=1):
    b=at(i,.55); q=[(b[0]+x,b[1]+y) for x,y in pts]
    s=cat(q,10); l=[];r=[]
    for k,z in enumerate(s):
        t=k/(len(s)-1); h=15*(1-t)**1.1+5.5; x=nrm(s,k); l.append((z[0]-x[0]*h,z[1]-x[1]*h)); r.append((z[0]+x[0]*h,z[1]+x[1]*h))
    add("paper",poly(l+r[::-1])); add("wash",poly(l+r[::-1]))
    add("line",poly(l,False)); add("line",poly(r,False))
    e=q[-1]; g=math.atan2(q[-1][1]-q[-2][1],q[-1][0]-q[-2][0])
    for d,L in ((-1.0,20),(-.4,25),(.2,25),(.85,19)):
        a=g+d; m=(e[0]+math.cos(a)*L*.55,e[1]+math.sin(a)*L*.55); t=(m[0]+math.cos(a+.75*flip)*L*.6,m[1]+math.sin(a+.75*flip)*L*.6)
        add("ink",brush([(e[0]+math.cos(a)*2,e[1]+math.sin(a)*2),m,t],7,.3))
    add("ink",brush([(q[1][0]-14,q[1][1]-4),(q[1][0]-26,q[1][1]-6),(q[1][0]-38,q[1][1]-16)],5,.2))
leg(int(N*.40),[(0,0),(26,34),(8,62),(30,84)]) ; leg(int(N*.80),[(0,0),(34,22),(56,52),(88,50)])
# fins down the back
i=14
while i<N-10:
    t=i/N; h=(6+17*min(1,t/.4))*rng.uniform(.88,1.1); a=at(i,-.95); x=nrm(p,i); T=(p[min(i+1,N)][0]-p[i-1][0],p[min(i+1,N)][1]-p[i-1][1]); L=math.hypot(*T); T=(T[0]/L,T[1]/L)
    st=max(3,int(h*.42)); b=at(i+st,-.95)
    tip=(a[0]-x[0]*h-T[0]*h*.75,a[1]-x[1]*h-T[1]*h*.75)
    add("fin",f"M{f(b)}Q{f((a[0]-x[0]*h*.75+T[0]*2,a[1]-x[1]*h*.75+T[1]*2))} {f(tip)}Q{f((a[0]-x[0]*h*.25-T[0]*h*.25,a[1]-x[1]*h*.25-T[1]*h*.25))} {f(a)}Z")
    i+=st
# tail tuft
for d,L in ((-.75,50),(-.35,66),(.05,74),(.42,58),(.8,40)):
    a=-math.pi/2-.25+d; q=p[2]
    add("fin",brush([q,(q[0]+math.cos(a)*L*.5,q[1]+math.sin(a)*L*.5),(q[0]+math.cos(a+.45)*L,q[1]+math.sin(a+.45)*L)],9,.35))
top=[at(i,-1) for i in range(0,N+1,4)]; bot=[at(i,1) for i in range(0,N+1,4)]; mid=[at(i,.42) for i in range(0,N+1,4)]; hi=[at(i,-.35) for i in range(0,N+1,4)]
add("paper",poly(top+bot[::-1])); add("wash",poly(top+mid[::-1])); add("wash",poly(top+hi[::-1])); add("belly",poly(mid+bot[::-1]))
# scales: staggered rows of small arcs
d="";k=0;i=26
while i<N-4:
    w=wid(i); rows=max(2,round(w/6)); st=max(2,round(w/rows*1.35/4*1.25))
    for r in range(rows):
        v0=-1+1.42*(r+(k%2)*.5)/rows; v1=v0+1.42/rows
        if v1>.46: continue
        d+=f"M{f(at(i,v0))}Q{f(at(i-st*2,(v0+v1)/2))} {f(at(i,v1))}"
    i+=st;k+=1
add("scale",d)
d="";i=20
while i<N-2: d+=f"M{f(at(i,.42))}Q{f(at(i-2,.75))} {f(at(i+1,1))}"; i+=3
add("scale",d)
def edge(v,w):
    l=[];r=[]
    for i in range(0,N+1,4):
        h=w*(.55+.45*math.sin(i*.045+v*2))*min(1,.35+i/90)/33; l.append(at(i,v-h)); r.append(at(i,v+h))
    add("ink",poly(l+r[::-1]))
edge(-1,2.6); edge(1,2.3); add("line thin",poly(mid,False))

# ---- head, drawn facing right around its own origin
G=[]; body=o; o=G
def H(c,P,w,*a): add(c,brush(P,w,*a))
for P,w in (([(6,-26),(-34,-52),(-78,-50),(-112,-70)],20),([(0,-14),(-44,-26),(-84,-20),(-126,-34)],20),([(0,2),(-42,6),(-78,18),(-116,12)],18),([(6,18),(-28,34),(-56,52),(-92,52)],16),([(18,26),(0,48),(-20,68),(-48,76)],12)): H("fin",P,w,.3)
for P in ([(30,-40),(4,-74),(-38,-92),(-84,-90)],[(42,-42),(30,-80),(0,-108),(-40,-122)]): H("paper",P,12,.12); H("horn",P,11,.12)
H("horn",[(-6,-82),(-18,-104),(-38,-112)],6,.12); H("horn",[(22,-92),(24,-114),(12,-132)],6,.12)
jaw="M20 14C44 20 74 21 100 14C112 10 122 12 121 19C119 29 98 34 74 35C46 37 20 38 -14 30L-14 0Z"
up="M-16 -28C0 -42 20 -48 38 -47C52 -48 58 -42 64 -34C74 -27 90 -27 102 -31C110 -40 126 -42 134 -33C143 -25 143 -12 136 -5C126 2 116 -2 106 1C94 5 84 9 70 6C56 4 46 8 32 15C20 20 0 26 -16 24Z"
for q in (jaw,up): add("paper",q); add("wash",q); 
add("belly",jaw); add("line",jaw[:-1].rsplit("L",1)[0])
add("line bold",up[:-1])
H("ink",[(22,18),(44,8),(68,7),(90,8),(108,1),(134,-3)],3.6,.4)
add("tooth","M112 0L116 11L120 0ZM84 8L87 16L91 7Z")
H("ink",[(118,-24),(124,-30),(131,-25),(127,-20)],3.6,.5)              # nostril
H("ink",[(32,-31),(44,-39),(57,-39),(69,-33)],5,.4)                    # brow
add("eye","M40 -25C46 -33 58 -32 63 -24C56 -20 46 -20 40 -25Z"); o.append('<circle class="pupil" cx="54" cy="-26" r="3.6"/><circle class="glint" cx="55.4" cy="-27.4" r="1.1"/>')
H("ink",[(74,-20),(88,-17),(102,-20)],1.8,.4);H("ink",[(76,-13),(90,-10),(106,-13)],1.8,.4)
H("ink",[(20,-22),(12,-8),(18,8)],2.6,.4)
H("fin",[(24,-20),(4,-28),(-14,-44)],11,.35)                              # ear
for P,w in (([(22,-40),(-4,-44),(-30,-34),(-60,-42)],17),([(16,-22),(-10,-20),(-34,-10),(-66,-16)],17),([(14,-4),(-10,2),(-34,14),(-62,10)],17),([(18,12),(-6,20),(-26,34),(-54,36)],17),([(26,26),(6,38),(-12,54),(-36,58)],13)): H("paper",P,w,.3); H("fin",P,w,.3)
for P in ([(100,31),(96,46),(82,56)],[(88,33),(80,50),(62,60)],[(74,34),(62,50),(42,56)]): H("fin",P,6,.25)
H("ink",[(128,-12),(158,6),(166,42),(140,74),(150,106)],3.6,.08)         # whiskers
H("ink",[(120,-34),(146,-62),(136,-98),(104,-112),(92,-138)],3.4,.08)
o=body
hx,hy=p[-1]; o.append(f'<g transform="translate({hx-4:.0f} {hy:.0f}) rotate(-4)">'+"".join(G)+"</g>")

# ---- cloud: a few open brush curls the body passes behind
def curl(x,y,s,m=1):
    P=[]
    for k in range(15):
        a=math.pi*.5+k*.42; r=s*(1-k/16.5); P.append((x+m*math.cos(a)*r,y+math.sin(a)*r*.8))
    add("mist",brush(P,4.2,.3,1,6))
def cloud(x,y,L,m=1):
    pts=[(x-m*L,y+5),(x-m*L*.5,y-1),(x,y+3),(x+m*L*.55,y-2),(x+m*L,y+4)]
    add("mist",brush(pts,5,.45)); curl(x+m*L*.32,y-15,17,m); curl(x-m*L*.12,y-10,11,-m); add("mist",brush([(q[0]*.7+x*.3+m*18,q[1]+13) for q in pts],3.4,.5))
cloud(196,306,104); cloud(520,232,66,-1); cloud(880,318,120)

# ---- butterfly
fore="M2 -4C10 -34 38 -60 66 -58C78 -56 74 -34 62 -20C48 -6 20 0 2 1Z"
hind="M2 2C22 0 46 4 52 18C56 32 46 44 36 42C33 50 29 58 24 60C22 50 22 44 18 38C8 28 2 14 2 2Z"
def wing(sx):
    s=f'<g class="wing" transform="scale({sx} 1)"><g class="beat">'
    s+=f'<path class="paper" d="{hind}"/><path class="hind" d="{hind}"/><path class="paper" d="{fore}"/><path class="fore" d="{fore}"/>'
    s+='<path class="vein" d="M3 -3Q28 -26 66 -52M3 -3Q32 -18 70 -38M3 -2Q30 -8 60 -20M4 3Q24 10 50 20M4 4Q20 18 38 40M4 5Q14 20 22 42"/>'
    s+=f'<path class="tip" d="M44 -52C52 -58 60 -59 66 -58C78 -56 74 -34 62 -20C66 -32 66 -42 60 -47C56 -50 50 -52 44 -52Z"/><path class="wline" d="{fore}"/><path class="wline" d="{hind}"/>'
    for x,y,r in ((67,-46,2),(67,-37,1.7),(64,-29,1.4)): s+=f'<circle class="dot" cx="{x}" cy="{y}" r="{r}"/>'
    s+='<circle class="spot" cx="39" cy="28" r="3.6"/><circle class="spot" cx="28" cy="36" r="2.6"/></g></g>'
    return s
bf='<g class="butterfly" transform="translate(1142 96) rotate(24) scale(.8)">'+wing(-.72)+wing(1)
G=[];o,keep=G,o
H("ink",[(0,-15),(0,2),(0,30)],6.5,.35); H("ink",[(0,-14),(-5,-30),(-15,-40)],1.7,.2); H("ink",[(0,-14),(5,-31),(16,-41)],1.7,.2)
o=keep; o.append(bf+"".join(G)+'<circle class="pupil" cx="0" cy="-15" r="3"/></g>')
svg='<svg class="dragonfly" viewBox="0 0 1240 372" role="img" aria-label="Ink drawing: a long dragon among clouds has stopped to look at a small blue butterfly">'+"".join(o)+"</svg>"
START, END = "<!-- dragon:start (drawn by tools/draw-dragon.py; don't edit by hand) -->", "<!-- dragon:end -->"
html = open("values.html", encoding="utf-8").read()
assert html.count(START) == html.count(END) == 1
html = re.sub(re.escape(START) + ".*?" + re.escape(END), lambda m: f"{START}\n    {svg}\n    {END}", html, flags=re.S)
open("values.html", "w", encoding="utf-8").write(html)
