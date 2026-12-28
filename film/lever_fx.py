"""Original stereo foley, synthesized locally. No speech or music."""
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write

def mix(out,duration,clock=lambda t:t):
    sr=48000
    rng=np.random.default_rng(42)
    bus=np.zeros((round(sr*duration),2),np.float32)

    def sound(at,d,f,gain=.2,pan=0,attack=.005,decay=5,end=None,band=None):
        n=round(d*sr)
        t=np.arange(n)/sr
        if band:
            wave=sosfilt(butter(2,band,btype='bandpass',fs=sr,output='sos'),rng.normal(size=n))
            wave/=wave.std()*2.2
        else:
            wave=np.sin(2*np.pi*t*(f+.5*((end or f)-f)*t/d))
        wave*=gain*np.minimum(1,t/attack)*np.exp(-decay*np.maximum(t-attack,0)/d)*np.minimum(1,(d-t)/.018)
        for delay,amp,side in [(0,1,pan),(.071,.13,-pan),(.136,.07,pan)]:
            j=round((clock(at)+delay)*sr)
            tail=bus[j:j+n]
            tail+=wave[:len(tail),None]*amp*np.sqrt([(1-side)*.5,(1+side)*.5])
    def air(at,d,lo,hi,gain,pan=0,attack=.02):
        sound(at,d,0,gain,pan,attack,6,band=[lo,hi])
    def hit(at,pan=0):
        sound(at,.47,118,.36,pan,end=37)
        sound(at,.23,217,.2,pan,end=62)
        air(at,.16,220,4100,.39,pan,.002)
        air(at+.034,.35,65,550,.17,-pan)
    def ping(at,f,pan=0):
        for ratio,g in [(1,.17),(2.01,.058),(3.8,.028)]:
            sound(at,.58,f*ratio,g,pan,.003,6)
        air(at,.052,2400,6500,.14,pan,.002)
    def swish(at,pan=0):
        air(at-.21,.47,350,2400,.18,pan,.19)
        air(at-.09,.35,100,650,.31,-pan,.09)
        sound(at-.12,.26,475,.062,pan,.075,4,end=80)
    def snap(at):
        for j in [0,.045,.072]:
            air(at+j,.072,550,6800,.24,.13,.001)
            sound(at+j,.088,730,.12,.1,end=173)
    for t in (0,118):
        # A double air blast followed by a short spring recoil.
        air(t,.28,440,1600,.31,0,.14)
        air(t+.17,.61,1850,8100,.5,-.2,.012)
        air(t+.21,.58,205,970,.44,.2)
        sound(t+.19,.39,870,.18,0,end=143)
        hit(t+.19)
    for t in (16,26,45,47.5,52,70,72.5,102,110,114,119,121.5,124):
        swish(t,-.6)
    for t in (1,7,13.5,21.5,39,50,64,71.9,88,124,133):
        hit(t+.044,.35)
    for t in (1.1,133.12):
        for h in range(1,6,2):
            sound(t,.42,157*h,.22/h,.23,.012,1.3,end=99*h)
    for t in (2.5,4.7,10.2,10.84,11.48,19,24,28.5,42,55,72.6,78,83,91,94,100.45,102.2,110.3,112.5,121.6,122.25):
        snap(t)
    for t in (15.24,19,47.67,121.53):
        for j in range(8):
            sound(t+.058*j,.087,321+j*79,.072,.44-.1*j,end=470+j*79)
        air(t,.58,580,3580,.11,0,.25)
    for t in (16.4,18,22,30,49,58.4,69.8,71.35,76.1,99.86,115.5,116.3,117.15):
        for j in range(4):
            air(t+.09*j,.175,1730,7200,.083,-.5+j*.25,.055)
    for at,f in [(31,590),(33.5,780),(36,990),(55,590),(57.5,990),(61,780),(72.65,590),(75,780),(83,990),(105,590),(106.6,780),(108,990)]:
        ping(at,f,-.36)
        ping(at+.096,f*1.49,.33)
    for t in (39.14,64.14,88.14,124.15):
        ping(t,832);ping(t+.15,1248)
    for t in (26.75,29.4,32.1,34.8,37.5,52.7,55.4,58.1,60.8,63.4,73.2,76.1,79.1,85.6):
        sound(t,.37,265,.045,-.36,.16,6,end=540)
        air(t,.38,720,2460,.044,-.35,.17)
    for at in (46,50.2,67.1,67.4,81,112.84):
        sound(at,.34,297,.17,.1,.007,4,end=960)
        sound(at+.07,.32,630,.09,.16,end=170)
    for t in (78,102):
        for j in range(3):
            sound(t+j,.15,1130,.115,0,end=750)
    swish(82.93,.48)
    swish(95.2,-.4)
    for j in range(6):
        sound(95.1+j*.35,.27,406+j*88,.09,-.6+.17*j,end=490+j*88)
    ping(97.29,1078)
    ping(100.48,1420)
    air(116.85,1.08,300,1200,.21,-.35,.94)
    sound(126.55,.65,740,.2,0,.01,1.1)
    sound(126.55,.65,1480,.075,0,.01,1.1)
    for t in (128.2,130.6,132.1):
        sound(t,.105,800,.058,-.35,end=390)
    snap(134.7)
    bus*=.76/np.max(np.abs(bus))
    write(out,sr,(bus*32767).astype(np.int16))
    return bus
