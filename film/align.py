from gemini import lines,request,model,voices
import numpy as np,wave
from scipy.ndimage import gaussian_filter1d
# Number of display words per beat, respecting prepositions and short noun phrases.
groups=[
 '13','23','2322','22','32','222','222','22','233',
 '2322','2331','1332','222','2322','3132','2','23','2233',
 '23','1111','1312','1221','322','223','222','1332','2222',
 '2313','1222','33','32','232','21','222','32222','213',
]
def get(i):
 body,p=request(i)
 with wave.open(str(p)) as f: samples=np.frombuffer(f.readframes(f.getnframes()),'<i2')/32768
 rms=np.sqrt(np.mean(np.pad(samples,(0,-len(samples)%240)).reshape(-1,240)**2,axis=1))
 rms=gaussian_filter1d(rms,1.3)
 active=np.where(rms>max(.003,max(rms)*.032))[0]
 lo=max(0,active[0]-7);hi=min(len(rms),active[-1]+14)
 a=samples[lo*240:hi*240]
 sp,gap,caption,*_=lines[i]
 words=caption.split()
 sizes=list(map(int,groups[i]))
 assert max(sizes)<=3 and sum(sizes)==len(words),(i,words)
 # Estimate boundaries using phonetic length and local energy valleys, then review phrase cuts.
 mass=[max(2,len(w.strip('،!؟.').replace('‌','')))+1 for w in words]
 start,end=active[0],active[-1]+1
 times=[start]
 for j in range(1,len(words)):
  center=start+(end-start)*sum(mass[:j])/sum(mass)
  width=min(23,(end-start)/len(words)*.55)
  ids=np.arange(max(times[-1]+6,int(center-width)),min(end-4,round(center+width)))
  if not len(ids):raise ValueError(i)
  cost=((ids-center)/width)**2+.8*np.minimum(1,rms[ids]/np.percentile(rms,65))
  times.append(int(ids[np.argmin(cost)]))
 times.append(end)
 if i in edits:
  for j,sec in edits[i].items():times[j]=lo+round(sec*100)
 assert min(np.diff(times))>0
 data=dict(id=i,speaker=sp,gap=gap,caption=caption,key=p.stem,model=model,request=body,voice=voices[sp],pitch='native',rate='native',
           trim=int(lo*240),samples=len(a),groups=sizes,words=[[(times[j]-lo)/100,(times[j+1]-times[j])/100,w] for j,w in enumerate(words)])
 return data,a
edits={
 0:{1:1.04,2:1.21,3:1.43},2:{1:.63,2:1.1,3:1.27,4:1.81,5:2.08},3:{2:1.79,3:2.16},
 7:{2:1.03},8:{2:1.33,3:1.76,4:2.03,5:2.4,6:2.52},10:{5:1.98,6:2.32,7:2.7},
 11:{1:1.12,2:1.44,3:1.85,4:1.97,5:2.12,6:2.34,7:2.8},13:{5:1.68,6:1.82,7:1.92},
 14:{4:1.75,5:2.08,6:2.33,7:2.98,8:3.38},16:{1:.79,2:1.01},18:{2:.69,3:1.02,4:1.54},
 19:{1:1.13,2:2.22,3:3.31},20:{4:2.32,5:2.83,6:3.59},22:{3:1.31,4:1.47,5:1.72},
 23:{4:2.08,5:2.56,6:3.08},26:{4:1.11,5:1.46,6:1.78,7:2.17},
 27:{1:.8,2:1.98,3:2.4,4:3.18,5:4.03,6:4.36,7:4.98,8:5.35},
 28:{1:1.33,2:1.86,3:2.58,4:3.08,5:3.95,6:4.42},
 31:{1:1.24,2:1.85,3:2.38,4:2.72,5:3.2,6:3.5},34:{2:.86,3:1.09,4:1.32,5:1.6,6:2.03,7:2.88,8:3.22,9:3.5,10:3.74},
 35:{1:.63,2:1.36,3:1.92,4:2.27,5:2.49}
}
if __name__=='__main__':
 for i in range(len(lines)):
  print(i,' / '.join(' '.join(lines[i][2].split()[sum(map(int,groups[i][:j])):sum(map(int,groups[i][:j+1]))]) for j in range(len(groups[i]))))
  if request(i)[1].exists():get(i)
