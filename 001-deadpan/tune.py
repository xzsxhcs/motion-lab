from studio import *
# The tune is a 72-beat cartoon funk chart. Notes, effects and the animation use one timebase.
voicings={
 'C':[51,58,62,67], 'C6':[51,57,60,67], 'F':[53,57,63,67],
 'Bb':[50,56,60,65], 'Ab':[51,54,60,70], 'G':[53,59,62,68],
 'Eb':[51,55,60,65], 'D':[53,56,60,62], 'G9':[53,59,62,69],
 'Cm':[51,55,58,63], 'C7':[52,58,62,67], 'six':[52,57,62,67]
}
def chop(b,ch,v=1,d=.17):
    for i,p in enumerate(voicings[ch]):
        n(b+i*.006,p,d,7,v*.028,-.34,'rhythm')
        n(b+i*.002,p+12,d*.75,28,v*.022,.38,'rhythm',98)
def stab(b,ch,d=.27,v=1,tall=False):
    for i,p in enumerate(voicings[ch]):
        n(b+[.005,.012,0,.009][i],p+(12 if i==3 and tall else 0),d,[57,66,61,56][i],v*[.066,.061,.058,.074][i],[-.25,.26,-.16,.11][i],'horn',112)
def riff(start,notes,mode='bop',lev=1):
    for event in notes:
        dt,p,*a=event;d=a[0] if a else .23;vol=lev*(a[1] if len(a)>1 else 1)
        b=start+dt
        if mode=='bop':
            n(b,p,d,71,.094*vol,.07)
            n(b+.009,p-12,d*.75,67,.077*vol,-.16)
            n(b,p,d,12,.062*vol,.22)
        if mode=='pizz':
            n(b,p-12,d,45,.104*vol,-.25)
            n(b,p,d,12,.089*vol,.2)
        if mode=='brass':
            n(b,p,d,59,.066*vol,-.12)
            n(b+.007,p-12,d,65,.078*vol,.21)
            n(b,p,d,56,.059*vol,.06)
        if mode=='low':
            n(b,p-12,d,67,.136*vol,-.17)
            n(b,p,d,71,.06*vol,.19)
        if mode=='keys':
            n(b,p,d,11,.085*vol,-.19)
            n(b+.006,p-12,d*.88,4,.077*vol,.13)
def groove(b,root,ch,version=0):
    loud=1 if b<40 else 1.03
    for j in range(8):
        hat(b+j*.5+(j%2)*.035,(.68 if not j%2 else 1.05)*loud, j==5 and version!=1)
    for k in [[0,1.53,2,3.76],[0,.78,2,2.79],[0,.79,1.51,2.52],[0,.77,2,2.54]][version]:kick(b+k,.96 if k%1==0 else .78)
    for j in (1,3):
        snare(b+j,.9*loud)
        if b>=40:drum(b+j,54,.037,.36)
    if version!=1:drum(b+2.796,38,.036,.16,.16)
    if version in (0,2):drum(b+1.785,37,.046,-.3,.23)
    if version<2:
        ps=[(0,0,.62),(.79,12,.18),(1.56,7,.26),(2,10,.33),(2.53,12,.24),(3.29,7,.18),(3.8,10,.16)]
    else:
        ps=[(0,0,.47),(.55,7,.17),(.79,12,.29),(1.5,0,.43),(2.05,12,.16),(2.55,10,.24),(3.01,7,.26),(3.56,10,.25)]
    for j,(w,p,d) in enumerate(ps):bass(b+w,root+p,d,.94 if j%2==0 else .81,j in (1,4))
    for x in [.54,1.25,1.81,2.56,3.55]:chop(b+x,ch,.83 if x!=1.25 else .51)
# Intro: two impatient tocks, one extravagantly over-scored point
drum(0,76,.118,-.22);bass(0,36,.32,.87);kick(0,.72)
chop(.03,'C6',.8)
drum(.75,77,.083,.34)
drum(1,37,.118,.08);bass(1,43,.22,.86)
riff(1.24,[(0,67,.15),(.25,70,.16),(.52,71,.16)],'pizz',.92)
whoosh(1.68,.31,.82,.15)
stab(2,'C6',.42,1.23,True);bass(2,36,.5,1.1);snare(2,.84);kick(2);cym(2,.62)
bell(2.075,91,.085)
chirp(3.06,.38,885,268,.092,-.24,.064,.19)
for j,p in enumerate([45,47,48]):drum(3.53+j*.156,p,.085,-.2+j*.2)
# Crooked reed & mallet theme over a syncopated bass
groove(4,36,'C',0)
groove(8,29,'F',2)
riff(4,[(0,72,.32),(.55,75,.17),(.8,72,.17),(1.55,70,.29),(2,67,.41),(2.8,63,.16),(3.02,65,.22),(3.54,67,.32)])
riff(8,[(0,69,.32),(.56,72,.22),(.82,69,.17),(1.55,67,.29),(2,65,.22),(2.54,63,.15),(2.78,62,.17),(3,60,.48)],'low',1)
for j in [4,5,6,7]:
    drum(j+.04,77 if j%2 else 76,.044,-.25 if j%2 else .22,.18)
    if j%2==0:drum(j+.52,69,.036,.22,.29)
