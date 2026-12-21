import os
import ctypes as ct
import numpy as np
from scipy import signal,ndimage
from scipy.io import wavfile
from functools import lru_cache
from math import pi,sqrt,log
rng=np.random.default_rng(633)
sr=48000
beat=20000
N=72*beat
T=np.pi*2
# A dry monophonic sampler. All sequencing, articulations and spatialization follow the film cue sheet.
lib=ct.CDLL('libfluidsynth.so.3')
ptr=ct.c_void_p
i32=ct.c_int
s8=ct.c_char_p
def link(func,ins=[],out=i32):
    f=getattr(lib,func)
    f.restype=out
    f.argtypes=ins
    return f
cfg=link('new_fluid_settings',[],ptr)()
seti=link('fluid_settings_setint',[ptr,s8,i32])
setn=link('fluid_settings_setnum',[ptr,s8,ct.c_double])
setn(cfg,b'synth.sample-rate',sr)
seti(cfg,b'synth.reverb.active',0)
seti(cfg,b'synth.chorus.active',0)
seti(cfg,b'synth.threadsafe-api',0)
sy=link('new_fluid_synth',[ptr],ptr)(cfg)
sf=link('fluid_synth_sfload',[ptr,s8,i32])(sy,os.fsencode(os.getenv('SOUNDFONT','/usr/share/sounds/sf2/TimGM6mb.sf2')),1)
if sf < 0: raise RuntimeError('Set SOUNDFONT to a readable TimGM6mb.sf2 file')
select=link('fluid_synth_program_select',[ptr,i32,i32,i32,i32])
on=link('fluid_synth_noteon',[ptr,i32,i32,i32])
off=link('fluid_synth_noteoff',[ptr,i32,i32])
stop=link('fluid_synth_all_sounds_off',[ptr,i32])
write=link('fluid_synth_write_float',[ptr,i32,ptr,i32,i32,ptr,i32,i32])
def run(n):
    n=(n+63)//64*64
    a=np.zeros(n,np.float32)
    b=np.zeros(n,np.float32)
    write(sy,n,a.ctypes.data,0,1,b.ctypes.data,0,1)
    return (a+b)*.5
