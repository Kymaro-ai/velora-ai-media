import sys, subprocess, os, shutil, numpy as np
sys.path.insert(0,'/home/claude/ig/kit'); from music import bed
from scipy.io import wavfile
D=29.5; V='/home/claude/velora-ai-media/voice/out/'
vo=[(V+'r18-n1.wav',0.3),(V+'r18-n2.wav',3.4),(V+'r18-n3.wav',6.2),(V+'r18-n4.wav',8.8),(V+'r18-n5.wav',20.1),(V+'r18-n6.wav',21.6),(V+'r09-b.wav',26.9)]
vo=[v for v in vo if os.path.exists(v[0])]; print("voices:",[os.path.basename(v[0]) for v in vo])
bed('mix.wav',D,seed=1818,bpm=78,root=43,soft=True,hits=[26.0],sparkle=[15.2,21.6],groove_from=14.6,voices=vo)
sr,x=wavfile.read('mix.wav'); x=x.astype(float)/32768
def put(sig,at,g):
    i=int(at*sr); j=min(len(x),i+len(sig)); x[i:j]+=np.stack([sig[:j-i]]*2,1)*g
t=np.arange(int(1.2*sr))/sr
chime=sum(np.sin(2*np.pi*f*t)*np.exp(-t*3)*(t>=d) for f,d in [(1318.5,0),(1760,0.12),(2093,0.24)]); put(chime,15.2,0.08)
rng=np.random.default_rng(18); t=np.arange(int(.12*sr))/sr
for k in range(3): put(rng.standard_normal(len(t))*np.exp(-t*40)*np.sin(2*np.pi*90*t),19.85+k*0.22,0.15)   # knock on the door
x/=max(1,np.max(np.abs(x))*1.02); wavfile.write('mix.wav',sr,(x*32767).astype(np.int16))
shutil.rmtree("frames",ignore_errors=True)
subprocess.run(["python3","/home/claude/ig/kit/film2.py","reel.html",str(D)],check=True,capture_output=True)
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i","frames/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","tmp.mp4"],check=True)
os.replace("tmp.mp4","reel.mp4"); print("done")