for j in [8.08,9.09,10.11]:
    whoosh(j,.37,.54,-.23)
    drum(j+.75,73,.041,-.26,.13)
chirp(10.84,.32,318,888,.07,-.36,.09)
stab(11.48,'F',.22,.72)
# Arms rev in opposite directions
groove(12,32,'Ab',1);cym(12,.8)
riff(12,[(0,72,.32),(.53,75,.18),(.8,78,.22),(1.3,77,.19),(1.52,75,.35),(2,72,.24),(2.29,70,.16),(2.52,72,.2),(2.79,75,.14),(3,78,.21),(3.26,80,.18),(3.51,82,.23)],'brass',.93)
for j,b in enumerate([12.34,12.98,13.51,14.09,14.69,15.2,15.6]):whoosh(b,.36,.96,-.38 if j%2==1 else .38)
snare(16);kick(16);bass(16,38,.31);stab(16,'D',.22,1.16)
drum(16,56,.085,.18)
drum(16.63,50,.089,-.12)
drum(16.84,45,.11,.12)
bass(16.84,38,.14)
stab(17,'G9',.42,.9);kick(17);bass(17,31,.62)
for i in range(8):
    hat(17+i*.25,.88 if i%2==0 else .64)
    n(17+i*.25,[62,65,67,71,74,77,79,83][i],.18,13,.074,-.25+i*.08)
    if i%2==1:drum(17+i*.25,38,.074+i*.009,.02,.28)
whoosh(17.03,.88);whoosh(17.88,.71,1.4)
chirp(17.54,1.41,301,1075,.051,0,.19)
snare(18,.75);bass(18,43,.36);kick(18.5,.81)
thump(19.12,1.21);drum(19.12,41,.16);drum(19.13,55,.064);bass(19.12,31,.3)
# Right shoe, left shoe, impossible aerial bicycle, then the split
kick(20);bass(20,36,.47);chop(20,'C6');drum(20,78,.085,-.21)
chirp(20.34,.65,183,833,.099,.36,.07,.1)
stab(21,'C6',.33,1);snare(21);drum(21,56,.061,.38)
bass(21,48,.3,1,1);n(21.04,76,.5,11,.096,.25)
drum(21.56,70,.054,-.29)
kick(22);bass(22,36,.38);chop(22,'C6')
chirp(22.11,.77,238,1007,.099,-.36,.072,.1)
stab(22.84,'C6',.34,1,True);drum(22.84,56,.07,-.38)
snare(22.9);n(22.9,79,.48,11,.096,-.25)
bass(22.84,43,.33)
drum(23.56,75,.08,.09)
for i in range(6):
    b=24+i*.5
    hat(b,.9);drum(b+.27,42,.029,.25,.12)
    if i%2==0:kick(b,.95)
    else:drum(b,39,.08,.32)
    bass(b,[34,41,44,46,43,35][i],.29,.9,i%2)
    chop(b+.25,'Bb' if i<4 else 'G9',.84)
riff(24,[(j/4,p,.19) for j,p in enumerate([74,77,74,70,68,70,74,77,79,77,74,71])],'pizz',.91)
snare(25);snare(26.52,.81)
whoosh(26.63,.37,1.8);thump(27,1.66);cym(27,.84)
stab(27,'C',.25,1.3);drum(27,41,.16)
boing(27.04,110,.84)
# A dry, almost silent break slides into the upside-down walk.
for b,pan,up in [(28,.31,True),(29,-.31,False)]:
    bass(b,32 if up else 31,.42)
    drum(b,37,.085,pan,.26)
    chirp(b+.025,.46,342 if up else 824,768 if up else 390,.077,pan,.037)
    chirp(b+.5,.46,768 if up else 390,342 if up else 821,.06,pan,.036)
    drum(b+.5,77 if up else 76,.075,-pan)
    chop(b+.49,'Ab' if up else 'G',.94)
kick(30,.82);drum(30.25,41,.11);drum(30.5,43,.08);drum(30.75,45,.096)
bass(30,31,.67);stab(30,'G9',.25,.86)
for i,p in enumerate([55,59,62,65,68,71]):
    n(30.48+i*.245,p,.25,45,.10,.12)
    n(30.48+i*.245,p+12,.16,12,.046,-.2)