def rms(x):return np.mean(x*x)**.5
def norm(x):
    win=960
    a=x[:len(x)//win*win].reshape(-1,win)
    v=max(.000001,np.sqrt((a*a).mean(axis=1).max()),np.max(abs(x))*.18)
    return x/v
def filt(x,f0,how='low',n=2):
    return signal.sosfilt(signal.butter(n,f0,btype=how,fs=sr,output='sos'),x)
@lru_cache(maxsize=1000)
def sample(prog,pitch,length,vel):
    ch=9 if prog==-1 else 0
    stop(sy,ch)
    run(128)
    select(sy,ch,sf,128 if prog==-1 else 0,max(0,prog))
    on(sy,ch,int(pitch),int(vel))
    x=run(int(beat*length))
    off(sy,ch,int(pitch))
    x=np.r_[x,run(int(sr*(.35 if prog!=-1 else .12)))].astype(float)
    stop(sy,ch)
    x=filt(x,32,'high')
    nz=np.flatnonzero(abs(x)>np.max(np.abs(x))*.045)
    if len(nz):
        x=x[max(0,min(int(sr*.019),nz[0]-64)):]
    x[:32]*=np.linspace(0,1,32)
    x[-1900:]*=np.linspace(1,0,1900)
    return norm(x)
tracks={}
for s in ['kit','bass','rhythm','horn','tune','fx','air']:tracks[s]=np.zeros((N,2))
def put(t,data,vol,pan=0,bus='tune'):
    j=int(round(beat*t))
    v=min(N-j,len(data))
    if v<=0:return
    x=data[:v]
    if j<0:
        x=x[-j:]
        j=0
    gain=vol*np.array([sqrt(1-pan),sqrt(1+pan)])
    tracks[bus][j:j+len(x)]+=x[:,None]*gain
def n(t,pitch,dur,prog,volume,pan=0,bus='tune',vel=105):
    put(t,sample(prog,pitch,dur,vel),volume,pan,bus)
def S(d):
    return np.arange(round(sr*d))/sr
def phase(f):
    return T/sr*np.cumsum(f)
def env(x,a,d):
    return (1-np.exp(-x/a))*np.exp(-x/d)
def rand(x):return rng.normal(size=len(x))
def Hz(n):return 440*2**((n-69)/12.)
def fade(x,f=.006):
    a=round(sr*f)
    x[:a]*=np.linspace(0,1,a)
    x[-a:]*=np.linspace(1,0,a)
    return x
def kick(b,v=1):
    t=S(.32)
    a=phase(49+117*np.exp(-t*45)+94*np.exp(-t*190))
    y=np.sin(a+.22)*env(t,.001,.082)+.27*np.sin(a*2)*env(t,.002,.033)
    y+=.17*filt(rand(t),4500)*env(t,.0001,.006)
    put(b,fade(np.tanh(y*1.85),.0012),.45*v,0,'kit')
    n(b,36,.43,-1,.124*v,0,'kit',114)
def snare(b,v=1):
    n(b,38,.5,-1,.163*v,-.06,'kit',113)
    t=S(.22);a=phase(186+135*np.exp(-t*60))
    y=np.sin(a)*env(t,.0008,.045)+.5*np.sin(a*1.79)*env(t,.001,.028)
    y+=filt(rand(t),[1700,10200],'band')*env(t,.0004,.049)
    put(b,fade(y,.001),.18*v,.03,'kit')
    for j in range(3):
        t=S(.18);x=filt(rand(t),[850,8000],'band',3)*env(t,.0003,.008 if j<2 else .04)
        put(b+.021*j,norm(x),v*(.028+.013*j),(.35 if j%2==1 else -.35),'kit')
def hat(b,v=1,openhat=False):
    t=S(.35 if openhat else .105)
    a=filt(rand(t),[6800,14700],'band',3)
    y=(a+.3*np.sin(7470*T*t)*np.sin(2134*T*t))*env(t,.0005,.058 if openhat else .018)
    put(b,norm(fade(y,.0004)),.048*v,.28,'kit')
    if openhat:n(b,46,.38,-1,.035*v,.22,'kit')
def drum(b,p,v=.075,pan=0,d=.4):
    n(b,p,d,-1,v,pan,'kit')
def cym(b,v=1):drum(b,49,.073*v,-.25,2.9)
def bass(b,p,d=.39,v=1,accent=0):
    n(b,p,d,33 if not accent else 36,.115*v,0,'bass',110)
    t=S(d*beat/sr+.085)
    a=phase(Hz(p)*(1+.087*np.exp(-t*120)))
    wav=(np.sin(a)+.22*np.sin(2*a+.45)+.13*np.sin(3*a-.15)*np.exp(-t*6))
    wav*=env(t,.003,.41)*np.exp(-np.clip(t-d*beat/sr,0,None)*56)
    put(b,fade(wav,.002),.13*v,0,'bass')
def chirp(b,d,f1,f2,v=.06,pan=0,wob=0,form=0):
    t=S(d*beat/sr);z=t/t[-1]
    hz=f1*(f2/f1)**(.5-.5*np.cos(pi*z))
    ph=phase(hz*(1+wob*np.sin(t*60)*np.exp(-t*4)))
    y=np.sin(ph)+(.15+form)*np.sin(2*ph+.46)+.12*np.sin(3*ph-.53)
    put(b,norm(y*np.sin(pi*z)**.67),v,pan,'fx')
def boing(b,f=190,v=1,pan=0,d=.46):
    t=S(d)
    ph=phase(f*(1+.61*np.sin(72*t-1.06)*np.exp(-7.5*t)+.49*np.exp(-9*t)))
    y=(np.sin(ph)+.37*np.sin(ph*2)+.32*np.sin(ph*3)+.18*np.sin(ph*6))*env(t,.001,.100)
    put(b,norm(fade(y)),v*.115,pan,'fx')
def whoosh(b,d=.42,v=1,pan=0):
    t=S(d*beat/sr);z=t/t[-1]
    x=filt(rand(t),[350,2000],'band')*.74+filt(rand(t),[2100,10500],'band')*.19
    x*=np.sin(pi*z)**2
    put(b,norm(x),.044*v,pan,'air')
def bell(b,p=96,v=.095,pan=.22):
    t=S(.82);a=Hz(p)*t*T
    x=sum(amp*np.sin(f*a)*env(t,.0014,.19/f**.7) for f,amp in [(1,1),(2.008,.46),(3.09,.16),(4.294,.09)])
    put(b,norm(fade(x,.001)),v,pan,'fx')
def thump(b,v=1):
    t=S(.38)
    x=np.sin(phase(44+145*np.exp(-t*39)))*env(t,.001,.074)+.31*filt(rand(t),1000)*env(t,.001,.061)
    put(b,norm(fade(x,.002)),.19*v,0,'fx')
if __name__=='__main__':
    for instr,nn in [(33,36),(36,40),(11,72),(67,50),(71,75),(45,60),(-1,38),(-1,51),(61,64),(59,62),(7,62),(81,74)]:
        x=sample(instr,nn,.55,110)
        print(instr,nn,rms(x),x.max())
