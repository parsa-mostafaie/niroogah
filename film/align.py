from gemini import lines,request,model,voices
import numpy as np,wave
from scipy.ndimage import gaussian_filter1d
from retake import take, part, model as dub_model

# Trim before alignment. Time codes must come from the selected recording.
def get(i):
 body,p=request(i)
 source=model
 if i in (20,26,29,30,32):
  code=f'P{i:02}'
  p=take(code);body=part(code);source=dub_model
  assert body['voice']==voices[lines[i][0]]
 with wave.open(str(p)) as f: samples=np.frombuffer(f.readframes(f.getnframes()),'<i2')/32768
 rms=np.sqrt(np.mean(np.pad(samples,(0,-len(samples)%240)).reshape(-1,240)**2,axis=1))
 rms=gaussian_filter1d(rms,1.3)
 active=np.where(rms>max(.003,max(rms)*.032))[0]
 lo=max(0,active[0]-7);hi=min(len(rms),active[-1]+14)
 a=samples[lo*240:hi*240]
 sp,gap,caption,*_=lines[i]
 if i==3:
  # Keep a short breath between the question and answer.
  assert np.std(a[146*240:165*240])<.005
  a=np.r_[a[:146*240],a[165*240:]]
 data=dict(id=i,speaker=sp,gap=gap,caption=caption,key=p.stem,model=source,request=body,voice=voices[sp],pitch='native',rate='native',trim=int(lo*240),samples=len(a))
 return data,a
