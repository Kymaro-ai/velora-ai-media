import sys, subprocess, os, shutil, numpy as np
sys.path.insert(0,'/home/claude/ig/kit'); from music import bed
from scipy.io import wavfile
D=16.0; V='/home/claude/velora-ai-media/voice/out/'
bed('mix.wav',D,seed=2020,bpm=120,root=43,hits=[1.2,3.4,5.6,13.0],whoosh=[3.1,5.3,7.5],drop=7.8,sparkle=[7.85,9.0],groove_from=7.8,quiet=[(0,7.8)],voices=[(V+'r09-b.wav',13.3)])
sr,x=wavfile.read('mix.wav'); x=x.astype(float)/32768
def put(sig,at,g):
    i=int(at*sr); j=min(len(x),i+len(sig)); x[i:j]+=np.stack([sig[:j-i]]*2,1)*g
t=np.arange(int(.18*sr))/sr
for a in (1.95,3.95,6.35):   # little "nope" boops
    put(np.sin(2*np.pi*(520-260*t/.18)*t)*np.exp(-t*14),a,0.12)
t=np.arange(int(7.8*sr))/sr; put(np.sin(2*np.pi*55*t)*0.5*(np.sin(2*np.pi*t*1.0)>0.6),0,0.04)   # sleepy bass pulse before the drop
x/=max(1,np.max(np.abs(x))*1.02); wavfile.write('mix.wav',sr,(x*32767).astype(np.int16))
shutil.rmtree("frames",ignore_errors=True)
subprocess.run(["python3","/home/claude/ig/kit/film2.py","reel.html",str(D)],check=True,capture_output=True)
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i","frames/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","tmp.mp4"],check=True)
os.replace("tmp.mp4","reel.mp4"); print("done")
