"""Build the score, dialogue, loudness envelope and absolute cue times."""
from pathlib import Path
import numpy as np,json,wave,sys,subprocess
from foley import design
from scipy.signal import resample_poly
root=Path(__file__).parent
tmp=Path('review')
S=24000
def write(name,a):
 with wave.open(str(tmp/(name+'.wav')),'wb') as f:
  f.setparams((1,2,S,0,'NONE','NONE'))
  f.writeframes((np.clip(a,-1,1)*32766).astype('<i2').tobytes())
from align import get
lines=[]
cursor=int(.29*S); clips=[]
drydir=tmp/'pulley-voice'
drydir.mkdir(exist_ok=True)
plan=[]
for i in range(36):
 line,a=get(i)
 lines.append(line)
 # Active-speech level, with gentle limiting for exuberant takes.
 a=a-np.mean(a)
 level=np.sqrt(np.mean(a[np.abs(a)>.012]**2))
 a=.93*np.tanh(a*(.169/level))
 a[:120]*=np.linspace(0,1,120)
 a[-300:]*=np.linspace(1,0,300)
 line.update(start=cursor/S,end=(cursor+len(a))/S)
 name=f'{i:02}.wav'
 write('pulley-voice/'+Path(name).stem,a)
 plan.append(dict(wav=name,speaker=line['speaker'],text=line['caption'],start=cursor/S))
 clips.append((cursor,a,line['speaker']))
 cursor+=len(a)+round(line['gap']*S)
planpath=drydir/'alignment.json'
planpath.write_text(json.dumps(plan,ensure_ascii=False),'utf8')
subprocess.run([sys.executable,'-X','utf8',Path.home()/'.codex/skills/persian-motion-video/scripts/align_fa.py',planpath],check=True)
captions=json.loads((drydir/'alignment/aligned.json').read_text('utf8'))
assert all(1<=len(g)<=2 for _,g in captions)
for l in lines:
 phrases=[g for sp,g in captions if l['start']-.001<=g[0][0]<l['end']]
 l['groups']=[len(g) for g in phrases];l['timing']=sum(phrases,[])
 assert [w for _,_,w in l['timing']]==l['caption'].split()
 l['words']=[[round(a-l['start'],4),round(b-a,4),w] for a,b,w in l['timing']]
finale=lines[-1]['end']+.13
duration=np.ceil((finale+5.25)*24)/24
speech=np.zeros(round(duration*S))
mouth=speech.copy()
for i,a,sp in clips:
 speech[i:i+len(a)]=a
 if sp=='r':mouth[i:i+len(a)]=a
amp=np.sqrt(np.mean(mouth.reshape(-1,1000)**2,axis=1))
env=np.clip((np.convolve(amp,[.17,.69,.14],'same')-.009)*9,0,1)
write('dialogue-v2',speech)
score=speech*0
rng=np.random.default_rng(42)
def note(at,f,d,gain,end=None,noise=False):
 i=round(at*S); t=np.arange(round(S*d))/S
 if i<0 or i+len(t)>len(score):return
 phase=2*np.pi*(f*t+((end or f)-f)*t*t/(2*d))
 osc=rng.normal(0,.35,len(t)) if noise else (np.sin(phase)+.23*np.sin(phase*2)+.09*np.sin(phase*3))
 score[i:i+len(t)]+=gain*osc*np.minimum(t*220,1)*np.exp(-4*t/d)*np.minimum(1,(d-t)*120)
def at(i):return lines[i]['start']
def hz(m):return 440*2**((m-69)/12)
# Original plucked synth ostinato, stop for the audience question.
for k,t in enumerate(np.arange(.12,duration,.25)):
 if t>=finale or at(18)<t<at(19) or at(31)<t<at(32):continue
 chord=[[50,53,57,64],[46,53,57,62],[41,48,57,60],[48,52,55,62]][k//16%4]
 if t>at(32):chord=[53,57,60,67]
 if k%4==0:note(t,hz(chord[0]-12),.9,.052)
 if k%8 in [0,3,6]:note(t,128,.21,.062,32)
 if k%4==2:note(t,0,.16,.048,noise=True)
 if k%2 or t>at(22):note(t,0,.067,.023,noise=True)
 if k%8 in [0,2,5,7]:note(t,hz(chord[[1,2,3,2][k%8//2]]+12),.53,.022)
for i in [1,5,11,16,22,27,32,34]:
 note(at(i)-.12,0,.36,.078,noise=True)
 note(at(i),210,.34,.105,47)
for i,f in [(0,880),(7,185),(15,210),(20,660),(35,880)]:
 note(at(i),f,.22,.07);note(at(i)+.13,f*(.75 if i in (7,15) else 1.5),.34,.06)
for w,f in zip(lines[19]['timing'],[440,550,660,880]):note(w[0],f,.28,.09)
for t in np.arange(at(22)+.8,at(26),.15625):note(t,900,.05,.024,470)
for j,f in enumerate([349,440,523,698,880,1046,1396]):
 note(at(32)-.35+j*.102,f,1.3,.082)
for j in range(5):note(at(32)+.33+j*.79,0,.48,.12,noise=True)
for j,f in enumerate([523,659,784,1046]):note(duration-1.22+j*.13,f,.77,.09)
# Five seconds of celebratory music, synchronized with the jumps.
for k,midi in enumerate([65,69,72,77,76,72,69,72,70,74,77,81,79,76,72,67,65,69,72,77]):
 t=finale+k*.2
 note(t,hz(midi),.43,.085)
 if k%2==0:
  note(t,hz([41,46,48,41,41][k//4]),.54,.12)
  note(t,170,.26,.12,36)
 else:note(t,0,.14,.08,noise=True)
for f in [349,440,523,698]:note(finale+4,f,1.15,.079)
design(speech,resample_poly(score,2,1)[:,None]*.88,tmp/'mix-v2.wav',lines=lines)
(tmp/'timeline-v2.json').write_text(json.dumps(dict(lines=lines,captions=captions,finale=finale,env=env.round(3).tolist(),duration=duration),ensure_ascii=False),'utf8')
(tmp/'voices-v2.json').write_text(json.dumps(lines,ensure_ascii=False,indent=1),'utf8')
print(duration,[(l['id'],round(l['start'],1)) for l in lines])
