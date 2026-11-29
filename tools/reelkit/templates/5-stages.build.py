import sys, subprocess, os, shutil, numpy as np
sys.path.insert(0,'/home/claude/ig/kit'); from music import bed
from scipy.io import wavfile
D=17.0; V='/home/claude/velora-ai-media/voice/out/'
bed('mix.wav',D,seed=1616,bpm=112,root=43,hits=[0.1,2.6,5.0,7.3,9.7,14.4],whoosh=[9.7,14.4],drop=5.0,sparkle=[12.75],groove_from=0.0,voices=[(V+'r10-b.wav',12.8),(V+'r09-b.wav',15.25)])
sr,x=wavfile.read('mix.wav'); x=x.astype(float)/32768
def put(sig,at,g):
    i=int(at*sr); j=min(len(x),i+len(sig)); x[i:j]+=np.stack([sig[:j-i]]*2,1)*g
rng=np.random.default_rng(16)
tt=0.2
while tt<9.6:   # clock ticking, faster through the night
    n=int(.03*sr); put(rng.standard_normal(n)*np.exp(-np.arange(n)/sr*260),tt,0.08); tt+=max(0.18,0.5-tt*0.035)
t=np.arange(int(.9*sr))/sr; put(np.sin(2*np.pi*(880+200*np.sin(2*np.pi*12*t))*t)*(t%0.25<0.15)*np.exp(-t*1.5),7.6,0.05)   # alarm beeps
x/=max(1,np.max(np.abs(x))*1.02); wavfile.write('mix.wav',sr,(x*32767).astype(np.int16))
shutil.rmtree("frames",ignore_errors=True)
subprocess.run(["python3","/home/claude/ig/kit/film2.py","reel.html",str(D)],check=True,capture_output=True)
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i","frames/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","tmp.mp4"],check=True)
os.replace("tmp.mp4","reel.mp4"); print("done")
