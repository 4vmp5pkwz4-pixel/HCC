/* sol.c — the eight planets and Pluto for many million years: Jacobi coordinates, Kepler drifts and kicks in the scheme SABA3 of Laskar and Robutel
   (2001), relativity of the Sun as a potential in 1/r^2, the oblateness of the Sun and the pair Earth-Moon as a potential in 1/r^3. Units: au, day.
   sol STATE OUT YEARS(+-) STEPDAYS ; every 500 years the elements averaged under a Hann window of 1000 years are written as doubles */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef double v8 __attribute__((vector_size(64)));
typedef long long l8 __attribute__((vector_size(64)));
#include <immintrin.h>
#define V(x) ((v8)_mm512_set1_pd(x))
static inline v8 vsqrt(v8 a){ return (v8)_mm512_sqrt_pd((__m512d)a); }
static inline v8 vmin(v8 a,v8 b){ return (v8)_mm512_min_pd((__m512d)a,(__m512d)b); }
#define N 8
static double GM0=2.9591220828559115e-04, C2=173.14463267424031*173.14463267424031;
static double m[9], eta[9], mu8[8] __attribute__((aligned(64))); static v8 MU, M8, Q8;
static v8 X[3],W[3]; /* Jacobi */ static double PX[3],PV[3],muP, GMP, DM=0, MDOT=-9.0e-14/365.25, KV[9]={0}, QM=.8538; /* the part of the Moon: set so that the ellipse of the Earth turns as in DE441; the plain mean over the lunar orbit would give .951 */ static double A[8][8], B0[8]; /* x_i = sum A_ij X_j ; x_0 = sum B0_j X_j */
static v8 Acol[8], Jcol[8], IE;
static inline v8 trigs(v8 x, v8 *omc){ v8 z=x*x; /* sin x and 1-cos x, |x|<1.2 */
  v8 s=V(-7.6471637318198164759e-13); s=s*z+V(1.6059043836821613341e-10); s=s*z+V(-2.5052108385441718775e-08); s=s*z+V(2.7557319223985890653e-06); s=s*z+V(-1.9841269841269841270e-04); s=s*z+V(8.3333333333333333333e-03); s=s*z+V(-1.6666666666666666667e-01); s=x+x*z*s;
  v8 c=V(4.7794773323873852974e-14); c=c*z+V(-1.1470745597729724714e-11); c=c*z+V(2.0876756987868098979e-09); c=c*z+V(-2.7557319223985890653e-07); c=c*z+V(2.4801587301587301587e-05); c=c*z+V(-1.3888888888888888889e-03); c=c*z+V(4.1666666666666666667e-02); c=c*z+V(-.5); *omc=-z*c; return s; }
static inline void drift8(v8 *x, v8 *w, v8 mu, double dt){
  v8 r2=x[0]*x[0]+x[1]*x[1]+x[2]*x[2], r0=vsqrt(r2), ir=V(1.)/r0, v2=w[0]*w[0]+w[1]*w[1]+w[2]*w[2], ia=V(2.)*ir-v2/mu, a=V(1.)/ia, n=vsqrt(mu*ia)*ia; v8 ec=V(1.)-r0*ia, es=(x[0]*w[0]+x[1]*w[1]+x[2]*w[2])/vsqrt(mu*a), dM=n*V(dt);
  v8 e=dM/(V(1.)-ec), s,c; e=e-V(.5)*es*e*e/(V(1.)-ec);
  for(int k=0;k<3;k++){ s=trigs(e,&c); v8 f=e-ec*s+es*c-dM, f1=V(1.)-ec+ec*c+es*s, f2=ec*s+es*(V(1.)-c); v8 d=-f/f1; d=-f/(f1+V(.5)*d*f2); e+=d; }
  s=trigs(e,&c); v8 r=a*(V(1.)-ec+ec*c+es*s), F=V(1.)-a*ir*c, G=V(dt)+(s-e)/n, iR=V(1.)/r, Fd=-n*a*a*ir*iR*s, Gd=V(1.)-a*iR*c;
  for(int k=0;k<3;k++){ v8 p=x[k], q=w[k]; x[k]=F*p+G*q; w[k]=Fd*p+Gd*q; } }
static inline double trig1(double x, double *omc){ double z=x*x; /* sin x and 1-cos x, |x|<1.2 */
  double s=(-7.6471637318198164759e-13); s=s*z+(1.6059043836821613341e-10); s=s*z+(-2.5052108385441718775e-08); s=s*z+(2.7557319223985890653e-06); s=s*z+(-1.9841269841269841270e-04); s=s*z+(8.3333333333333333333e-03); s=s*z+(-1.6666666666666666667e-01); s=x+x*z*s;
  double c=(4.7794773323873852974e-14); c=c*z+(-1.1470745597729724714e-11); c=c*z+(2.0876756987868098979e-09); c=c*z+(-2.7557319223985890653e-07); c=c*z+(2.4801587301587301587e-05); c=c*z+(-1.3888888888888888889e-03); c=c*z+(4.1666666666666666667e-02); c=c*z+(-.5); *omc=-z*c; return s; }
