"""Procedural stereo Foley. Events take seconds on the final dialogue clock."""
import numpy as np
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import uniform_filter1d,maximum_filter1d
from scipy.io.wavfile import write
SR=48000

def design(voice,bed,out,clock=None,lines=None):
    voice=resample_poly(voice,2,1).astype('f')
    fx=np.zeros((len(voice),2),'f');rng=np.random.default_rng(308)
    events=[]
    # Attack, duration, low/high band, pitch sweep, level. Multiple layers per gesture.
    textures={
     'metal':[(.001,.052,950,8400,0,0,.19),(.002,.22,0,0,446,419,.088),(.001,.41,0,0,1320,1312,.037)],
     'rubber':[(.008,.14,130,500,0,0,.17),(.004,.16,0,0,220,64,.12),(.015,.12,0,0,875,330,.034)],
     'servo':[(.06,.32,780,1350,0,0,.055),(.04,.26,0,0,218,615,.043),(.07,.23,0,0,430,1214,.02)],
     'spark':[(.001,.044,2200,9500,0,0,.18),(.002,.15,0,0,2100,580,.045)],
     'rush':[(.16,.42,170,920,0,0,.14),(.14,.35,1300,4900,0,0,.072)],
     'rope':[(.02,.15,320,1800,0,0,.11),(.006,.06,1350,3900,0,0,.067)],
     'ratchet':[(.001,.048,550,4500,0,0,.108),(.001,.064,0,0,398,287,.065)],
     'snap':[(.002,.11,210,1450,0,0,.17),(.001,.06,2100,7300,0,0,.1),(.004,.1,0,0,210,87,.094)],
     'wing':[(.038,.19,1750,6600,0,0,.067),(.04,.17,320,900,0,0,.067)]}
    def cue(kind,at,pan=0,gain=1):
        events.append([kind,round(at,3)])
        speed=rng.uniform(.88,1.12);start=round(at*SR)
        for attack,d,lo,hi,f,end,vol in textures[kind]:
            n=round(d*SR/speed);t=np.arange(n)/SR*speed
            if lo:
                x=sosfilt(butter(2,[lo,hi],fs=SR,btype='bandpass',output='sos'),rng.normal(size=n));x/=2.35*x.std()
            else:x=np.sin(np.pi*2*t*(f+(end-f)*t/(2*d)))
            x*=gain*vol*np.minimum(1,t/attack)*np.exp(-5*np.maximum(0,t-attack)/d)*np.minimum(1,(d-t)/.012)
            pos=pan if kind!='rush' else pan*(1-2*t/d)
            for ch,side in enumerate([-1,1]):
                j=start+round(max(0,-side*pan)*23)
                if j<0 or j>=len(fx):continue
                y=fx[j:j+n,ch];y+=(x*np.sqrt((1+side*pos)/2))[:len(y)]
    if clock:
        for t in [1.1,2.4,7,10.2,10.84,11.48,13.5,17.1,19.4,22,24,48.7,50,70.3,71.8,83,94.7,97.3,100.4,110,115.6,121.8,124.2]:
            cue('servo',clock(t),-.36);cue('ratchet',clock(t)+.23,-.36)
        for t in [16.6,18.4,20,48.9,70.6,99.9,110.7,115.6,117.3,118.3]:
            for j in range(5):cue('wing',clock(t)+j*.092,.58-j*.26)
        for t in [16.8,49.1,50.4,67.2,67.52,71.9,100.45,124.1,126.5]:cue('rubber',clock(t),-.32)
        for t in [31,33.5,36,55,57.5,61,72.5,75,83,105,106.6,108]:
            cue('spark',clock(t)+.09,-.51,.68);cue('spark',clock(t)+.16,.5,.45)
        for t in [39,64,88,100.45,124,133]:cue('metal',clock(t)+.02,.37,.8)
        for j in range(3):cue('ratchet',clock(133.2+j*.45),.43)
    else:
        at=lambda i:lines[i]['start']
        for i in [1,2,5,9,11,16,20,22,24,25,27,28,29,31,32,34,35]:cue('rush',at(i)-.17,.85)
        for i in [0,4,6,7,11,15,19,20,24,28,31,33,35]:cue('servo',at(i)+.1,.53)
        for i in [2,5,11,16,22,26,32,35]:
            cue('metal',at(i)+.04,-.26);cue('snap',at(i)+.14,.12)
        for i in [6,7,13,15,22,24,25,35]:
            for j in range(5):cue('rope',at(i)+.17*j,.24)
        for j,t in enumerate(np.arange(at(22)+1.4,at(26),.19)):
            cue('ratchet',t,.2,.59);cue('rope',t+.057,-.22,.42)
        for i in [29,30,32]:
            for j in range(14):cue('spark',at(i)+rng.uniform(.09,1.77),rng.uniform(-.9,.9),.6)
        for j in range(6):cue('rubber',lines[-1]['end']+.13+j*.8,.5)
    print(len(events),'additional foley events',flush=True)
    write(out.with_name(out.stem+'-foley.wav'),SR,(np.clip(fx,-1,1)*32767).astype('int16'))
    duck=uniform_filter1d(np.minimum(1,maximum_filter1d(abs(voice),6500)*6),4400)
    mix=voice[:,None]+(bed+fx)*(1-.59*duck[:,None])
    mix*=.865/max(.01,np.max(abs(mix)))
    write(out,SR,np.rint(mix*32767).astype('int16'))