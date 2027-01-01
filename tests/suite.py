"""Run independent Chrome checks in separate processes and report all failures."""
from concurrent.futures import ThreadPoolExecutor
import subprocess, sys, os
from pathlib import Path

checks=['test.py',*[f'tests/{s}.py' for s in ('checkmeter','levertest','filmtest','swingtest','charttest','classroomtest','offlinetest','stability','conditions','workbench','experiencetest')]]
Path('review').mkdir(exist_ok=True)
def verify(file):
    name=Path(file).stem
    log=Path('review')/(name+'.log')
    with log.open('w',encoding='utf8') as target:
        try:
            p=subprocess.run([sys.executable,'-X','utf8','-u',file],stdout=target,stderr=subprocess.STDOUT,timeout=240,env={**os.environ,'PYTHONUTF8':'1'})
            valid=p.returncode==0
        except subprocess.TimeoutExpired:
            valid=False
    print(name,'passed' if valid else 'FAILED '+log.read_text('utf8')[-1150:],flush=True)
    return valid
if __name__=='__main__':
    with ThreadPoolExecutor(2) as pool:
        result=list(pool.map(verify,sys.argv[1:] or checks))
    if not all(result):sys.exit(1)