static inline void drift1(double *x, double *w, double mu, double dt){
  double r2=x[0]*x[0]+x[1]*x[1]+x[2]*x[2], r0=sqrt(r2), ir=(1.)/r0, v2=w[0]*w[0]+w[1]*w[1]+w[2]*w[2], ia=(2.)*ir-v2/mu, a=(1.)/ia, n=sqrt(mu*ia)*ia; double ec=(1.)-r0*ia, es=(x[0]*w[0]+x[1]*w[1]+x[2]*w[2])/sqrt(mu*a), dM=n*(dt);
  double e=dM/((1.)-ec), s,c; e=e-(.5)*es*e*e/((1.)-ec);
  for(int k=0;k<3;k++){ s=trig1(e,&c); double f=e-ec*s+es*c-dM, f1=(1.)-ec+ec*c+es*s, f2=ec*s+es*((1.)-c); double d=-f/f1; d=-f/(f1+(.5)*d*f2); e+=d; }
  s=trig1(e,&c); double r=a*((1.)-ec+ec*c+es*s), F=(1.)-a*ir*c, G=(dt)+(s-e)/n, iR=(1.)/r, Fd=-n*a*a*ir*iR*s, Gd=(1.)-a*iR*c;
  for(int k=0;k<3;k++){ double p=x[k], q=w[k]; x[k]=F*p+G*q; w[k]=Fd*p+Gd*q; } }
static void drift(double dt){ drift8(X,W,MU,dt); drift1(PX,PV,muP,dt); }
static void place(v8 *x,double *x0){ for(int k=0;k<3;k++){ v8 s=V(0.); double z=0; for(int j=0;j<8;j++){ s+=Acol[j]*V(X[k][j]); z+=B0[j]*X[k][j]; } x[k]=s; x0[k]=z; } }
static void kick(double dt){ v8 x[3], a[3]; double x0[3], a0[3]; place(x,x0); for(int k=0;k<3;k++) a[k]=V(0.);
  for(int j=0;j<8;j++){ v8 d0=V(x[0][j])-x[0], d1=V(x[1][j])-x[1], d2=V(x[2][j])-x[2], r2=d0*d0+d1*d1+d2*d2; r2[j]=1e300; v8 i3=V(m[j+1])/(r2*vsqrt(r2)); i3[j]=0; a[0]+=d0*i3; a[1]+=d1*i3; a[2]+=d2*i3; }
  v8 h0=x[0]-V(x0[0]), h1=x[1]-V(x0[1]), h2=x[2]-V(x0[2]), r2=h0*h0+h1*h1+h2*h2, i2=V(1.)/r2, i1=vsqrt(i2), g=V(GM0)*i2*i1*(V(1.+DM)+V(6.*GM0/C2)*i1+V(1.5)*Q8*i2);
  a[0]-=g*h0; a[1]-=g*h1; a[2]-=g*h2; v8 q=g*M8/V(GM0); a0[0]=a0[1]=a0[2]=0; for(int j=0;j<8;j++){ a0[0]+=q[j]*h0[j]; a0[1]+=q[j]*h1[j]; a0[2]+=q[j]*h2[j]; }
  { v8 d0=V(PX[0])-x[0], d1=V(PX[1])-x[1], d2=V(PX[2])-x[2], r=d0*d0+d1*d1+d2*d2, i3=V(GMP)/(r*vsqrt(r)); a[0]+=d0*i3; a[1]+=d1*i3; a[2]+=d2*i3; double e0=PX[0]-x0[0], e1=PX[1]-x0[1], e2=PX[2]-x0[2], q2=1./(e0*e0+e1*e1+e2*e2), w3=GMP*q2*sqrt(q2); a0[0]+=w3*e0; a0[1]+=w3*e1; a0[2]+=w3*e2; }
  /* Jacobi accelerations less the Kepler part: b_i = a_i - A_{i-1}, a constant matrix */
  v8 r3=X[0]*X[0]+X[1]*X[1]+X[2]*X[2]; r3=MU/(r3*vsqrt(r3)); v8 b[3]; for(int k=0;k<3;k++){ v8 u=a[k]-V(GM0*a0[k])*IE; for(int j=0;j<7;j++) u-=Jcol[j]*V(a[k][j]); b[k]=u; }
  /* Pluto feels all and moves none */
  { v8 d0=x[0]-V(PX[0]), d1=x[1]-V(PX[1]), d2=x[2]-V(PX[2]), r=d0*d0+d1*d1+d2*d2, i3=M8/(r*vsqrt(r)); double p[3]={0,0,0}; for(int j=0;j<8;j++){ p[0]+=d0[j]*i3[j]; p[1]+=d1[j]*i3[j]; p[2]+=d2[j]*i3[j]; }
    double e0=PX[0]-x0[0], e1=PX[1]-x0[1], e2=PX[2]-x0[2], q2=1./(e0*e0+e1*e1+e2*e2), q1=sqrt(q2), gg=GM0*q2*q1*(1.+DM+6.*GM0/C2*q1), R2=PX[0]*PX[0]+PX[1]*PX[1]+PX[2]*PX[2], k3=muP/(R2*sqrt(R2)); PV[0]+=dt*(p[0]-gg*e0+k3*PX[0]); PV[1]+=dt*(p[1]-gg*e1+k3*PX[1]); PV[2]+=dt*(p[2]-gg*e2+k3*PX[2]); }
  for(int k=0;k<3;k++) W[k]+=V(dt)*(b[k]+r3*X[k]); }
