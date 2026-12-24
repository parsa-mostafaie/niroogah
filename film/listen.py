from gemini import request
from pathlib import Path
import wave,sys
for i in range(0,36,5):
 with wave.open('review/a%d.wav'%i,'wb') as out:
  out.setparams((1,2,24000,0,'NONE','NONE'))
  for j in range(i,min(i+5,36)):
   path=request(j)[1]
   if not path.exists():print('missing',j);continue
   with wave.open(str(path)) as f:out.writeframes(f.readframes(f.getnframes()))
