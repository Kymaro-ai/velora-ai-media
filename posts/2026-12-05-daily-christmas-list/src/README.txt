Rebuild:
  mkdir clip && ffmpeg -i ../../../tools/reelkit/clips/remind.mp4 -vf "fps=30,scale=600:-2" -q:v 3 clip/%04d.jpg
  python3 ../../../tools/reelkit/film2.py reel.html 18.5
  python3 -c "import sys;sys.path.insert(0,'../../../tools/reelkit');import music;music.bed('mix.wav',18.5,seed=33,bpm=100,root=43,hits=[1.2,2.4,3.6,4.8],whoosh=[6.6],sparkle=[7.0,14.4],voices=[('../../../voice/out/r09-b.wav',14.9)],groove_to=14.2)"
  ffmpeg -framerate 30 -i frames/%05d.jpg -i mix.wav -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ../reel.mp4
  python3 shots.py   (carousel + stories; scr_*.jpg are frames of the real app clips)
