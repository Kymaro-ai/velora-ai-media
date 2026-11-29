# music.py — original music beds for VELORA reels. bed(dur, seed, bpm, key, hits=[...], whoosh=[...], drop=None, voices=[(wav,start)]) -> writes mix_raw.wav
import numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from scipy.io import wavfile
SR=48000
def note(m): return 440*2**((m-69)/12)
def bed(path, dur, seed=1, bpm=100, root=41, mode="maj", hits=(), whoosh=(), drop=None, sparkle=(), quiet=(), voices=(), groove_from=0.0, groove_to=None, soft=False):
    N=int(SR*dur); rng=np.random.default_rng(seed); L=np.zeros(N); R=np.zeros(N)
    def add(sig,start,pan=0.0,gain=1.0):
        i=int(start*SR); j=min(N,i+len(sig))
        if j<=i or i<0: return
        s=sig[:j-i]*gain; L[i:j]+=s*np.sqrt(0.5*(1-pan)); R[i:j]+=s*np.sqrt(0.5*(1+pan))
    def keys(f,d=1.6):
        n=int(d*SR); t=np.arange(n)/SR
        return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(2.2+k*1.6))/(k**1.3) for k in range(1,7))*(1-np.exp(-t*600))
    def pad(fs,d,att=0.6,rel=1.2):
        n=int(d*SR); t=np.arange(n)/SR; s=np.zeros(n)
        for f in fs:
            for dd in (-0.004,0.004): s+=sum(np.sin(2*np.pi*f*(1+dd)*k*t+k*.7)/k*np.exp(-k/2.5) for k in range(1,8))
        return s*np.clip(np.minimum(np.minimum(1,t/att),(d-t)/rel),0,1)
    third=4 if mode=="maj" else 3
    chords=[[0,third,7,12],[ -3 if mode=="maj" else -4,0+ (4 if mode=="maj" else 3) -4+4,4,9] ,[5,9,12,16],[7,11,14,19]]
    chords=[[0,third,7,12,14],[-3,0,4,9,12] if mode=="maj" else [-4,0,3,8,12],[5,9,12,16,19] if mode=="maj" else [5,8,12,15,19],[7,11,14,17,19] if mode=="maj" else [7,10,14,17,19]]
    bar=4*60/bpm; t0=0.0; ci=0
    while t0<dur:
        c=chords[ci%4]; add(pad([note(root+12+x) for x in c],bar*2+0.6,0.4,0.8),t0,0,0.014)
        n=int(bar*2*SR); tt=np.arange(n)/SR; add(np.sin(2*np.pi*note(root-12+c[0])*tt)*np.minimum(1,tt/.05)*np.exp(-tt*.35),t0,0,0.08)
        t0+=bar*2; ci+=1
    beat=60/bpm; gt=groove_to if groove_to is not None else dur-0.6
    def kick():
        n=int(0.3*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(46+62*np.exp(-t*30))/SR)*np.exp(-t*10)
    tb=groove_from; k=0; motif=[0,4,7,12,7,4,5,9]
    while tb<gt:
        if not any(a<=tb<b for a,b in quiet):
            if not soft or k%2==0: add(kick(),tb,0,0.2 if not soft else 0.12)
            h=sosfilt(butter(2,6500,'hp',fs=SR,output='sos'),rng.standard_normal(int(.04*SR)))*np.exp(-np.arange(int(.04*SR))/SR*100); add(h,tb+beat/2,0.25,0.045)
            add(keys(note(root+31+motif[k%8]),0.9),tb,(-1)**k*0.3,0.03); add(keys(note(root+31+motif[(k+3)%8]),0.9),tb+beat/2,(-1)**k*-0.3,0.02)
        tb+=beat; k+=1
    for at in hits:
        n=int(1.2*SR); t=np.arange(n)/SR; add(np.sin(2*np.pi*(44+90*np.exp(-t*12))*t)*np.exp(-t*4),at,0,0.32)
        add(sosfilt(butter(2,3000,'hp',fs=SR,output='sos'),rng.standard_normal(int(.25*SR)))*np.exp(-np.arange(int(.25*SR))/SR*22),at,0,0.07)
        add(keys(note(root+43),1.4),at,0.2,0.05)
    for at in whoosh:
        n=int(0.5*SR); t=np.arange(n)/SR; add(sosfilt(butter(2,[400,6000],'bp',fs=SR,output='sos'),rng.standard_normal(n))*np.sin(np.pi*t/.5)**2,at-0.35,0,0.25)
    if drop is not None:
        n=int(2.2*SR); t=np.arange(n)/SR; add(np.sin(2*np.pi*(36+70*np.exp(-t*7))*t)*np.exp(-t*1.6),drop,0,0.5)
        add(sosfilt(butter(2,4000,'hp',fs=SR,output='sos'),rng.standard_normal(int(1.4*SR)))*np.exp(-np.arange(int(1.4*SR))/SR*3.2),drop,0,0.08)
    for at in sparkle:
        for i in range(16): add(keys(note(root+55+(i%5)*2),0.6),at+i*0.028,(-1)**i*0.6,0.012)
    ir=rng.standard_normal(int(2.4*SR))*np.exp(-np.arange(int(2.4*SR))/SR*2.6); ir/=np.sqrt((ir**2).sum())
    L=L*0.8+fftconvolve(L,ir)[:N]*0.35; R=R*0.8+fftconvolve(R,np.roll(ir,173))[:N]*0.35
    mus=np.stack([L,R],1); mus/=np.max(np.abs(mus))*1.1
    vt=np.zeros(N); duck=np.ones(N)
    for p,st in voices:
        w=wave.open(p); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768; x=resample_poly(x,SR,sr); x=x/np.max(np.abs(x))*0.9
        i=int(st*SR); j=min(N,i+len(x)); vt[i:j]+=x[:j-i]; a=max(0,i-int(.25*SR)); bb=min(N,j+int(.3*SR)); duck[a:bb]=np.minimum(duck[a:bb],0.36)
    k=int(0.2*SR); duck=np.convolve(duck,np.ones(k)/k,mode='same')
    mix=mus*duck[:,None]*0.75+np.stack([vt,vt],1)*0.95
    fade=np.ones(N); fo=int(0.5*SR); fade[-fo:]=np.linspace(1,0,fo); fi=int(0.05*SR); fade[:fi]=np.linspace(0,1,fi); mix*=fade[:,None]
    mix/=np.max(np.abs(mix))*1.05
    wavfile.write(path,SR,(mix*32767).astype(np.int16))
