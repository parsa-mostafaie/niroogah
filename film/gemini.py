"""Regenerate only missing Gemini takes. Key is read from the console, never saved."""
import base64,getpass,hashlib,json,sys,wave,requests,time
from pathlib import Path

root=Path(__file__).parent
takes=root/'gemini'
takes.mkdir(exist_ok=True)
model='gemini-3.8-flash-lite-tts'
url='https://api.avalai.ir/v1beta/models/'+model+':generateContent'
# Speaker, post-line pause, clean Persian display copy.
lines=[
 ('r', 0.25, 'من؟! با این بازوها؟'),
 ('n', 0.12, 'کل شهر رفته تو خاموشی!'),
 ('n', 0.1, 'جرقه باید این باتری رو یه متر ببره بالا.'),
 ('n', 0.12, 'وزن باتری؟ دویست نیوتن.'),
 ('r', 0.3, 'من تهِ زورم شصت نیوتنه!'),
 ('n', 0.32, 'یه قرقره به سقف ببندیم چی؟'),
 ('r', 0.22, 'می\u200cکشم پایین، تا باتری بره بالا.'),
 ('r', 0.45, 'ای بابا! تکون نخورد!'),
 ('n', 0.12, 'قرقرهٔ ثابت فقط جهت نیرو رو عوض می\u200cکنه.'),
 ('n', 0.15, 'فعلاً اصطکاک و وزن طناب و قرقره\u200cها رو بی\u200cخیال.'),
 ('n', 0.25, 'برای حرکت با سرعت ثابت، همون دویست نیوتن لازمه.'),
 ('r', 0.23, 'وایسا! اگه قرقره رو به خود باتری ببندم چی؟'),
 ('n', 0.12, 'حالا قرقره با بار حرکت می\u200cکنه.'),
 ('n', 0.18, 'دو تیکه از همین طناب، بار رو بالا می\u200cکشن.'),
 ('n', 0.22, 'کشش هر دو یکیه. سهم هر کدوم؟ صد نیوتن.'),
 ('r', 0.38, 'هنوزم زیاده!'),
 ('n', 0.25, 'خب، این ترکیب رو ببین.'),
 ('n', 0.16, 'فقط رشته\u200cهایی رو بشمار که دارن بار رو نگه می\u200cدارن.'),
 ('n', 1.65, 'به نظرت چند نیوتن کافیه؟'),
 ('r', 0.25, 'یک، دو، سه، چهار!'),
 ('r', 0.12, 'دویست تقسیم بر چهار، می\u200cشه پنجاه نیوتن!'),
 ('n', 0.12, 'یعنی مزیت مکانیکیِ این دستگاه، چهاره.'),
 ('n', 0.22, 'برای راه افتادن، یه کم بیشتر بکش.'),
 ('n', 0.12, 'حالا با پنجاه نیوتن، سرعتت ثابت می\u200cمونه.'),
 ('r', 0.3, 'پس چرا این طناب تموم نمی\u200cشه؟'),
 ('n', 0.16, 'چون هر چهار رشته باید یه متر کوتاه بشن.'),
 ('n', 0.15, 'یه متر بالا رفتی، چهار متر طناب کشیدی!'),
 ('n', 0.18, 'پنجاه نیوتن، توی چهار متر، یعنی دویست ژول کار!'),
 ('r', 0.25, 'آها! زورِ کمتر، راهِ بیشتر، همون کار!'),
 ('n', 0.2, 'تازه تو واقعیت، اصطکاک هم داری.'),
 ('n', 0.22, 'پس باید بیشتر نیرو بذاری.'),
 ('r', 0.72, 'خب، ببینیم این همه چراغ واسه چیه!'),
 ('n', 0.46, 'تولدت مبارک، جرقه!'),
 ('r', 0.65, 'یعنی خودم برقِ جشنمو وصل کردم؟!'),
 ('n', 1.8, 'حالا اگه فقط دو متر طناب بکشی، باتری چقدر می\u200cره بالا؟'),
 ('r', 1.3, 'نیم متر! خب، کیک من کو؟!'),
]
styles={
 'r':"Native Iranian Persian, colloquial Tehran accent. Play Jargheh, a tiny spirited young female cartoon robot. Bright, mischievous, expressive, quick comic timing. Natural human voice, animated Persian dubbing, never robotic.",
 'n':"Native Iranian Persian, conversational Tehran accent. A warm young male storyteller in a playful Persian cartoon. Talk to one friend, brisk, curious and expressive, never a newsreader."}
