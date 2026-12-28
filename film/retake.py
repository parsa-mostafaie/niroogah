"""Explicitly pinned second takes. Original caches stay immutable."""
import json,hashlib,subprocess,sys,runpy
from pathlib import Path
from gemini import request
model='gemini-3.8-flash-tts'
root=Path(__file__).resolve().parent
folder=root/'gemini-lever'
legacy=runpy.run_path(str(root/'gemini-lever.py'))
parts=legacy['job']()['segments']
readings={
 'P03':'وَزنِ باتری؟ دویست نیوتن.', 'P20':'دویست تقسیم بر چهار، می‌شه پنجاه نیوتن!',
 'P26':'یه متر بالا رفتی، چهار متر طَناب کشیدی!', 'P29':'تازه تو واقعیّت، اِصطِکاک هم داری.',
 'P30':'پس باید بیشتر نیرو بذاری.', 'P32':'تَوَلّدت مبارک، جَرَقّه!', 
 'L02':'من اصلاً دِماغ ندارم!',
 'L13':'این مَفصَل، می‌شه تِکیه‌گاه.', 'L15':'عَقب، عَضَله‌های گَردَن می‌کِشَن پایین.', 'L16':'مِثلِ اَلّاکُلَنگ! تِکیه‌گاه بَینِشونه.',
 'L36':'عِوَضِش، این دو نُقطه رو بپا!', 'L41':'توی پا، خودِ بار!', 'L44':'پس کی عَطسه کرد؟','L45':'مَن که...','L46':'کنارِ میکروفونت! یه پَرِ دیگه!',
 'L47':'هاپچی!','L48':'سلامت باشی! حالا ساعتو ببین!',
 'L49':'سه، دو... هنوز بوق نزده بود!', 'L50':'بی‌گناهم! حالا بگو یک!', 'L51':'یک!',
 'L52':'بچّه‌ها، اگه حرف بزنم...','L53':'فَکّـَم هم تَکون می‌خورِه؟','L54':'در حالِ بَررَسی...',
}
# Prompt spellings are independent of the captions. Each direction is part of the cache key.
performance={
 'L03':('جَرَقّه! قانونِ مُسابِقِه‌ی مُجَسَّمه‌ها؟', 'Call her name sharply, then playfully ask her for the rules.'),
 'L16':('مِثلِ اَلَاکُلَنگ! تِکیه‌گاه بَینِشونه!', 'Bright delighted discovery, natural spoken alakolang, no double L.'),
 'L20':('اِ! رَفتَم رو پَنجه!', 'Brief surprised eh, embarrassed laugh in the voice.'),
 'L32':('عِه، اینقَدر نزدیکِ آرَنج؟', 'One fluent surprised question, no hesitation or fillers.'),
 'L47':('هاپ چی!', 'Speak the two syllables HAAP CHEE clearly and loudly, like reading a comic book. No actual sneezing sounds.'),
 'L53':('فَکّم هَم تَکون می‌خورِه؟', 'Keep whispering to your friend, worried you might get caught. Very soft, audible rising question.'),
 'L12':('سَر، دورِ مَفصَلِ زیرِ جُمجُمه.', 'Answer with quiet fascination. Clearly link maf-sa-le zir-e jom-jo-me.'),
 'L17':('اَهْرُمِ نوعِ اوّل. یکی به ضَرَرِت!', 'Playful referee. Say ah-rom-e now-e avval, then tease your friend.'),
 'L23':('عَضَلِه‌ی ساق، با زَردپِیِ آشیل، پاشنه رو می‌کِشه بالا.', 'Explain gently in three flowing phrases. Say azale-ye saagh, zard-pey-e aashil.'),
 'L25':('پَس بار وَسَطِه! اَهْرُمِ نوعِ دُوّم!', 'Lightbulb moment! Stress baar then say ah-rom-e now-e dovvom.'),
 'L28':('ساعِدَم دورِ آرَنجَم چَرخید.', 'Surprised at your own arm. Pronounce saa-ed-am and aa-ran-jam.'),
 'L29':('وَزنِ ساعِد و دَست و پَر، می‌شه بار.', 'Count off three things with a smile, stress baar.'),
 'L33':('عَضَلِه‌ی دو سَرِ بازو، اینجا می‌کِشه.', 'Reveal the answer. Say azale-ye do sar-e baazoo, stress injaa.'),
 'L34':('نیرویِ مُحَرِّک، وَسَطِه! اَهْرُمِ نوعِ سِوّم!', 'Proud and excited. Say niroo-ye moharrek, ah-rom-e now-e sevvom.'),
 'L42':('ساعِد، نیرویِ مُحَرِّک!', 'Confident final quiz answer, distinct saa-ed, niroo-ye moharrek.'),
}
readings.update({key:v[0] for key,v in performance.items()})
def part(key):
 i=int(key[1:])
 if key.startswith('L'):p=parts[i].copy()
 else:
  b,_=request(i);a=b['contents'][0]['parts'][0];p=dict(voice=b['generationConfig']['speechConfig']['voiceConfig']['prebuiltVoiceConfig']['voiceName'],style=a['speechMetadata']['style'])
 if key=='P32':p['style']=p['style'].split('Surprise!')[0]+' Speak warmly, solo, conversational, no singing.'
 if key in performance:p['style']+=' '+performance[key][1]
 p.update(text=readings[key]);p.pop('id',None)
 p['style']+=' Keep the original character voice. Clear idiomatic Iranian pronunciation, preserve every syllable.'
 p['id']=key+'_'+hashlib.sha256(json.dumps([model,p],sort_keys=True).encode()).hexdigest()[:12]
 return p
def take(key):
 p=part(key);ref=p['id']+'.1'
 m=json.loads((folder/'dub.manifest.json').read_text('utf8'))['parts'][ref]
 assert m['voice']==p['voice'] and m['model']==model
 return folder/'dub.parts'/(ref+'.wav')
if __name__=='__main__':
 plan=folder/'dub.json'
 plan.write_text(json.dumps(dict(format='wav',segments=[part(k) for k in (sys.argv[1:] or readings)]),ensure_ascii=False),'utf8')
 sys.exit(subprocess.call(['node',str(legacy['bridge']),'--job',str(plan),'--model',model,'--out',str(folder/'dub.wav'),'--max-wait-min','1','--timeout','70000']))