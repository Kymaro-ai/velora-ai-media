import sys, subprocess, shutil
K='/home/claude/velora-ai-media/tools/reelkit'; sys.path.insert(0,K); from music import bed
V='/home/claude/velora-ai-media/voice/out/'
D=17.5; GU=2.5; APP=5.0; DANCE=11.0; END=14.0
bed('mix.wav',D,seed=2122,bpm=120,root=45,mode="min",hits=[GU,APP,END],whoosh=[APP],drop=GU,sparkle=[DANCE,END+0.2],groove_from=GU,groove_to=END+2.5,quiet=[],voices=[(V+'r09-b.wav',END+0.35)])
if len(sys.argv)>1:
    shutil.rmtree("frames",ignore_errors=True)
    subprocess.run(["python3",K+"/film2.py","reel.html",str(D)],check=True)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i","frames/%05d.jpg","-i","mix.wav","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","../reel.mp4"],check=True)
    print("done")
