"""Build a single clock for the edited voice, drawings, captions and foley."""
from pathlib import Path
import json, sys, subprocess, runpy, os
import numpy as np
from retake import take,readings,model
from foley import design
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt

root=Path(__file__).resolve().parent
cache=root/'gemini-lever'
work=Path(os.environ.get('NIROOGAH_LEVER_WORK',root.parent/'review/lever-voice'))
work.mkdir(parents=True,exist_ok=True)
rate=24000
take_metadata={}
helper=Path.home()/'.codex/skills/persian-motion-video/scripts/align_fa.py'

def read_cues():
    return [(float(a),who,txt) for a,who,txt in (line.split(maxsplit=2) for line in (root/'lever-cues.txt').read_text('utf-8-sig').splitlines())]

def dump(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=1),'utf8')

def clean(path):
    sr,y=wavfile.read(path)
    assert sr==rate and y.ndim==1
    y=sosfilt(butter(2,75,fs=sr,btype='highpass',output='sos'),y/32768.)
    env=np.std(y[:len(y)//240*240].reshape(-1,240),1)
    indices=np.flatnonzero(env>max(.002,np.percentile(env,90)*.039))
    a=max(0,(indices[0]-6)*240)
    b=min(len(y),(indices[-1]+12)*240)
    clip=y[a:b].copy()
    clip[:240]*=np.linspace(0,1,240)
    clip[-480:]*=np.linspace(1,0,480)
    clip-=clip.mean()
    level=np.sqrt(np.mean(clip[np.abs(clip)>.012]**2))
    return .93*np.tanh(clip*(.169/level))

def prepare():
    cues=read_cues()
    batches=runpy.run_path(str(root/'gemini-lever.py'))['job']()['segments']
    selected_path=root/'lever-takes/manifest.json'
    selected=json.loads(selected_path.read_text('utf8'))['takes'] if selected_path.exists() else {}
    manifest=json.loads((cache/'original.manifest.json').read_text('utf8')) if not selected else None
    plan=[]
    knots=[]
    frame=0
    for i,((at,who,caption),part) in enumerate(zip(cues,batches,strict=True)):
        key=part['id']+'.1'
        code=f'L{i:02}'
        if selected and not take_metadata:
            # These are final trimmed dry clips. Never filter or trim them twice.
            meta=selected[code]
            sr,pcm=wavfile.read(selected_path.parent/meta['file'])
            assert sr==rate and pcm.ndim==1 and pcm.dtype==np.int16
            assert meta['voice']==part['voice']
            voice=pcm/32767.
        elif code in readings:
            voice=clean(take(code));meta=take_metadata.get(code,{'model':model})
        else:
            meta=manifest['parts'][key]
            assert meta['voice']==part['voice'] and meta['model']=='gemini-3.8-flash-lite-tts'
            voice=clean(cache/'original.parts'/(key+'.wav'))
        name=f'{i:02}.wav'
        wavfile.write(work/name,rate,np.rint(voice*32767).astype(np.int16))
        span=(cues[i+1][0] if i+1<len(cues) else 135)-at
        pad=.41 if not i else .16 if at in [16,26,45,47.5,52,70,72.5,102,110,114,119,121.5,124,126.5] else .055
        pause={78:.94,102:1.04,81:.62,114:.36,128:.45,130.5:.51,133:.75}.get(at,.20)
        knots.append([at,frame/24])
        plan.append(dict(wav=name,start=round(frame/24+pad,6),speaker=who,text=caption,voice=part['voice'],model=meta['model']))
        frame+=int(np.ceil(24*max(span*.94,pad+len(voice)/rate+pause)))
    knots.append([135,frame/24])
    dump(work/'alignment.json',plan)
    dump(work/'clock.json',knots)
    print(len(plan),'clips',frame,'frames',frame/24,'seconds',flush=True)
    subprocess.run([sys.executable,'-X','utf8',str(helper),str(work/'alignment.json'),'--max-words','2'],check=True)
    captions=json.loads((work/'alignment/aligned.json').read_text('utf8'))
    words=[w for _,group in captions for w in group]
    assert all(1<=len(g)<=2 for _,g in captions)
    assert all(a[1]<=b[0] for a,b in zip(words,words[1:]))
    assert [w[2] for w in words]==' '.join(c[2] for c in cues).replace('/',' ').split()
    print('Shortest word', min(round(b-a,3) for a,b,_ in words))
    duration=frame/24
    dry=np.zeros(frame*1000)
    jaw=np.zeros(frame)
    for item in plan:
        _,clip=wavfile.read(work/item['wav'])
        start=round(item['start']*rate)
        dry[start:start+len(clip)]=clip/32768.
        if item['speaker']=='r':
            for j in range(start//1000,(start+len(clip)+999)//1000):
                rms=np.std(dry[max(start,j*1000-220):j*1000+1200])
                jaw[j]=np.clip((rms-.008)*6,0,1)
    dump(work/'movie.json',dict(clock=knots,captions=captions,jaw=jaw.round(3).tolist()))
    wavfile.write(work/'dialogue.wav',rate,(dry*32767).astype(np.int16))

def score():
    from lever_fx import mix
    knots=np.array(json.loads((work/'clock.json').read_text()))
    duration=knots[-1,1]
    fx=mix(work/'effects.wav',duration,lambda t:np.interp(t,*knots.T))
    _,dry=wavfile.read(work/'dialogue.wav')
    design(dry/32768.,fx*.66,work/'mix.wav',clock=lambda t:np.interp(t,*knots.T))
    return duration

if __name__=='__main__':
    prepare()
    score()
