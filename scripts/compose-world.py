"""Original instrumental soundscape loops for the world's locations.
Self-contained synthetic instruments; no sampled recordings or external songs.
Requires numpy, scipy and ffmpeg.
"""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
from tempfile import TemporaryDirectory
import subprocess

SR=32000
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/audio';OUT.mkdir(exist_ok=True)
def hz(n):return 440*2**((n-69)/12)
def ts(d):return np.arange(max(2,int(d*SR)))/SR
def env(t,a=.012,r=.1,decay=None):
 v=np.minimum(t/a,1)*np.minimum(np.maximum(0,(t[-1]+1/SR-t)/r),1)
 return v if decay is None else v*np.exp(-t/decay)
def add(out,x,start,amp,pan=0):
 pos=int(round(start*SR))%len(out)
 stereo=x[:,None]*amp*np.sqrt([(1-pan)/2,(1+pan)/2])[None,:]
 # Wrap release tails across the loop seam rather than clipping them.
 while len(stereo):
  n=min(len(out)-pos,len(stereo));out[pos:pos+n]+=stereo[:n];stereo=stereo[n:];pos=0
def keys(m,d):
 t=ts(d);p=2*np.pi*hz(m)*t
 x=(.70*np.sin(p)+.24*np.sin(2*p)*np.exp(-t/.3)+.13*np.sin(3*p)*np.exp(-t/.13)+.07*np.sin(4*p)*np.exp(-t/.09))
 x+=.14*np.sin(p*1.002+.4)*np.exp(-t/.45)
 return x*env(t,.006,.14,.6)
def harp(m,d):
 t=ts(d);p=2*np.pi*hz(m)*t
 return (np.sin(p+.8*np.exp(-t/.18)*np.sin(2*p))+.16*np.sin(2*p)+.08*np.sin(3*p))*env(t,.008,.11,.35)
def flute(m,d):
 t=ts(d);p=2*np.pi*hz(m)*np.cumsum(1+.0026*np.sin(t*2*np.pi*5.1)*np.minimum(t/.2,1))/SR
 return (.82*np.sin(p)+.17*np.sin(2*p)+.06*np.sin(3*p))*env(t,.055,.13,1.8)
def synth(m,d):
 t=ts(d);p=2*np.pi*hz(m)*np.cumsum(1+.004*np.sin(t*2*np.pi*5.0))/SR
 return (.67*np.sin(p)+.21*np.sin(2*p)+.11*np.sin(3*p)+.07*np.sin(2*np.pi*hz(m)*1.008*t))*env(t,.028,.10,1.1)
def pad(m,d):
 t=ts(d);f=hz(m)
 return (.6*np.sin(2*np.pi*f*t)+.22*np.sin(2*np.pi*f*.996*t+.8)+.17*np.sin(2*np.pi*f*1.004*t+.1)+.07*np.sin(4*np.pi*f*t))*env(t,.18,.35,2.9)
def bass(m,d):
 t=ts(d);p=2*np.pi*hz(m)*t
 return np.tanh(.9*np.sin(p)+.25*np.sin(2*p)+.09*np.sin(3*p))*env(t,.016,.10,.8)
def kick():
 t=ts(.26);p=2*np.pi*(44*t+69*.04*(1-np.exp(-t/.04)))
 return np.sin(p)*env(t,.003,.025,.075)
def noise(rng,d,lo,hi,decay):
 t=ts(d);n=signal.sosfilt(signal.butter(2,[lo,hi],btype='band',fs=SR,output='sos'),rng.normal(size=len(t)))
 return n*env(t,.002,.025,decay)
