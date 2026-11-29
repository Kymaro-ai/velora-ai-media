import sys, subprocess, os, shutil, numpy as np
sys.path.insert(0,'/home/claude/ig/kit'); from music import bed
from scipy.io import wavfile
D=27.0; V='/home/claude/velora-ai-media/voice/out/'
vo=[(V+'r09-b.wav',23.9)]
vo=[v for v in vo if os.path.exists(v[0])]; print("voices:",[os.path.basename(v[0]) for v in vo])
bed('mix.wav',D,seed=1919,bpm=84,root=40,soft=True,hits=[3.0,6.0,8.6,17.0,23.0],sparkle=[12.5,17.2],groove_from=6.0,voices=vo)
sr,x=wavfile.read('mix.wav'); x=x.astype(float)/32768
def put(sig,at,g):
    i=int(at*sr); j=min(len(x),i+len(sig)); x[i:j]+=np.stack([sig[:j-i]]*2,1)*g
t=np.arange(int(1.2*sr))/sr

rng=np.random.default_rng(18); t=np.arange(int(.12*sr))/sr
put(rng.standard_normal(len(t))*np.exp(-t*40),7.9,0.2)   # camera shutter
x/=max(1,np.max(np.abs(x))*1.02); wavfile.write('mix.wav',sr,(x*32767).astype(np.int16))
shutil.rmtree("frames",ignore_errors=True)
subprocess.run(["python3","/home/claude/ig/kit/film2.py","reel.html",str(D)],check=True,capture_output=True)
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i","frames/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","tmp.mp4"],check=True)
os.replace("tmp.mp4","reel.mp4"); print("done")