static void elem(const double *x,const double *w,double mu,double *o){ /* a, lambda, k, h, q, p */
  double r=sqrt(x[0]*x[0]+x[1]*x[1]+x[2]*x[2]), v2=w[0]*w[0]+w[1]*w[1]+w[2]*w[2], a=1./(2./r-v2/mu), h[3]={x[1]*w[2]-x[2]*w[1],x[2]*w[0]-x[0]*w[2],x[0]*w[1]-x[1]*w[0]}, H=sqrt(h[0]*h[0]+h[1]*h[1]+h[2]*h[2]), c=h[2]/H, D=1./sqrt(2.*(1.+c)), q=-h[1]/H*D, p=h[0]/H*D, chi=sqrt(1.-p*p-q*q);
  double f[3]={1-2*p*p,2*p*q,-2*p*chi}, g[3]={2*p*q,1-2*q*q,2*q*chi}, E[3]={(w[1]*h[2]-w[2]*h[1])/mu-x[0]/r,(w[2]*h[0]-w[0]*h[2])/mu-x[1]/r,(w[0]*h[1]-w[1]*h[0])/mu-x[2]/r};
  double k_=E[0]*f[0]+E[1]*f[1]+E[2]*f[2], h_=E[0]*g[0]+E[1]*g[1]+E[2]*g[2], X_=x[0]*f[0]+x[1]*f[1]+x[2]*f[2], Y_=x[0]*g[0]+x[1]*g[1]+x[2]*g[2], bt=1./(1.+sqrt(1.-k_*k_-h_*h_)), rv=(x[0]*w[0]+x[1]*w[1]+x[2]*w[2])/sqrt(mu*a);
  double cF=k_+((1.-k_*k_*bt)*X_-h_*k_*bt*Y_)/(a*sqrt(1.-k_*k_-h_*h_)), sF=h_+((1.-h_*h_*bt)*Y_-h_*k_*bt*X_)/(a*sqrt(1.-k_*k_-h_*h_));
  o[0]=a; o[1]=atan2(sF,cF)-rv; o[2]=k_; o[3]=h_; o[4]=q; o[5]=p; }
