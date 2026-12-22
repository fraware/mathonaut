#include<cmath>
#include<cstdio>
#include<algorithm>
using namespace std;
float H(int x,int y,int z){unsigned v=x*736421u+y*19349663u+z*83492791u;v=(v^(v>>16))*0x7feb352du;v=(v^(v>>15))*0x846ca68bu;return (v^(v>>16))/4294967296.f;}
float sm(float t){return t*t*(3-2*t);}
float noise(float x,float y,float z){
 int a=floor(x),b=floor(y),c=floor(z);x=sm(x-a);y=sm(y-b);z=sm(z-c);
 float q=0;for(int i=0;i<2;i++)for(int j=0;j<2;j++)for(int k=0;k<2;k++)q+=H(a+i,b+j,c+k)*(i?x:1-x)*(j?y:1-y)*(k?z:1-z);return q;
}
float fb(float x,float y,float z,int n=7){float a=.51,r=0;while(n--){r+=noise(x,y,z)*a;a*=.53;float f=x;x=2.04*y+14;y=2.06*z;z=2.05*f;}return r;}
int main(){const int W=4096,h=W/2;
for(int j=0;j<h;j++){double p=M_PI*(.5-(j+.5)/h);for(int i=0;i<W;i++){
double t=2*M_PI*(i+.5)/W;float x=-cos(t)*cos(p),y=sin(p),z=sin(t)*cos(p);
float g=fb(3*x,3*y,3*z,5),a=fb(7*x+g,7*y,7*z+g,9),b=fb(11*x+4*a,12*y,11*z,8),c=fb(2*x+8,2*y,2*z),v=y-.37*x+.06*z+.65*(g-.53)+.22*(a-.5);
float dust=exp(-abs(v)*5)*pow(max(0.f,a+.52f*b-.46f),2.6)*6,band=exp(-abs(v)*3)*(.24+.63*g);
float d=clamp(2*c-.54f,0.f,1.f),n=(H(i,j,5)-.5)*3;
for(float q:{5+band*14+dust*(14+64*d),10+band*24+dust*(56+8*d),20+band*37+dust*(79-21*d)})putchar(clamp(int(q+n),0,255));}}}
