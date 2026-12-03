Rebuild:
  ffmpeg -ss 1.5 -t 10.5 -i ../../../tools/reelkit/clips/letter.mp4 -vf "fps=30,scale=600:-2" -q:v 3 clip/%04d.jpg
  python3 ../../../tools/reelkit/film2.py reel.html 18
  python3 -c "import sys;sys.path.insert(0,'../../../tools/reelkit');import music;music.bed('mix.wav',18,seed=12,bpm=100,root=43,hits=[2.4],whoosh=[2.4],sparkle=[2.45,13.3],voices=[('../../../voice/out/r09-b.wav',14.0)],groove_to=13.2)"
  ffmpeg -framerate 30 -i frames/%05d.jpg -i mix.wav -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ../reel.mp4
  python3 shots.py   (post.jpg + stories)
