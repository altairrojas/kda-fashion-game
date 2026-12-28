"""Original instrumental loops for K/DA Fashion World; no outside musical material.
Every scored action is two quarter notes apart (0.55 seconds per quarter).
Rendered tracks have a short pickup, eight bars of playable music, and a cadence.
"""
import numpy as np
from scipy import signal
from scipy.io import wavfile
from pathlib import Path
import subprocess
SR=44100; TOTAL=23.0; Q=.55; DOWN=1.30
root=Path(__file__).resolve().parents[1]; out=root/'public/audio'; out.mkdir(exist_ok=True)
def hz(m):return 440*2**((m-69)/12)
def env(t,attack=.015,release=.08,decay=None):
 d=t[-1]+1/SR
 a=np.minimum(1,t/max(attack,.0001))*np.minimum(1,np.maximum(0,d-t)/max(release,.0001))
 return a if decay is None else a*np.exp(-t/decay)
def low(x,cut):
 return signal.sosfilt(signal.butter(2,cut,fs=SR,output='sos'),x)
def band(x,lo,hi):
 return signal.sosfilt(signal.butter(2,[lo,hi],btype='band',fs=SR,output='sos'),x)
def time(d):return np.arange(max(8,round(d*SR)))/SR
def add(dst,x,sec,amp=1.,pan=0.):
 i=round(sec*SR);begin=max(0,-i);i=max(0,i);n=min(len(x)-begin,len(dst)-i)
 if n<=0:return
 x=x[begin:begin+n]*amp
 dst[i:i+n,0]+=x*np.sqrt((1-pan)/2);dst[i:i+n,1]+=x*np.sqrt((1+pan)/2)
def lead(m,d,style):
 t=time(d);f=hz(m);vib=.0028*np.sin(2*np.pi*5.2*t)*np.minimum(t/.14,1)
 phase=2*np.pi*f*np.cumsum(1+vib)/SR
 if style=='neon':
  x=.70*np.sin(phase)+.22*np.sin(2*phase+.12)+.12*np.sin(3*phase)+.085*np.sin(2*np.pi*f*1.006*t)
  x+=.09*np.sin(phase+0.95*np.exp(-t/.10)*np.sin(2*phase))
 else:
  x=.77*np.sin(phase)+.13*np.sin(2*phase)+.12*np.sin(3*phase)*np.exp(-t/.23)+.09*np.sin(2*np.pi*f*1.003*t)
 return x*env(t,.019,.10,.9)
def pluck(m,d,style):
 t=time(d);p=2*np.pi*hz(m)*t
 x=np.sin(p+1.9*np.exp(-t/.12)*np.sin(2*p))+.18*np.sin(2*p)*np.exp(-t/.08)+.12*np.sin(p*1.007)
 return x*env(t,.006,.06,.24 if style=='neon' else .36)
def bass(m,d,style):
 t=time(d);p=2*np.pi*hz(m)*t
 x=.84*np.sin(p)+.27*np.sin(2*p)+.12*np.sin(3*p)+.05*np.sin(4*p)
 x=np.tanh(x*1.2)
 return x*env(t,.011,.045,.85)
def pad(m,d,style):
 t=time(d);f=hz(m)
 x=.55*np.sin(2*np.pi*f*t)+.27*np.sin(2*np.pi*f*.997*t+.3)+.21*np.sin(2*np.pi*f*1.003*t+.7)+.09*np.sin(4*np.pi*f*t)
 return x*env(t,.16,.25,3.3)
def kick():
 t=time(.32);p=2*np.pi*(45*t+63*.045*(1-np.exp(-t/.045)))
 return np.sin(p)*np.exp(-t/0.085)*np.minimum(t/.003,1)
def snare(rng):
 t=time(.25);n=band(rng.normal(size=len(t)),700,9500)
 tone=.20*np.sin(2*np.pi*185*t)*np.exp(-t/.085)
 return (n*np.exp(-t/.048)+tone)*np.minimum(t/.0018,1)
def hat(rng,opened=False):
 t=time(.22 if opened else .07);n=band(rng.normal(size=len(t)),6100,14500)
 return n*np.exp(-t/(.062 if opened else .017))*np.minimum(t/.0018,1)
def echo(dst,x,start,amp,pan,style):
 add(dst,x,start,amp,pan);add(dst,x,start+Q*0.75,amp*(.27 if style=='rose' else .19),-pan*.8)
 add(dst,x,start+Q*1.5,amp*.095,pan*.9)
