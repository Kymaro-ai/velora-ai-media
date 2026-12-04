Rebuild:
  mkdir clip && ffmpeg -i ../../../tools/reelkit/clips/quiz.mp4 -filter_complex "[0:v]trim=1.5:7.0,setpts=PTS-STARTPTS[a];[0:v]trim=10.8:13.6,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1,fps=30,scale=600:-2" -q:v 3 clip/%04d.jpg
  python3 ../../../tools/reelkit/film2.py reel.html 18
  python3 -c "import sys;sys.path.insert(0,'../../../tools/reelkit');import music;music.bed('mix.wav',18,seed=21,bpm=100,root=45,hits=[1.2,2.4,3.6],whoosh=[5.5],sparkle=[5.8,13.8],voices=[('../../../voice/out/r09-b.wav',14.4)],groove_to=13.6)"
  ffmpeg -framerate 30 -i frames/%05d.jpg -i mix.wav -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ../reel.mp4
  python3 shots.py   (carousel + stories; screens scr_*.jpg are frames of the real app clips)