direction={0:'Astonished disbelief, stressing my tiny arms.',1:'Urgent breaking news!',3:'Suspense, hit the number hard.',4:'Protesting, exasperated.',5:'Proposing an experiment.',6:'Confident determination.',7:'Comic disappointment.',11:'Sudden bright idea, excited.',15:'Comically frustrated.',16:'Reveal a clever trick.',18:'Ask the listener a real question.',19:'Count distinctly with a tiny beat between each number.',20:'Eureka! Celebrate the answer.',22:'Encourage her.',24:'Out of breath, funny complaint.',28:'Sudden delighted realization.',31:'Suspicious and curious.',32:'Surprise! A joyful birthday cheer!',33:'Amazed, playful disbelief.',34:'Challenge the audience.',35:'Confident answer, then impatiently ask for cake.'}
voices={'r':'Leda','n':'Puck'}
def request(i):
 sp,gap,caption,*_=lines[i]
 style=styles[sp]+' '+direction.get(i,'Clear, flowing, lively.')
 text=caption.replace('تهِ زورم','تَهِ زورم')

 if i==14:text='کِشِشِ هر دو یکیه. سَهمِ هر کدوم؟ صد نیوتن!'
 config={'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':voices[sp]}}}
 body={'contents':[{'role':'user','parts':[{'text':text,'speechMetadata':{'speaker':'Narrator','style':style}}]}],
 'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':config}}
 key=hashlib.sha256(json.dumps([model,body],sort_keys=True).encode()).hexdigest()[:16]
 return body,takes/(key+'.wav')
def synth(i,token):
 body,p=request(i)
 if p.exists():return
 for trial in range(3):
  try:
   r=requests.post(url,json=body,headers={'Authorization':'Bearer '+token},timeout=65,allow_redirects=False)
   if r.status_code==200:break
   if r.status_code not in (429,500,502,503,504) or trial==2:
    raise RuntimeError('AvalAI HTTP '+str(r.status_code))
  except requests.RequestException:
   if trial==2:raise
  time.sleep(2**(trial+1))
 part=r.json()['candidates'][0]['content']['parts'][0]['inlineData']
 pcm=base64.b64decode(part['data'])
 if pcm.startswith(b'RIFF'):
  import io
  with wave.open(io.BytesIO(pcm)) as f:
   assert (f.getframerate(),f.getsampwidth(),f.getnchannels())==(24000,2,1),f.getparams()
   pcm=f.readframes(f.getnframes())
  part['mimeType']='audio/pcm;rate=24000'
 assert '24000' in part['mimeType'] and len(pcm)>5000,part['mimeType']
 with wave.open(str(p.with_suffix('.tmp')),'wb') as f:
  f.setparams((1,2,24000,0,'NONE','NONE'));f.writeframes(pcm)
 p.with_suffix('.tmp').replace(p)
 print(i,round(len(pcm)/48000,2),flush=True)
if __name__=='__main__':
 ids=list(map(int,sys.argv[1:])) or range(len(lines))
 ids=[i for i in ids if not request(i)[1].exists()]
 if not ids:sys.exit(0)
 token=getpass.getpass('AvalAI key: ')
 from concurrent.futures import ThreadPoolExecutor
 with ThreadPoolExecutor(3) as pool:list(pool.map(lambda i:synth(i,token),ids))