# Original melodic ideas use distinct varying phrases over a changing harmony.
# Timings are in beats within each measure; each tuple is onset, MIDI pitch, length.
NEON=[
[(0,74,.7),(.75,77,.45),(1.5,81,.75),(2.5,79,.45),(3.,76,.78)],
[(0,77,.55),(.75,74,.55),(1.5,70,.88),(2.75,72,.45),(3.25,74,.55)],
[(0,76,.7),(1,72,.45),(1.5,69,.77),(2.5,72,.45),(3.25,76,.55)],
[(0,79,.68),(.75,76,.55),(1.5,74,.55),(2.25,72,1.1),(3.65,69,.25)],
[(0,74,.65),(.75,77,.4),(1.25,79,.65),(2,81,.75),(3.0,84,.85)],
[(0,82,.7),(.75,77,.45),(1.5,74,.7),(2.5,77,.55),(3.25,79,.55)],
[(0,81,.6),(.75,76,.45),(1.5,72,.85),(2.75,76,.45),(3.25,77,.55)],
[(0,79,.65),(.75,81,.5),(1.5,76,.6),(2.25,74,1.55)],
[(0,77,.65),(1,76,.6),(2,72,.65),(3,69,.65)],
[(0,74,2.25),(2.5,81,.7),(3.25,74,.45)]]
ROSE=[
[(0,76,.85),(1.25,78,.55),(2,81,1.1),(3.4,78,.5)],
[(0,74,.8),(1.0,76,.5),(1.75,73,.8),(2.75,69,1.04)],
[(0,71,.75),(.9,74,.65),(1.75,78,.8),(3.0,76,.8)],
[(0,73,1.07),(1.5,71,.6),(2.4,69,1.5)],
[(0,76,.65),(.75,78,.55),(1.5,81,.75),(2.5,85,.55),(3.25,83,.65)],
[(0,81,.85),(1.25,78,.55),(2,76,.75),(3,74,.75)],
[(0,71,.8),(1.0,74,.65),(2,78,.55),(2.75,81,.9)],
[(0,80,.8),(1.25,76,.6),(2,73,.75),(3,74,.7)],
[(0,78,.7),(1,76,.7),(2,74,.7),(3,73,.7)],
[(0,74,2.6),(3,69,.6)]]
def build(style):
 rng=np.random.default_rng(415 if style=='neon' else 902)
 music=np.zeros((round(SR*TOTAL),2));drums=np.zeros_like(music)
 if style=='neon':
  chords=[(38,[62,65,69,76]),(34,[58,62,65,69]),(41,[60,65,67,69]),(36,[60,64,67,74]),(38,[62,65,69,76]),(34,[58,62,65,69]),(41,[60,65,67,69]),(36,[60,64,67,74]),(34,[58,62,65,69]),(38,[62,65,69,76])]
  melody=NEON
 else:
  chords=[(38,[62,66,69,76]),(42,[61,66,69,73]),(43,[62,67,71,76]),(45,[61,64,69,71]),(38,[62,66,69,76]),(42,[61,66,69,73]),(43,[62,67,71,76]),(45,[61,64,69,71]),(43,[62,67,71,76]),(38,[62,66,69,76])]
  melody=ROSE
 # Original pickup arpeggio builds anticipation before first score light.
 for i,m in enumerate([62,69,76,81] if style=='neon' else [66,73,76,81]):
  echo(music,pluck(m,.48,style),.2+i*.24,.051,(-1)**i*.32,style)
 for bar,(root,tones) in enumerate(chords):
  start=DOWN+bar*4*Q
  if start>=TOTAL:break
  fade=1 if bar<8 else .82 if bar==8 else .60
  for i,m in enumerate(tones):
   add(music,pad(m,2.38,style),start,.049*fade,(-.52+i*.33))
  # Defined, warm bass groove with counter-rhythms and octave articulation.
  pattern=[(0,root,.58),(.75,root+12,.18),(1.0,root,.37),(1.5,root,.34),(2,root,.65),(2.8,root+7,.24),(3.25,root+12,.37)] if style=='neon' else [(0,root,.92),(1.25,root+12,.40),(2,root,.83),(3.25,root+7,.44)]
  for step,m,d in pattern:add(music,bass(m,d*Q+.07,style),start+step*Q,.134*fade)
  # Interlocking eighth-note chord plucks, stereo spread, never just a drum beat.
  arps=[0,2,1,3,2,0,3,1] if bar%2==0 else [0,1,3,2,1,2,0,3]
  for step,j in enumerate(arps):
   if bar==9 and step>4:break
   echo(music,pluck(tones[j]+(12 if j<2 else 0),.39,style),start+step*.5*Q,.055*fade,(-.30 if step%2==0 else .30),style)
  for step,m,d in melody[bar]:
   echo(music,lead(m,d*Q+.065,style),start+step*Q,.126*fade,.09,style)
   if bar in [4,5,6,7] and step in [0,2]:
    echo(music,lead(m-12,d*Q+.045,style),start+step*Q,.025*fade,-.28,style)
  if bar<9:
   ksteps=[0,1,2,3] if style=='neon' else [0,1.5,2,3.25]
   for k in ksteps:add(drums,kick(),start+k*Q,.105*fade)
   for k in [1,3]:add(drums,snare(rng),start+k*Q,.071*fade,.07)
   for k in np.arange(.5,4,.5):
    add(drums,hat(rng,k in [1.5,3.5]),start+k*Q,.019*fade,(-.35 if round(k*2)%2 else .35))
  else:
   add(drums,kick(),start,.07);add(drums,hat(rng,True),start,.025)
 # Light acoustic-like sidechain duck, smooth ending.
 t=np.arange(len(music))/SR;phase=((t-DOWN)%Q)/Q
 duck=np.where(t>=DOWN,1-(.12 if style=='neon' else .05)*np.exp(-phase*7),1)
 mix=music*duck[:,None]+drums
 # Gentle stereo studio coloration: short reverb taps, lightly compress.
 dry=mix.copy()
 for delay,amt in [(.031,.045),(.043,.045),(.083,.025),(.117,.018)]:
  n=round(delay*SR);mix[n:]+=dry[:-n,::-1]*amt
 mix=np.tanh(mix*1.45)
 fadeout=np.minimum(1,np.maximum(0,(TOTAL-t)/1.1));fadein=np.minimum(1,t/.08)
 mix*=fadein[:,None]*fadeout[:,None]
 mix*=.87/max(1e-6,np.max(np.abs(mix)))
 wav=root/f'concert-{style}.wav';wavfile.write(wav,SR,(mix*32767).astype(np.int16))
 mp3=out/f'concert-{style}.mp3'
 subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(wav),'-codec:a','libmp3lame','-q:a','4',str(mp3)],check=True)
 wav.unlink(missing_ok=True)
 print(style,'peak',round(np.max(np.abs(mix)),3),'rms',round(np.sqrt(np.mean(mix**2)),3),'bytes',mp3.stat().st_size)
for style in ['neon','rose']:build(style)
