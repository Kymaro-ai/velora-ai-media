import sys, subprocess, os, shutil, wave, json, numpy as np
K='/home/claude/velora-ai-media/tools/reelkit'; sys.path.insert(0,K); from music import bed
V='/home/claude/velora-ai-media/voice/out/'
D=18.4; APP=9.4; END=14.7
CH=[(V+'r19-c1.wav',0.3),(V+'r19-c2.wav',3.65),(V+'r19-c3.wav',6.9)]
env=np.zeros(int(D*30)+2)
for p,st in CH:
    w=wave.open(p); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    hop=sr//30
    for i in range(len(x)//hop):
        r=np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)); f=int(round(st*30))+i
        if f<len(env): env[f]=r
env=env/env.max(); env=np.clip((env-0.08)/0.5,0,1)
open('env.js','w').write('const ENV='+json.dumps([round(float(v),3) for v in env])+';')
bed('mix.wav',D,seed=1930,bpm=120,root=45,hits=[APP,END],whoosh=[6.3,APP],drop=APP,sparkle=[0.2,END+0.2],groove_from=APP,groove_to=END+2.5,voices=CH+[(V+'r09-b.wav',END+0.35)])
if len(sys.argv)>1:
    shutil.rmtree("frames",ignore_errors=True)
    subprocess.run(["python3",K+"/film2.py","reel.html",str(D)],check=True)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i","frames/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","reel.mp4"],check=True)
    print("done")
