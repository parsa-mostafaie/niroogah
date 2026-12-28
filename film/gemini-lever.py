"""Generate the voiced cut with the user's Google AI Bridge. Reuse identical takes."""
from pathlib import Path
import argparse, hashlib, json, subprocess

root = Path(__file__).resolve().parent
takes = root/'gemini-lever'
bridge = Path.home()/'.minimax/skills/google-ai-bridge/scripts/tts.mjs'
cast = {
    'r': ('Leda', 'Native Iranian Persian, colloquial Tehran accent. Play Jargheh, a tiny spirited young female cartoon robot. Bright, mischievous, expressive, quick comic timing. Natural human voice, animated Persian dubbing, never robotic.'),
    'n': ('Puck', 'Native Iranian Persian, conversational Tehran accent. A warm young male storyteller in a playful Persian cartoon. Talk to one friend, brisk, curious and expressive, never a newsreader.'),
    'j': ('Charon', 'Native Iranian Persian. Deadpan, officious competition judge giving a very short verdict, dry comic timing.')
}
notes = {
    0:'Mock suspicion.',1:'Object loudly, like a lawyer!',2.4:'Indignant, stress having NO nose.',
    13.5:'Swagger, I am my own lawyer.',16:'Suspenseful rewind.',19:'Excited detective.',
    39:'Surprised discovery!',45:'Embarrassed request.',47.5:'Teasing, smile.',
    50:'Gasp of realization.',57.5:'Flow briskly. Clearly articulate the Achilles tendon.',
    67:'Delighted at this ridiculous idea!',78:'Invite a guess.',81:'Hesitant guess.',
    83:'Sudden surprise.',94:'Build anticipation.',100:'Delighted, caught it!',102:'Quiz the viewer.',
    114:'Nervous denial cut short.',115.5:'Aha! Found you!',118:'Act a short funny sneeze!',
    121.5:'Count down then realize the mistake.',124:'Triumphant.',126.5:'Start the game!',
    128:'Conspiratorial whisper.',130.5:'Worried, a funny question.'
}
# Keep vocalization hints out of the printed script.
reading = {'زردپی':'زَردپِیِ','آشیل':'آشیل','مچ':'مُچ','وسطه':'وَسَطِه','تکیه‌گاه':'تِکیه‌گاه',
           'اهرم':'اَهْرُم','ساعد':'ساعِد','دوسرِ':'دوسَرِ','فکّم':'فَکّم','بوق':'بوق','مجسمه‌ها':'مُجَسَّمه‌ها'}

def job():
    segments=[]
    for line in (root/'lever-cues.txt').read_text('utf-8-sig').splitlines():
        at,role,text=line.split(maxsplit=2)
        voice,style=cast[role]
        speech=' '.join(text.replace('/',' ').split())
        for word,phonetic in reading.items():speech=speech.replace(word,phonetic)
        part=dict(voice=voice,style=style+' '+notes.get(float(at),'Clear, lively and flowing.'),text=speech)
        part['id']=hashlib.sha256(json.dumps(part,sort_keys=True).encode()).hexdigest()[:16]
        segments.append(part)
    return dict(format='wav',segments=segments)

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--bridge',type=Path,default=bridge)
    cli.add_argument('--plan',action='store_true')
    cli.add_argument('--limit',type=int)
    args=cli.parse_args()
    takes.mkdir(exist_ok=True)
    data=job()
    if args.limit:data['segments']=data['segments'][:args.limit]
    plan=takes/'job.json'
    plan.write_text(json.dumps(data,ensure_ascii=False,indent=2),'utf8')
    print(len(data['segments']),'segments',flush=True)
    if not args.plan:
        subprocess.run(['node',str(args.bridge),'--job',str(plan),'--out',str(takes/'original.wav'),
                        '--max-wait-min','3','--timeout','75000'],check=True)
