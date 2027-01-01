"""After picture and sound review, promote the three synchronized assets."""
from pathlib import Path
import json, shutil, subprocess, os
from datetime import datetime
root=Path(__file__).resolve().parent
work=Path(os.environ.get('NIROOGAH_LEVER_WORK',root.parent/'review/lever-voice'))
movie=json.loads((work/'movie.json').read_text('utf8'))
info=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_streams',work/'Jargheh-lever.mp4']))
v,a=info['streams']
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],a['codec_name'],a['channels'])==('h264',1280,720,'24/1','aac',2)
assert int(v['nb_frames'])==len(movie['jaw']) and abs(float(a['duration'])-len(movie['jaw'])/24)<.05
assert all(0<len(g)<=2 for _,g in movie['captions'])
backup=root.parent/'review/lever-backups'/datetime.now().strftime('%Y%m%d-%H%M%S-%f')
backup.mkdir(parents=True)
for name in ['Jargheh-lever.mp4','cover-lever.jpg','lever-timeline.json','Jargheh-lever.srt']:
    if (root/name).exists():shutil.copy2(root/name,backup/name)
for name in ['Jargheh-lever.mp4','cover-lever.jpg']:
    shutil.copyfile(work/name,root/name)
(root/'lever-timeline.json').write_text(json.dumps(movie,ensure_ascii=False,separators=(',',':'))+'\n','utf8')
shutil.copyfile(work/'alignment/aligned.srt',root/'Jargheh-lever.srt')
print(len(movie['captions']),'captions promoted')
