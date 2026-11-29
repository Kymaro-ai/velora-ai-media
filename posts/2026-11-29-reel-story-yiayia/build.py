import sys, subprocess, os, shutil, numpy as np
sys.path.insert(0,'/home/claude/ig/kit'); from music import bed
from scipy.io import wavfile
D=34.6; V='/home/claude/velora-ai-media/voice/out/'
bed('mix.wav',D,seed=1717,bpm=76,root=41,soft=True,hits=[31.4],sparkle=[22.8,28.95],groove_from=9.3,voices=[(V+'r17-p1.wav',3.2),(V+'r17-p2.wav',6.1),(V+'r17-p3.wav',12.35),(V+'r17-p4.wav',14.85),(V+'r17-p5.wav',25.35),(V+'r09-b.wav',31.5)])
sr,x=wavfile.read('mix.wav'); x=x.astype(float)/32768
def put(sig,at,g):
    i=int(at*sr); j=min(len(x),i+len(sig)); x[i:j]+=np.stack([sig[:j-i]]*2,1)*g
rng=np.random.default_rng(17)
for k in range(6):
    n=int(.03*sr); put(rng.standard_normal(n)*np.exp(-np.arange(n)/sr*260),0.3+k*0.5,0.07)
t=np.arange(int(1.2*sr))/sr
chime=sum(np.sin(2*np.pi*f*t)*np.exp(-t*3)*(t>=d) for f,d in [(1318.5,0),(1760,0.12),(2093,0.24)]); put(chime,22.8,0.08)
t=np.arange(int(.25*sr))/sr; put(np.sin(2*np.pi*(700+500*t/.25)*t)*np.exp(-t*12),28.9,0.08)
x/=max(1,np.max(np.abs(x))*1.02); wavfile.write('mix.wav',sr,(x*32767).astype(np.int16))
shutil.rmtree("frames",ignore_errors=True)
subprocess.run(["python3","/home/claude/ig/kit/film2.py","reel.html",str(D)],check=True,capture_output=True)
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i","frames/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","tmp.mp4"],check=True)
os.replace("tmp.mp4","reel.mp4"); print("done")