# Eight-bar original melodies. Values: onset, pitch, note duration in beats.
plaza=[
[(0,76,.7),(.75,79,.45),(1.5,81,.8),(2.5,79,.45),(3.25,74,.6)],
[(0,72,.85),(1.25,74,.45),(2,76,.65),(3,71,.75)],
[(0,74,.7),(.8,76,.45),(1.5,79,.8),(2.6,76,.4),(3.25,74,.6)],
[(0,72,1.1),(1.5,69,.55),(2.5,71,.48),(3.12,72,.7)],
[(0,76,.6),(.7,79,.4),(1.3,83,.7),(2.25,81,.7),(3.25,79,.6)],
[(0,76,.85),(1.25,74,.45),(2,72,.7),(3,71,.75)],
[(0,74,.7),(.8,76,.45),(1.5,79,.8),(2.6,81,.4),(3.25,83,.6)],
[(0,81,.7),(.85,79,.6),(1.6,76,.5),(2.3,72,1.35)]]
nature=[
[(0,74,1.05),(1.5,78,.55),(2.25,76,.7),(3.25,69,.55)],
[(0,71,.95),(1.4,73,.5),(2.2,74,1.45)],
[(0,78,.9),(1.15,81,.5),(1.9,83,.65),(2.8,78,.9)],
[(0,76,.9),(1.3,73,.6),(2.5,69,1.05)],
[(0,74,.9),(1.15,78,.6),(2.0,81,1.0),(3.35,78,.55)],
[(0,76,.8),(1.15,73,.6),(2,71,1.5)],
[(0,74,.8),(1.15,76,.65),(2.15,78,.75),(3.25,83,.55)],
[(0,81,.85),(1.25,78,.65),(2.35,74,1.35)]]
urban=[
[(0,67,.42),(.5,70,.35),(1.25,72,.4),(1.9,75,.5),(2.75,72,.35),(3.4,70,.48)],
[(0,67,.5),(.75,65,.4),(1.5,63,.55),(2.6,70,.4),(3.25,67,.6)],
[(0,65,.5),(.75,68,.4),(1.4,72,.7),(2.5,75,.48),(3.25,72,.55)],
[(0,70,.65),(1,67,.48),(2,63,.7),(3.1,65,.5)],
[(0,67,.42),(.5,70,.35),(1.25,72,.4),(1.9,79,.5),(2.75,75,.35),(3.4,72,.48)],
[(0,70,.5),(.75,67,.4),(1.5,65,.55),(2.6,68,.4),(3.25,70,.6)],
[(0,72,.45),(.65,75,.4),(1.4,77,.7),(2.5,75,.42),(3.2,72,.55)],
[(0,70,.65),(1,67,.5),(2,63,.7),(3.1,67,.5)]]
secret=[
[(0,72,1.3),(1.75,75,.65),(2.8,79,.85)],
[(0,77,.9),(1.5,72,.6),(2.5,70,1.05)],
[(0,69,.85),(1.3,72,.55),(2.3,77,1.25)],
[(0,75,1.0),(1.5,74,.55),(2.4,70,.65),(3.2,67,.6)],
[(0,72,.9),(1.25,75,.6),(2.3,79,1.25)],
[(0,82,.8),(1.25,77,.7),(2.3,75,.85)],
[(0,74,.85),(1.3,77,.55),(2.3,81,1.1)],
[(0,79,.95),(1.45,75,.7),(2.45,72,1.3)]]
gala=[
[(0,77,.85),(1,81,.72),(2,84,.75)],
[(0,82,.72),(.85,79,.6),(1.7,76,1.1)],
[(0,77,.72),(.85,81,.6),(1.7,86,1.1)],
[(0,84,.85),(1,79,.75),(2,76,.7)],
[(0,81,.8),(1,84,.75),(2,88,.75)],
[(0,86,.75),(.85,82,.6),(1.7,79,1.1)],
[(0,77,.72),(.85,81,.6),(1.7,79,1.1)],
[(0,76,.9),(1.1,77,1.65)]]
battle=[
[(0,74,.3),(.5,77,.35),(1,81,.65),(2,79,.35),(2.5,77,.35),(3.1,74,.7)],
[(0,72,.45),(.75,74,.5),(1.5,77,.45),(2.3,79,.55),(3.1,81,.65)],
[(0,82,.4),(.65,81,.4),(1.4,77,.7),(2.3,74,.5),(3.1,70,.65)],
[(0,69,.6),(1.0,72,.55),(2,76,.7),(3,77,.75)],
[(0,74,.3),(.5,77,.35),(1,81,.65),(2,84,.35),(2.5,81,.35),(3.1,77,.7)],
[(0,79,.45),(.75,81,.5),(1.5,84,.45),(2.3,81,.55),(3.1,77,.65)],
[(0,82,.4),(.65,81,.4),(1.4,77,.7),(2.3,74,.5),(3.1,76,.65)],
[(0,77,.6),(1,76,.55),(2,74,.7),(3,69,.75)]]
# Root plus chord voicing, 8-bar harmonic cycles. Gala uses 3/4.
major=[(36,[60,64,67,74]),(43,[59,62,67,69]),(41,[57,60,65,69]),(43,[59,62,67,74])]
dmajor=[(38,[62,66,69,76]),(47,[59,62,66,69]),(43,[59,62,67,71]),(45,[61,64,69,71])]
ebminor=[(39,[63,67,70,74]),(36,[60,63,67,70]),(41,[60,65,68,72]),(43,[62,65,67,70])]
minor=[(36,[60,63,67,70]),(34,[58,62,65,69]),(41,[60,65,69,72]),(43,[59,62,67,70])]
fmajor=[(41,[60,65,69,72]),(36,[60,64,67,72]),(46,[58,62,65,70]),(36,[60,64,67,70])]
dminor=[(38,[62,65,69,76]),(36,[60,64,67,74]),(34,[58,62,65,69]),(33,[57,61,64,69])]
specs={
'plaza':(95,4,major,plaza,'pop'),
'nature':(76,4,dmajor,nature,'flute'),
'urban':(103,4,ebminor,urban,'groove'),
'secret':(72,4,minor,secret,'harp'),
'gala':(98,3,fmajor,gala,'waltz'),
'battle':(123,4,dminor,battle,'pulse')}
def render(name,spec):
 bpm,beats,prog,motif,style=spec;q=60/bpm;duration=q*beats*8
 N=round(duration*SR);music=np.zeros((N,2));drums=np.zeros_like(music)
 rng=np.random.default_rng(sum(map(ord,name))*83)
 main=flute if style=='flute' else harp if style=='harp' else keys if style=='waltz' else synth
 soft=style in ['flute','harp','waltz']
 for bar,phrase in enumerate(motif):
  root,tones=prog[bar%4];start=bar*beats*q
  for j,n in enumerate(tones):add(music,pad(n,beats*q+.25),start,.031 if soft else .036,-.45+j*.30)
  if style=='waltz':
   add(music,keys(root+12,.68),start,.105,-.15)
   for beat in [1,2]:
    for j,n in enumerate(tones[1:]):add(music,keys(n,.55),start+beat*q,.035,(-.45+j*.45))
  else:
   bass_pattern=[(0,root,.8),(2,root+7,.65)] if soft else [(0,root,.65),(.8,root+12,.25),(1.5,root,.42),(2,root,.60),(2.8,root+7,.26),(3.45,root+12,.4)]
   for step,n,d in bass_pattern:add(music,bass(n,d*q+.04),start+step*q,.078 if soft else .115)
   arp=[0,2,1,3,2,0,3,1] if bar%2==0 else [1,3,2,0,2,3,1,0]
   for j,index in enumerate(arp):
    offset=j*.5*q
    add(music,harp(tones[index]+(12 if index<2 else 0),.5),start+offset,.032 if soft else .045,(-1)**j*.36)
  for step,pitch,d in phrase:
   sig=main(pitch,d*q+.11);amp=.102 if soft else .13
   add(music,sig,start+step*q,amp,.04)
   add(music,sig,start+step*q+q*.67,amp*.17,-.38)
   if bar>=4 and not soft and step in [0,2]:add(music,synth(pitch-12,d*q+.04),start+step*q,.025,-.27)
  if not soft:
   ksteps=[0,2] if style=='pop' else [0,1.5,2,3.1] if style=='groove' else [0,1,2,3]
   for step in ksteps:add(drums,kick(),start+q*step,.071 if style=='pop' else .105)
   for step in [1,3]:add(drums,noise(rng,.18,800,8200,.044),start+q*step,.038 if style=='pop' else .057,.08)
   for step in np.arange(.5,beats,.5):add(drums,noise(rng,.075,5600,13900,.018),start+q*step,.011 if style=='pop' else .016,(-1)**int(step*2)*.28)
 # Periodic room reflections are circular, preventing cut tails at the repeat.
 base=music+drums;mix=base.copy()
 for d,gain in [(0.031,.047),(0.052,.042),(.089,.023),(.148,.016)]:
  mix+=np.roll(base[:,::-1],int(d*SR),axis=0)*gain
 mix=np.tanh(mix*1.38);mix*=.81/max(np.abs(mix).max(),.001)
 with TemporaryDirectory() as tmp:
  wav=Path(tmp)/f'{name}.wav';wavfile.write(wav,SR,(mix*32767).astype(np.int16))
  out=OUT/f'world-{name}.mp3'
  subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(wav),'-codec:a','libmp3lame','-b:a','88k',str(out)],check=True)
  print(name,'duration',round(duration,2),'peak',round(np.max(np.abs(mix)),3),'rms',round(np.sqrt(np.mean(mix**2)),3),'bytes',out.stat().st_size,flush=True)
if __name__=='__main__':
 for name,spec in specs.items():render(name,spec)