int main(int c,char **v){ FILE *f=fopen(v[1],"r"); double s[10][6]; int id; for(int i=0;i<10;i++) if(fscanf(f,"%d %lf, %lf, %lf, %lf, %lf, %lf,",&id,s[i],s[i]+1,s[i]+2,s[i]+3,s[i]+4,s[i]+5)!=7) return 1; fclose(f);
  static const double K[9]={2.9591225740912142e-04,2.9591293262935277e-04,2.9591310798525883e-04,2.9591230377960467e-04,2.9619474286160611e-04,2.9599680534422878e-04,2.9592512854976919e-04,2.9592745186772209e-04,2.9591221045906181e-04};
  if(getenv("QM")) QM=atof(getenv("QM")); double yrs=atof(v[3]), h=atof(v[4])*(yrs<0?-1:1); m[0]=GM0; for(int i=0;i<8;i++) m[i+1]=K[i]-GM0; eta[0]=GM0; for(int i=1;i<9;i++) eta[i]=eta[i-1]+m[i]; GMP=K[8]-GM0; muP=eta[8]+GMP;
  for(int i=0;i<8;i++){ MU[i]=eta[i+1]; M8[i]=m[i+1]; Q8[i]=2.2e-7*pow(695700./149597870.7,2); } Q8[2]+=.5*.0121505844*.9878494156*pow(384399./149597870.7,2)*QM;
  { FILE *q=fopen("kv.txt","r"); if(q){ for(int i=0;i<9;i++) if(fscanf(q,"%lf",KV+i)!=1) KV[i]=0; fclose(q); } for(int i=0;i<9;i++) for(int k=3;k<6;k++) s[i+1][k]=s[0][k]+(s[i+1][k]-s[0][k])*(1.+KV[i]); }
  /* barycentre at rest, then Jacobi */
  double cm[6]={0}; for(int k=0;k<6;k++){ for(int i=0;i<9;i++) cm[k]+=m[i]*s[i][k]; cm[k]/=eta[8]; } for(int i=0;i<10;i++) for(int k=0;k<6;k++) s[i][k]-=cm[k];
  for(int k=0;k<6;k++){ double S=m[0]*s[0][k]; for(int i=1;i<9;i++){ double J=s[i][k]-S/eta[i-1]; if(k<3) X[k][i-1]=J; else W[k-3][i-1]=J; S+=m[i]*s[i][k]; } if(k<3) PX[k]=s[9][k]; else PV[k-3]=s[9][k]; }
  for(int j=0;j<8;j++){ /* unit Jacobi vector j: where do the bodies stand */ double S=0; for(int i=8;i>=1;i--){ double xj=(i-1==j)?1:0; A[i-1][j]=S+eta[i-1]/eta[i]*xj; S-=m[i]/eta[i]*xj; } B0[j]=S; } for(int j=0;j<8;j++) for(int i=0;i<8;i++) Acol[j][i]=A[i][j]; for(int i=0;i<8;i++) IE[i]=1./eta[i]; for(int j=0;j<8;j++) for(int i=0;i<8;i++) Jcol[j][i]=i>j?m[j+1]/eta[i]:0;
  static const double L0[9]={252.25166724,181.97970850,100.46691572,-4.56813164,34.33479152,50.07571329,314.20276625,304.22289287,238.96535011}, L1[9]={149472.67486623,58517.81560260,35999.37306329,19140.29934243,3034.90371757,1222.11494724,428.49512595,218.46515314,145.18042903};
  double c1=.5-sqrt(15.)/10, c2=sqrt(15.)/10, d1=5./18, d2=4./9, last[9]={0}; long nstep=(long)(fabs(yrs)*365.25/fabs(h)), every=12; int first=1;
  double hw=500*365.25; /* half window */ static double acc[2][9][6], wt[2]; long win[2]={0,1}; FILE *o=fopen(v[2],"wb"); double D=M_PI/180;
  drift(c1*h); for(long i=0;i<nstep;i++){ DM=MDOT*(i+.5)*h; kick(d1*h); drift(c2*h); kick(d2*h); drift(c2*h); kick(d1*h);
    if((i+1)%every==0){ drift(c1*h); double t=(i+1)*h, at=fabs(t); double E[9][6]; for(int b=0;b<9;b++){ double x[3],w[3]; if(b<8) for(int k=0;k<3;k++){ x[k]=X[k][b]; w[k]=W[k][b]; } else for(int k=0;k<3;k++){ x[k]=PX[k]; w[k]=PV[k]; } elem(x,w,b<8?MU[b]:muP,E[b]); double l=E[b][1]-(L0[b]+fmod(L1[b]*(t/36525.),360.))*D; l-=2*M_PI*floor((l-last[b])/(2*M_PI)+.5); last[b]=l; E[b][1]=l; }
      if(!(E[0][2]*E[0][2]+E[0][3]*E[0][3]<1)){ printf("lost at %g yr\n",t/365.25); break; }
      for(int q=0;q<2;q++){ double u=(at-win[q]*hw)/hw; if(u>=1){ if(wt[q]>0){ double T=win[q]*hw/365.25*(h<0?-1:1); fwrite(&T,8,1,o); for(int b=0;b<9;b++) for(int k=0;k<6;k++) acc[q][b][k]/=wt[q]; fwrite(acc[q],8,54,o); } memset(acc[q],0,sizeof acc[q]); wt[q]=0; win[q]+=2; u=(at-win[q]*hw)/hw; } if(u>-1&&u<1){ double g=.5+.5*cos(M_PI*u); wt[q]+=g; for(int b=0;b<9;b++) for(int k=0;k<6;k++) acc[q][b][k]+=g*E[b][k]; } }
      drift(c1*h); } else drift(2*c1*h); }
  fclose(o); if(c>5){ drift(-c1*h); v8 x[3]; double x0[3]; place(x,x0); double t=nstep*h; printf("JD %.4f\n",2451545.0+t); for(int b=0;b<8;b++) printf("%d %.15e %.15e %.15e\n",b+1,x[0][b]-x0[0],x[1][b]-x0[1],x[2][b]-x0[2]); printf("9 %.15e %.15e %.15e\n",PX[0]-x0[0],PX[1]-x0[1],PX[2]-x0[2]); }
  return 0; }
