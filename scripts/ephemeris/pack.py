"""pack.py: the fitted theory of the planets and of the Moon as one binary block for the page. int8 arguments, int32 amplitudes (1e-9), doubles for polynomials"""
import sys,json,pickle,struct,base64,gzip; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from load import *
mean=json.load(open(R+'mean.json')); b=bytearray(); w=lambda f,*x:b.extend(struct.pack('<'+f,*x)); nf=0
for i in range(9):
    P=mean['poly'][i]; w('ddB',*mean['lam'][i],len(P)); w('%dd'%len(P),*P)
for n in N:
    E=pickle.load(open(R+'fit4_'+n+'.pkl','rb')); w('d',E['a']['a0'])
    for k in 'alzs':
        F=E[k]; d=F['deg']+1; c=np.asarray(F['c']); real=F['real']; m=len(F['fun']); nf+=m; w('BH',d,m)
        if real: w('%dd'%d,*[float(x) for x in c[:d]]); co=c[d:].reshape(-1,2)
        else: w('%dd'%(2*d),*[y for x in c[:d] for y in (x.real,x.imag)]); co=np.array([[x.real,x.imag] for x in c[d:]]).reshape(-1,2)
        for (K,g5,g6,p),(x,y) in zip(F['fun'],co): w('12b2i',*K,g5,g6,p,int(round(x*1e9)),int(round(y*1e9)))
M=pickle.load(open(R+'moon.pkl','rb')); A=M['AMP']
for i in range(3): w('ddB',M['B'][i],M['RT'][i],len(M['C'][i])); w('%dd'%len(M['C'][i]),*M['C'][i])
w('d',A['r0']); w('HH',len(M['K']),len(M['KB']))
for k,l,r in zip(M['K'],A['l'],A['r']): w('4b2i',*[int(x) for x in k],int(round(l*1e8)),int(round(r*1e4)))
for k,l in zip(M['KB'],A['b']): w('4bi',*[int(x) for x in k],int(round(l*1e8)))
w('22d',*M['XL'].ravel()); w('4d',*M['XB'].ravel()); w('B',len(M['eq'])); w('%dd'%len(M['eq']),*M['eq'])
open(__import__('os').environ.get('EPHEMERIS_WORK','work')+'/ephemeris.bin','wb').write(b); print('functions',nf,'bytes',len(b),'gz',len(gzip.compress(bytes(b),9)),'b64',len(base64.b64encode(b)))
