import numpy as np, scipy.io.wavfile as w, sys
sr=44100; bpm=112; beat=60/bpm; dur=13.6
t=np.arange(int(sr*dur))/sr; out=np.zeros_like(t)
def note(f,start,length,amp,kind='pluck'):
    i0=int(start*sr); n=int(length*sr); tt=np.arange(n)/sr
    if kind=='pluck': env=np.exp(-tt*5.5)*(1-np.exp(-tt*300)); s=np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt)+.12*np.sin(6*np.pi*f*tt)
    else: env=np.minimum(1,tt/0.4)*np.minimum(1,(length-tt)/0.5); s=np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*f*1.003*tt)+.25*np.sin(4*np.pi*f*tt)
    seg=out[i0:i0+n]; seg+= (amp*env*s)[:len(seg)]
mid=lambda m:440*2**((m-69)/12)
# A minor -> F -> C -> G, original arpeggio
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
bar=4*beat; i=0; tm=0
while tm<dur:
    c=chords[i%4]
    for k in c: note(mid(k-12),tm,bar+0.3,0.07,'pad')
    note(mid(c[0]-24),tm,bar,0.12,'pad')
    pat=[0,1,2,1,2,0+12,2,1]
    for j,p in enumerate(pat):
        m=c[p%3]+(12 if p>=12 else 0)+12
        note(mid(m),tm+j*beat/2,0.6,0.09)
    i+=1; tm+=bar
# soft tick on cuts
cuts=[1.8,3.2,4.6,6.0,7.5,9.1,11.2]
for c in cuts:
    n=int(.03*sr); i0=int(c*sr); out[i0:i0+n]+=np.random.randn(n)*np.exp(-np.arange(n)/sr*200)*0.05
# kick on beats after 7.5s (payoff lift)
k=0
while k*beat<dur:
    tb=k*beat
    if tb>=7.5:
        n=int(.25*sr); tt=np.arange(n)/sr; i0=int(tb*sr)
        seg=out[i0:i0+n]; seg+=(0.22*np.sin(2*np.pi*(50+80*np.exp(-tt*30))*tt)*np.exp(-tt*12))[:len(seg)]
    k+=1
fade=int(.4*sr); out[:int(.05*sr)]*=np.linspace(0,1,int(.05*sr)); out[-fade:]*=np.linspace(1,0,fade)
out/=np.max(np.abs(out))*1.15
w.write(sys.argv[1],sr,(out*32767).astype(np.int16))