whoosh(30.55,1.33,1.17,0)
snare(31.5,.65);hat(31.51,1,True)
groove(32,36,'C6',3)
riff(32,[(0,79,.32),(.53,75,.23),(.81,72,.17),(1.29,70,.14),(1.53,69,.27),(2,67,.37),(2.53,63,.14),(2.76,62,.17),(3.04,60,.29),(3.48,55,.24)],'low',1.08)
for j in range(4):
    drum(32+j,76+(j%2),.071,(-1)**j*.3,.28)
bell(35.92,91,.105,.29)
drum(35.93,75,.072,.21)
drum(36.51,77,.106,-.21)
chirp(36.84,1.18,805,138,.088,-.05,.06,.26)
whoosh(36.97,1,1.07)
thump(38.16,1.31);drum(38.16,43,.124);boing(38.18,146,.69)
chirp(39.25,.108,1310,949,.046,.01,.017)
# The second half takes the reed motif to the horn section.
groove(40,36,'C7',2);cym(40,.8)
riff(40,[(0,72,.17),(.25,76,.38),(.8,79,.12),(1,82,.25),(1.51,79,.17),(1.9,76,.22),(2.53,74,.18),(2.83,72,.28),(3.28,67,.14),(3.53,72,.26)],'brass')
for j,b in enumerate([40.25,41.,41.92,42.84,43.52]):
    pan=.46*(-1)**j
    drum(b,40,.089,pan,.26)
    whoosh(b-.3,.3,1.06,pan)
    boing(b,194+18*j,.60,pan,.28)
groove(44,29,'F',0)
riff(44,[(0,69,.29),(.54,72,.18),(.82,69,.23),(1.54,67,.36),(2,65,.36),(2.54,67,.22),(2.79,69,.16),(3.05,60,.45)],'bop')
for i in range(3):
    b=44.23+i
    n(b,57+i*3,.19,55,.052,-.17)
    drum(b+.29,74,.045,.2,.18)
chirp(46.84,.44,566,109,.076,.16,.1,.31)
thump(47.04,.7)
# Stair-step spring accents accelerate independently of the persistent hat pulse.
for i in range(8):
    hat(48+.5*i,.87 if i%2 else .61)
    if i%2:drum(48+.5*i,69,.043,-.18)
for i,b in enumerate([48,49.24,50.28,51.2]):
    pitch=[56,60,62,65][i]
    kick(b)
    bass(b,[32,39,31,38][i],.38,1.06)
    stab(b,'Ab' if i<2 else 'G9',.21,.79)
    boing(b+.03,[131,165,196,247][i],.96,(-1)**(i+1)*.28)
    n(b+.43,pitch+12,.27,12,.12,.13)
    n(b+.43,pitch,.27,67,.064,-.13)
    drum(b+.56,37,.081,.08)
snare(49,.62);snare(51,.64)
kick(52);bass(52,36,.34);drum(52.24,41,.112)
whoosh(52.23,.49,1.35)
chirp(52.23,.52,124,528,.081,0,.052)
for i in range(6):hat(52+i*.5,.82)
for i,b in enumerate([52.54,52.79,53,53.29,53.52,53.79,54.,54.28,54.52,54.78]):
    p=[60,62,64,67,69,70,72,74,76,79][i]
    n(b,p,.18,71,.076,.05)
    n(b,p-12,.17,45,.083,-.07)
    n(b+.009,p,.16,13,.064,.31)
    if i%2==0:chop(b,'C7',.85)
snare(53);kick(53.53,.7);bass(53.52,43,.28)
kick(54);bass(54,46,.39);snare(54.56,.76)
stab(55,'C7',.36,1.3,True);snare(55,.96);kick(55,1.15);cym(55,.73)
bell(55.01,91,.056);bass(55,36,.34)
drum(55.76,45,.11,-.15)
# A wind-up solo, three turns, six hits and a drumroll.
groove(56,39,'Eb',3);cym(56,.74)
riff(56,[(0,75,.31),(.5,79,.15),(.78,82,.19),(1,84,.35),(1.52,82,.24),(2,79,.22),(2.3,77,.16),(2.55,75,.23),(3,72,.14),(3.26,70,.18),(3.53,67,.24)],'bop',1.05)
for j,b in enumerate([56.44,57.24,57.94,58.64,59.29]):
    whoosh(b,.71,1.36,(-1)**j*.26)
    n(b, [63,67,70,72,75][j],.24,59,.06,(-1)**j*.3)
for j in range(8):hat(60+j*.5,.87,j==7)
for i,b in enumerate([60.12,60.44,61.04,61.52,61.8,62.4,62.65,62.92,63.2]):
    p=[60,63,67,60,70,72,60,72,68][i]
    if i in [0,3,5,7]:kick(b,.94)
    if i in [2,4,6,8]:snare(b,.86)
    if i in [0,1,2,3,4,5,8]:
        bass(b, [36,39,43,36,46,44,32,44,32][i],.22)
    stab(b,'Cm' if i<5 else 'Ab',.155,.83 if i%2 else .94)
    n(b,p+12,.163,59,.059+.025*(i%2),-.13)
    n(b,p,.16,12,.083,.18)
