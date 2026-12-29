"""deep.py: the slow elements of the four inner planets as a table, everything else as lines -> data/deep.bin"""
import sys,struct,zlib,base64; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from lines import *
S2=np.pi/180/3600; GZ,GS=14*S2,-13*S2
def kais(n,beta): return np.kaiser(n,beta)
def low(x,dt,cut,half): # cut in turns a year
    k=np.arange(-half,half+1); h=2*cut*dt*np.sinc(2*cut*dt*k)*np.kaiser(2*half+1,7.); h/=h.sum(); return np.convolve(np.pad(x,half,mode='reflect',reflect_type='odd'),h,mode='valid')
TAPS=5
def back(tab,t0,h,t,beta=6.8): # windowed sinc through 2*TAPS samples
    u=(t-t0)/h; i=np.floor(u).astype(int); f=u-i; s=0
    for k in range(-TAPS+1,TAPS+1):
        x=f-k; j=np.clip(i+k,0,len(tab)-1); s=s+tab[j]*np.sinc(x)*np.i0(beta*np.sqrt(np.maximum(0,1-(x/TAPS)**2)))/np.i0(beta)
    return s
if __name__=='__main__':
    t,E=series(); dt=t[1]-t[0]
    for h in (8000.,10000.,12000.,15000.):
        out=[]
        for b in range(4):
            for z,g in ((E[:,b,2]+1j*E[:,b,3],GZ),(E[:,b,4]+1j*E[:,b,5],GS)):
                y=z*np.exp(-1j*g*t); f=low(y,dt,.5/h*.92,int(6*h/dt)); st=int(round(h/dt)); c=len(t)//2; idx=np.arange(c%st,len(t),st); tab=f[idx]; r=back(tab,t[idx[0]],h,t)*np.exp(1j*g*t); w=slice(int(8*h/dt),-int(8*h/dt)); out.append('%.1e/%.1e'%(np.abs(r-z)[w].std(),np.abs(r-z)[w].max()))
        print(h,out,flush=True)