for i,p in enumerate([50,47,45,43]):drum(63.36+i*.16,p,.12-i*.008,.21-.13*i)
for i in range(4):
    kick(64+i,.87)
    bass(64+i,31,.76)
    chop(64+i+.52,'G9' if i<2 else 'G',.92,.28)
    hat(64+i+.5,.94,True)
    whoosh(64+i,.89,1.18,.23*(-1)**i)
for i,b in enumerate([64,64.5,65,65.25,65.5,65.75,66,66.25,66.5,66.75,67,67.125,67.25,67.375,67.50,67.625,67.75]):
    v=.54+.42*(b-64)/4
    drum(b,38,v*(.088 if i%2 else .123),.11*(-1)**i,.19)
    p=[55,59,62,65,67,68,71,74,77,79,80,79,77,74,71,68,65][i]
    n(b,p,.17,71,.041*v+.029,-.13)
    n(b,p,.19,12,.078,.15)
chirp(66.85,1.04,1026,155,.067,.12,.14)
thump(67.88,1.04)
for i,p in enumerate([60,64,67,72]):
    n(68.06+i*.166,p,.21,45,.078,.13)
    n(68.06+i*.166,p+12,.17,12,.071,-.2)
whoosh(68.06,.84,1.58,.12)
drum(68.72,38,.098,-.08,.21)
# A major-sixth false ending. The final little ping is the only movement in the held pose.
kick(69,1.12);thump(69,.8);snare(69,1.04);cym(69,1.22)
bass(69,36,1.54,1.09)
stab(69,'six',1.45,1.13)
for p,pan in [(48,-.3),(55,.31),(60,-.18),(64,.37),(69,-.34),(72,.03)]:
    n(69,p,1.43,48,.036,pan,'horn')
    n(69,p,1.12,0,.043,pan,'rhythm')
n(69,72,1.43,56,.085,.12,'horn')
n(69,48,1.44,58,.07,-.07,'horn')
bell(69.83,91,.124,.39);bell(69.97,96,.143,.44)
# Short stereo studio reflections, slapback, gentle peak control, and a silent tail.
def colored(x):
    return np.column_stack([filt(filt(y,59,'high'),15700) for y in x.T])
gains=dict(kit=1.02,bass=1.04,rhythm=.89,horn=1.0,tune=1.10,fx=1.02,air=1.13)
sends=dict(kit=.084,bass=.018,rhythm=.097,horn=.179,tune=.159,fx=.136,air=.03)
mix=np.zeros((N,2));wet=np.zeros_like(mix)
for name,track in tracks.items():
    x=track*gains[name]
    print(name,round(20*np.log10(rms(x)),2),round(abs(x).max(),2))
    mix+=x
    wet+=x*sends[name]
for i in [0,1]:
    t=S(.62)
    impulse=filt(rand(t),[300,6300-i*200],'band')*np.exp(-t*10)
    impulse[:round((.023+.004*i)*sr)]=0
    impulse/=sqrt((impulse**2).sum())
    for ts,v in [(.028,.53),(.045,.37),(.063,.23),(.084,.136)]:impulse[round((ts+.006*i)*sr)]+=v
    mix[:,i]+=signal.fftconvolve(wet[:,i],impulse)[:N]
    delay=round(sr*(.091+.025*i))
    mix[delay:,i]+=filt((tracks['tune']+tracks['horn'])[:-delay,1-i],5100)*.071
mix=np.column_stack([filt(y,31,'high') for y in mix.T])
# Soft-bus compression, with symmetric short lookahead to preserve attacks.
level=np.sqrt(np.maximum(1e-10,ndimage.uniform_filter1d((mix**2).mean(axis=1),3600)))
target=np.clip((level/.18)**.42,1,1.7)
mix/=ndimage.uniform_filter1d(target,2300)[:,None]
mix=np.tanh(mix*1.075)
mx=ndimage.maximum_filter1d(np.max(abs(mix),axis=1),1400)
mix/=ndimage.uniform_filter1d(np.maximum(1,mx/.882),690)[:,None]
mix=np.clip(mix,-.89,.89)
cut=1782*800
mix[cut-640:cut]*=np.linspace(1,0,640)[:,None]
mix[cut:]=0
print('final',abs(mix).max(),rms(mix))
for i in range(18):
    print(i*4,np.round([20*np.log10(rms(b)+1e-6) for b in np.split(mix[4*i*beat:(4*i+4)*beat],4)],1))
wavfile.write('score.wav',sr,(mix*32767).astype('int16'))
