import {campShade} from './camp-yards.js'
import {maxLamps} from './local-light.js'
import {foliage,meadow} from './foliage.js'
import {storm,snow,frost,rainLevel} from './climate.js'
// Same Blender vertex and transform formats as the offline renderer.
// Reuse the shadow texture until geometry or the minute's sun direction changes.
// Both the farm and extended valley shade the same world-space water surface.
// A small tile holds the gradient of a height field, choppy crests and a
// second, independent noise field. Bake once and let mipmaps filter distance.
function waterTile(n){
 let seed=71513
 const noise=Float32Array.from({length:n*n},()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648))
 const height=new Float32Array(n*n),tile=new Uint8Array(n*n*4)
 const idx=(x,y)=>(y&(n-1))*n+(x&(n-1))
 const fade=t=>t*t*(3-2*t)
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){
   for(let m=2;m<=32;m*=2){
     const u=x-x%m,v=y-y%m,a=fade((x-u)/m),b=fade((y-v)/m)
     const p=noise[idx(u,v)]*(1-a)+noise[idx(u+m,v)]*a
     const q=noise[idx(u,v+m)]*(1-a)+noise[idx(u+m,v+m)]*a
     height[i]+=(p+(q-p)*b)*Math.sqrt(m)
   }
 }
 const byte=v=>Math.round(Math.max(0,Math.min(255,127.5+v)))
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){
   const dx=height[idx(x+1,y)]-height[idx(x-1,y)]
   const dy=height[idx(x,y+1)]-height[idx(x,y-1)]
   tile[4*i]=byte(dx*29)
   tile[4*i+1]=byte(dy*29)
   tile[4*i+2]=byte(height[i]*14)
   tile[4*i+3]=byte(height[idx(y+37,x+63)]*16)
 }
 return tile
}
const lighting=`
uniform vec4 sunlight;
uniform vec2 water; // seconds, rain intensity
uniform float iceCover;
uniform vec4 orbit;
uniform float eyeY;
uniform vec4 lens;
uniform float nightTint;
uniform int beamCount;
uniform vec4 beams[6]; // start x, y, z, then shaft x, y, z, four towers in each
uniform vec3 beamEye;
// Find the closest point of the sweeping shaft to the visible ray
// segment. Clip at the surface instead of drawing over foreground walls.
// All four towers share one pass. A loop here cost a third of an overview frame.
vec3 searchlights(vec3 point){
  vec3 ray=point-beamEye;
  float inv=1./max(.001,dot(ray,ray));
  vec4 sx=beams[0]-beamEye.x,sy=beams[1]-beamEye.y,sz=beams[2]-beamEye.z;
  vec4 ax=beams[3],ay=beams[4],az=beams[5];
  vec4 along=(ax*ray.x+ay*ray.y+az*ray.z)*inv;
  vec4 cx=ax-ray.x*along,cy=ay-ray.y*along,cz=az-ray.z*along;
  vec4 t=clamp(-(sx*cx+sy*cy+sz*cz)/max(vec4(.001),cx*cx+cy*cy+cz*cz),0.,1.);
  vec4 px=sx+ax*t,py=sy+ay*t,pz=sz+az*t;
  vec4 k=clamp((px*ray.x+py*ray.y+pz*ray.z)*inv,0.,1.);
  vec4 gx=px-ray.x*k,gy=py-ray.y*k,gz=pz-ray.z*k;
  vec4 width=.23+.91*t;
  vec4 core=max(vec4(0.),1.-(gx*gx+gy*gy+gz*gz)/(width*width));
  vec4 hx=ray.x-sx-ax,hy=ray.y-sy-ay,hz=ray.z-sz-az;
  vec4 glow=core*core*(.54-.36*t)+.37*max(vec4(0.),1.-(hx*hx+hy*hy+hz*hz)*.72);
  return dot(glow,vec4(1.))*vec3(1.,.92,.53);
}
vec3 nightColor(vec3 c){
  return mix(c,vec3(27.,33.,104.)/255.,nightTint);
}
vec3 coat(vec3 base,vec2 xz,float up){
  if(iceCover<=0.||up<.28)return base;
  float coverage=.78+.13*sin(xz.x*2.3+xz.y*1.3)+.09*cos(xz.y*5.8-xz.x);
  float mask=smoothstep(.28,.89,up)*coverage*iceCover;
  return mix(base,vec3(.82,.916,.98)+.04*base,mask);
}
// Photographed ground. Vertex colour says what grows here and how shaded it is,
// the photographs supply the surface. Layers: turf, meadow, earth, cliff, sand.
uniform sampler2DArray nature;
uniform float natureOn;
const vec3 weigh=vec3(.3,.59,.11);
vec3 cliff(vec3 p,vec3 N,vec3 dx,vec3 dy){
  vec3 c=vec3(0.);
  float side=smoothstep(.35,.65,abs(N.x)/(abs(N.x)+abs(N.z)+.001));
  vec2 bend=vec2(0.,.35*sin(p.x*.21+p.z*.17));
  if(side<1.)c+=(1.-side)*textureGrad(nature,vec3(p.xy*.145+bend,3.),dx.xy*.145,dy.xy*.145).rgb;
  if(side>0.)c+=side*textureGrad(nature,vec3(p.zy*.145+bend+.37,3.),dx.zy*.145,dy.zy*.145).rgb;
  // The same beds at a larger scale, so a tall face does not repeat.
  vec2 wide=vec2(p.x+p.z,p.y)*.031;
  float broad=dot(textureGrad(nature,vec3(wide,3.),(dx.xy+vec2(dx.z,0.))*.031,(dy.xy+vec2(dy.z,0.))*.031).rgb,weigh);
  return c*(.45+1.12*broad);
}
// What people build and wear. 1 reads the material off the paint: brown is wood, grey is
// concrete, a strong colour is paint over rusting steel. 2 is cloth, 3 is hair or plumage,
// 4 a vehicle, all painted steel, 5 a loose stone.
uniform sampler2DArray craft;
uniform int material;
vec3 crafted(vec3 c,vec3 q,vec3 n){
  if(material==0||natureOn<1.5)return c;
  vec3 dx=dFdx(q),dy=dFdy(q),a=abs(n);
  vec2 uv=q.xy,u=dx.xy,v=dy.xy;
  if(a.y>a.x&&a.y>a.z){uv=q.xz;u=dx.xz;v=dy.xz;}
  else if(a.x>a.z){uv=q.zy;u=dx.zy;v=dy.zy;}
  float l=dot(c,weigh);
  if(material==5){
    // Project onto the ledge instead of stretching the wall texture across its top.
    bool top=a.y>max(a.x,a.z);
    if(top){q=q.xzy;n=n.xzy;dx=dx.xzy;dy=dy.xzy;}
    return c*(.35+(top?1.47:2.1)*cliff(q*2.6,n,dx*2.6,dy*2.6));
  }
  if(material==2||material==3){
    float fine=material==2?5.5:2.6;
    // Faces and hands stay smooth.
    float skin=material==2?smoothstep(.38,.52,c.g)*smoothstep(.12,.24,c.r-c.b)*smoothstep(1.3,1.,(c.g-c.b)/max(.01,c.r-c.g)):0.;
    float t=textureGrad(craft,vec3(uv*fine,material==2?3.:4.),u*fine,v*fine).g;
    return mix(mix(vec3(l),c,.82)*(.42+1.16*t),c,skin);
  }
  float top=max(c.r,max(c.g,c.b)),s=(top-min(c.r,min(c.g,c.b)))/(top+.001),tan=c.g/(c.r+.001);
  if(c.g>c.r*1.06&&c.g>c.b*1.25)return mix(vec3(l),c,.85); // leaves and lawns
  float wood=smoothstep(.40,.48,tan)*(1.-smoothstep(.74,.82,tan))*smoothstep(.26,.38,s)*step(c.b,c.g);
  if(material==4)wood=0.;
  float stone=(1.-wood)*(1.-smoothstep(.34,.50,c.b>c.r?s*.82:s));
  vec3 o=vec3(0.);
  if(wood>0.){
    float t=textureGrad(craft,vec3(uv*.9,0.),u*.9,v*.9).g;
    o+=wood*mix(l*vec3(1.20,.97,.72),c,.35)*(.28+1.40*t);
  }
  if(stone>0.){
    float t=textureGrad(craft,vec3(uv*.42,1.),u*.42,v*.42).g,w=textureGrad(craft,vec3(uv*.09+.3,1.),u*.09,v*.09).g;
    o+=stone*mix(l*vec3(1.06,1.01,.92),c,.20)*(.28+.95*t+.55*w);
  }
  if(wood+stone<1.){
    vec3 t=textureGrad(craft,vec3(uv*.55,2.),u*.55,v*.55).rgb;
    float rust=smoothstep(.17,.36,t.r-t.b);
    o+=(1.-wood-stone)*mix(mix(vec3(l),c,.80)*(.66+1.05*dot(t,weigh)),t*1.1,rust*.38);
  }
  return o;
}
vec3 terrain(vec3 c,vec3 p,vec3 N){
  if(natureOn<.5)return c;
  vec3 dx=dFdx(p),dy=dFdy(p);
  float lum=dot(c,weigh);
  vec3 hue=c*(.5/max(.05,lum));
  float n=sin(p.x*.37+1.7*sin(p.z*.23))*sin(p.z*.31+1.5*sin(p.x*.19));
  float fine=sin(p.x*2.9+p.z*1.3)*sin(p.z*3.3-p.x*.8);
  float warm=hue.r-hue.b,green=smoothstep(-.03,.05,hue.g-max(hue.r,hue.b)+.012*fine);
  float rocky=max(smoothstep(.82,.64,abs(N.y)+.05*fine+.03*n),(1.-green)*smoothstep(.10,.02,warm));
  vec3 soil=vec3(0.),stone=vec3(0.);
  if(rocky<1.){
    vec2 q=p.xz,u=dx.xz,v=dy.xz;
    if(green>0.){
      float patchy=smoothstep(-.35,.55,n+.25*fine);
      vec3 turf=textureGrad(nature,vec3(q*.27,0.),u*.27,v*.27).rgb;
      mat2 r=mat2(.8,.6,-.6,.8);
      turf=mix(turf,textureGrad(nature,vec3(r*q*.16,1.),r*u*.16,r*v*.16).rgb,.25+.6*patchy);
      float broad=dot(textureGrad(nature,vec3(r*q*.037,1.),r*u*.037,r*v*.037).rgb,weigh);
      soil+=green*turf*(.5+1.15*broad)*mix(vec3(1.),c/max(.05,lum)*vec3(.54,.54,.54),.3);
    }
    if(green<1.){
      float sandy=smoothstep(.66,.74,lum);
      vec3 bare=textureGrad(nature,vec3(q*.23,2.),u*.23,v*.23).rgb;
      if(sandy>0.)bare=mix(bare,textureGrad(nature,vec3(q*.21,4.),u*.21,v*.21).rgb*.92,sandy);
      soil+=(1.-green)*bare*(1.+.12*n);
    }
    soil*=clamp(lum/mix(.55,.56,green),.3,1.25);
  }
  if(rocky>0.){
    stone=cliff(p,N,dx,dy)*clamp(.35+lum*1.5,.4,1.25);
    // Snow lies where the survey painted a pale blue summit.
    stone=mix(stone,vec3(.87,.91,.96),smoothstep(.60,.72,lum)*smoothstep(.0,.06,c.b-c.r)*smoothstep(.35,.7,N.y));
  }
  float wet=1.-smoothstep(.0,.29,abs(p.y+9.168)+.035*fine);
  return mix(soil,stone,rocky)*(1.-.31*wet*smoothstep(.53,.72,lum));
}
vec3 sunDirection(){return normalize(vec3(sunlight.x,1.,sunlight.y));}
// Rich daylight for the whole scene: an S-curve for depth, fuller pigment,
// golden highlights over cool shadows. Night keeps its own palette.
vec3 grade(vec3 c){
  c=clamp(c,0.,1.);
  float l=dot(c,vec3(.2126,.7152,.0722));
  vec3 g=mix(vec3(l),c,1.15);
  g=mix(g,g*g*(3.-2.*g),.50);
  g*=mix(vec3(.90,.92,1.00),vec3(1.06,.985,.95),smoothstep(.12,.70,l));
  return mix(c,clamp(g,0.,1.),1.-.8*nightTint);
}
vec3 sunColor(){return mix(vec3(1.),vec3(1.24,.94,.71),sunlight.w);}
uniform sampler2D ripples;
// Crossfade two advected fields half a cycle apart. Reset a field only
// when invisible. Drift one full tile per 32 seconds even on still lakes.
vec4 current(vec2 p,vec2 velocity){
  float phase=water.x*.5;
  vec2 q=p/5.6-vec2(water.x/32.,0.);
  vec2 offset=velocity*(2./5.6);
  vec4 a=texture(ripples,q-offset*fract(phase));
  vec4 b=texture(ripples,q+.37-offset*fract(phase+.5));
  float w=abs(fract(phase)*2.-1.);
  return mix(a,b,w*w*(3.-2.*w));
}
vec4 surface(vec3 at,vec3 flow,float rapids,float exposure){
  vec3 view=eyeY!=0.?normalize(vec3(lens.x,eyeY,lens.y)-at):vec3(orbit.w*orbit.x,orbit.z,orbit.w*orbit.y);
  float t=water.x,bank=flow.z,speed=min(length(flow.xy),1.);
  vec4 swell=current(at.xz,flow.xy);
  mat2 spin=mat2(.8,.6,-.6,.8);
  vec4 chop=texture(ripples,spin*at.xz*.43+vec2(-t,t*.5)/32.+.08*swell.rg);
  vec2 g=(swell.rg-.5+.54*(chop.rg-.5)*spin)*(.105+.23*speed+.13*rapids);
  if(water.y>0.){
    vec2 coord=at.xz*2.35,cell=floor(coord);
    float seed=fract(sin(dot(cell,vec2(12.71,31.43)))*4375.3),age=fract(t*1.3125+seed);
    vec2 off=fract(coord)-.35-.3*fract(vec2(seed*13.,seed*37.));
    float d=length(off);
    g+=off/max(d,.02)*(1.-smoothstep(.0,.07,abs(d-.34*age)))*(1.-age)*.5*water.y;
  }
  vec3 N=normalize(vec3(-g.x,1.,-g.y)),R=reflect(-view,N);
  float facing=clamp(dot(N,view),0.,1.),fresnel=.065+.86*pow(1.-facing,4.);
  float shoal=smoothstep(.08,.96,bank+.13*(swell.b-.5));
  float light=.46+.54*sunlight.z;
  vec3 body=mix(vec3(.093,.265,.25),vec3(.36,.47,.36),shoal);
  body*=light*(.95+.8*dot(N.xz,vec2(-.4,.5))+.13*swell.a);
  vec3 sky=mix(vec3(.69,.78,.85),vec3(.28,.5,.73),clamp(R.y*1.35,0.,1.))*light*sunColor();
  float shadow=smoothstep(.3,.98,bank+.28*swell.a-.35*R.y);
  sky=mix(sky,vec3(.14,.205,.15)*light,shadow*.84);
  vec3 c=mix(body,sky,fresnel);
  float shine=max(0.,dot(R,normalize(sunDirection()+vec3(0.,.25,0.))));
  c+=vec3(1.,.91,.74)*pow(shine,420.)*.48*sunlight.z*exposure*(1.-shadow)*chop.b;
  float edge=smoothstep(.89,1.,bank+.1*(swell.a-.52));
  float froth=smoothstep(.42,.775,.57*swell.b+.43*chop.a+.29*rapids)*max(rapids,.34*edge*speed);
  c=mix(c*(1.-.19*edge),vec3(.81,.875,.86)*light,froth);
  float clear=smoothstep(.06,.74,view.y)*(1.-froth)*(.14+.34*shoal+.2*(1.-speed));
  return vec4(c*(.72+.28*exposure),.97-clear);
}
// The mesh carries signed width and vertical drop. Time of flight is
// proportional to sqrt(drop), so streaks lengthen towards the base.
vec4 cascade(vec2 sheet){
  float d=sheet.y,t=water.x,f=sqrt(max(0.,d));
  vec4 broad=texture(ripples,vec2(sheet.x*.97,f*.96-t*.6875));
  vec4 silk=texture(ripples,vec2(sheet.x*2.85+(.045+.16*d)*broad.b,f*1.45-t*1.0625));
  float fibre=.42*broad.a+.38*silk.b+.2*silk.a;
  float edge=1.-smoothstep(.78,.995,abs(sheet.x)+.20*(silk.a-.5)*f);
  float veil=smoothstep(.055+.1*d,.735,fibre)*edge;
  float splash=smoothstep(.76,1.,d+.09*broad.g);
  float air=smoothstep(0.,.25,f)*(.29+.72*fibre);
  vec3 c=mix(vec3(.19,.38,.39),vec3(.94,.97,.96),min(1.,air+.22*splash));
  return vec4(c*sunColor()*(.46+.54*sunlight.z),min(1.,mix(.62*edge,veil,.88*f)+.21*splash*edge));
}
`
export const vertexSource=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in vec3 origin;
layout(location=4) in vec3 size;
layout(location=5) in vec4 turn;
layout(location=6) in float pitch; // bow towards local +Z, before roll and yaw
uniform vec4 orbit;
uniform float eyeY;
uniform vec4 lens;
uniform int pass;
uniform vec4 sunlight;
out vec3 fixturePos;
out vec2 groundPos;
out vec3 color;
out vec3 lightPos;
out vec3 norm;
out vec3 clayPos;
out vec3 body;
out vec3 bodyNorm;
vec3 transformAxis(vec3 p){
  float bow=sin(pitch),hold=cos(pitch);
  p=vec3(p.x,p.y*hold-p.z*bow,p.y*bow+p.z*hold);
  float x=p.x*turn.w-p.y*turn.z;
  return vec3(x*turn.y+p.z*turn.x,p.x*turn.z+p.y*turn.w,p.z*turn.y-x*turn.x);
}
void main(){
  vec3 p=origin+transformAxis(position*.001*size);
  norm=transformAxis(normal);
  color=paint;
  clayPos=position*.001;
  body=position*.001*size;
  bodyNorm=normal;
  fixturePos=p;
  groundPos=p.xz;
  vec3 sun=vec3((p.x-2.8-sunlight.x*p.y)/19.75,(-p.z+sunlight.y*p.y)/17.,-.071-p.y*.102); // Depth spans the river bed to the mast tops.
  lightPos=sun*.5+.5;
  if(pass==1){gl_Position=vec4(sun,1.);return;}
  vec2 rel=p.xz-lens.xy;
  float dz=dot(rel,orbit.xy);
  float vx=dot(rel,vec2(orbit.y,-orbit.x));
  float height=p.y-(eyeY!=0.?eyeY:.4);
  float vy=dot(vec2(height,-dz),orbit.wz);
  float d=-dot(vec2(height,dz),orbit.zw);
  // Positive w in front of Minh. Near 8 cm, far 240 m.
  gl_Position=eyeY!=0.?vec4(vec2(vx,vy)*lens.zw,1.000667*d-.160053,d)
                     :vec4(vec2(vx,vy)*lens.zw,d/240.,1.);
}`
export const fragmentSource=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
precision highp sampler2DArray;
in vec3 color;
in vec3 lightPos;
in vec3 norm;
uniform int pass;
uniform float clay;
uniform vec4 touchPoint;
in vec3 clayPos;
in vec3 body;
in vec3 bodyNorm;
uniform sampler2DShadow sunDepth;
uniform float texel;
in vec2 groundPos;
in vec3 fixturePos;
uniform vec4 fixtures[${maxLamps/4*5}]; // x, y, z, falloff and halo, four lamps in each
uniform int fixtureCount; // in groups of four
uniform vec4 observer; // eye position and light gain
vec3 localLight(){
  vec3 ray=fixturePos-observer.xyz;
  float denom=max(.001,dot(ray,ray));
  float pool=0.,halo=0.;
  // The side of this surface that faces the viewer. A lamp behind it, such
  // as a strip under a roof, cannot light it.
  vec3 face=cross(dFdx(fixturePos),dFdy(fixturePos));
  face*=(dot(face,ray)>0.?-1.:1.)/max(1e-9,length(face));
  for(int i=0;i<fixtureCount;i++){
    vec4 x=fixtures[i*5]-fixturePos.x,y=fixtures[i*5+1]-fixturePos.y,z=fixtures[i*5+2]-fixturePos.z;
    vec4 dd=x*x+y*y+z*z;
    vec4 fall=max(vec4(0.),1.-dd*fixtures[i*5+3]);
    vec4 open=smoothstep(-.28,-.1,x*face.x+y*face.y+z*face.z);
    pool+=dot(open*fall*fall/(1.+dd*1.1),vec4(1.));
    // Clamp to the visible part of this ray. A lamp behind the wall
    // should not bloom through it when the camera turns.
    vec4 k=clamp((x*ray.x+y*ray.y+z*ray.z)/denom,-1.,0.);
    vec4 ex=x-ray.x*k,ey=y-ray.y*k,ez=z-ray.z*k;
    vec4 core=max(vec4(0.),1.-(ex*ex+ey*ey+ez*ez)*1.6);
    core*=open*core*core*fixtures[i*5+4];
    halo=max(halo,max(max(core.x,core.y),max(core.z,core.w)));
  }
  pool=1.2*(1.-exp(-pool/1.1)); // Overlapping lamps stay amber instead of clipping to lime.
  return observer.w*(pool*vec3(.64,.34,.07)+halo*vec3(.58,.30,.066));
}
${lighting}
out vec4 outputColor;
float visibility(vec3 v, float bias){
  if(min(v.x,v.y)<0.||max(v.x,v.y)>1.)return 1.;
  float t=texel*1.25;
  v.z=min(v.z,1.)-bias;
  // Fade out before the map ends, or a long shadow stops at a ruled line.
  vec2 rim=smoothstep(0.,.14,min(v.xy,1.-v.xy));
  return mix(1.,.25*(texture(sunDepth,v+vec3(-t, .4*t,0.))+
  texture(sunDepth,v+vec3(t,-.4*t,0.))+
  texture(sunDepth,v+vec3(-.4*t,-t,0.))+
  texture(sunDepth,v+vec3(.4*t,t,0.))),rim.x*rim.y);
}
float grain(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec4 a=fract(sin(vec4(0.,57.,113.,170.)+dot(i,vec3(1.,57.,113.)))*43758.55);
  vec4 b=fract(sin(vec4(1.,58.,114.,171.)+dot(i,vec3(1.,57.,113.)))*43758.55);
  vec4 x=mix(a,b,f.x);
  return mix(mix(x.x,x.y,f.y),mix(x.z,x.w,f.y),f.z);
}
// Minh's sculpt: pressed-in grain, a wrapped key light and a warm edge where
// the light turns away, like a hand-made figure photographed up close.
vec3 sculpted(vec3 c,vec3 N,float vis){
  // Skin is the only bright warm pigment here. Keep it smooth and translucent.
  // Straw and mustard are bright too, but fall off towards blue instead.
  float skin=smoothstep(.38,.52,c.g)*smoothstep(.12,.24,c.r-c.b)*smoothstep(1.3,1.,(c.g-c.b)/max(.01,c.r-c.g));
  float fine=clamp(1.6-length(fwidth(clayPos))*330.,0.,1.)*(1.-.9*skin);
  float g=.5;
  if(fine>0.){ // The grain is far below one pixel from a distance.
    vec3 q=clayPos*210.;g=grain(q);
    vec3 tilt=vec3(grain(q+vec3(.6,0.,0.)),grain(q+vec3(0.,.6,0.)),grain(q+vec3(0.,0.,.6)))-g;
    N=normalize(N-tilt*.22*fine);
  }
  vec3 eye=normalize(observer.xyz-fixturePos);
  float sun=dot(N,sunDirection()),key=smoothstep(-.35,1.,sun)*mix(1.,vis,.75);
  key=mix(.34,key,sunlight.z);
  float turn=smoothstep(-.35,.05,sun)*(1.-smoothstep(.05,.45,sun));
  // Light the pigment in linear space, as the Blender scene does. Scaling the
  // encoded colour instead turns orange wool brown and green canvas grey.
  vec3 a=pow(c*(1.+(g-.5)*.10*fine),vec3(2.2));
  // A warm lamp follows the viewer from above one shoulder. It keeps him clear
  // of a bright sky while the nose and folds still cast shape.
  vec3 lamp=normalize(eye+vec3(-.62*eye.z,.75,.62*eye.x));
  vec3 light=vec3(.50,.48,.45)*(.88+.24*N.y)+vec3(.20,.13,.06)*(1.-N.y)
    +vec3(1.15,1.,.76)*pow(max(0.,dot(N,lamp)),1.5)*mix(.55,1.,sunlight.z)
    +vec3(1.50,1.24,.90)*key*mix(vec3(1.),sunColor(),.5);
  light*=mix(vec3(.70,.69,.72),vec3(.63,.60,.74),skin)*(1.+.28*(1.-sunlight.z));
  vec3 x=a*light;
  x+=a*mix(vec3(.12,.02,0.),vec3(.42,.06,.01),skin)*turn*sunlight.z;
  float rim=pow(1.-max(0.,dot(N,eye)),3.);
  x+=a*vec3(1.,.86,.66)*rim*(.45+.45*N.y);
  x+=vec3(.045,.040,.032)*pow(max(0.,dot(N,normalize(sunDirection()+eye))),22.)*key;
  // Filmic contrast around middle grey, then a soft shoulder. Only skin pales in full light.
  x=.18*pow(max(x,0.)/.18,vec3(1.28));
  // Wool and canvas are more vivid than skin.
  float grey=dot(x,vec3(.2126,.7152,.0722));
  x=max(vec3(0.),grey+(x-grey)*mix(1.06,1.10,skin));
  // White linen and straw keep their folds instead of clipping.
  x=x/(1.+mix(.30,.72,smoothstep(.38,.95,grey)*(1.-skin))*x);
  float top=max(x.r,max(x.g,x.b));
  x=mix(x,vec3(top),.16*skin*smoothstep(.55,1.4,top));
  return pow(min(x,1.),vec3(1./2.2));
}
void main(){
  if(pass==1){outputColor=vec4(1.);return;}
  vec3 c=color;
  if(pass==2){
    float a=(1.-visibility(lightPos,.0018))*sunlight.z;
    if(norm.x>.5)c=surface(fixturePos,vec3(-norm.y,0.,norm.z),0.,1.-a*.8).rgb;
    else{
      vec3 face=normalize(cross(dFdx(fixturePos),dFdy(fixturePos)));
      c=terrain(c,fixturePos,face);
      // Below the waterline lies dark river gravel, not turf or cliff. The
      // distant bed next to it takes no shadow, so this one loses its own.
      vec2 q=fixturePos.xz*.23;
      float deep=smoothstep(-9.16,-9.75,fixturePos.y);
      a*=1.-deep;
      if(natureOn>.5)c=mix(c,textureGrad(nature,vec3(q,2.),dFdx(q),dFdy(q)).rgb*vec3(.50,.56,.48),deep);
      c=coat(c,groundPos,1.);
    }
    c=c*(1.-a*vec3(.46,.37,.25))+vec3(0.,0.,.031)*a;
    c*=mix(vec3(1.),sunColor(),.36*(1.-a));
  }else{
    vec3 N=normalize(norm);
    c=crafted(c,body,bodyNorm);
    if(pass==0)c=coat(c,groundPos,N.y);
    float lit=max(0.,dot(N,sunDirection()));
    float vis=pass==3?1.:visibility(lightPos,.0026+.003*(1.-lit));
    vis=mix(1.,vis,sunlight.z);
    if(clay>1.5){
      // Smooth clay in the close-up. A broad fill tracks the viewer,
      // and only the short shadow around the shared contact moves.
      vec3 view=normalize(observer.xyz-fixturePos);
      vec3 lamp=normalize(view+vec3(-.43,.45,.32));
      float wrap=smoothstep(-.65,1.,dot(N,lamp));
      float edge=1.-clamp(dot(N,view),0.,1.);
      float occlusion=touchPoint.w*(1.-smoothstep(.018,.060,distance(fixturePos,touchPoint.xyz)));
      c*=vec3(.64,.60,.61)+vec3(.34,.39,.36)*wrap+.11*lit;
      c+=vec3(.08,.044,.032)*edge*edge+.028*pow(wrap,12.);
      c*=1.-occlusion*vec3(.22,.34,.37);
    }else if(clay>.5){c=sculpted(c,N,vis);}else{
    float s=mix(.26,lit*vis,sunlight.z);
    float b=.70+.085*N.y+.43*s-.05*(1.-vis);
    c=c*(b+vec3(.033*s,0.,.06-.09*s))+vec3(0.,0.,.02353)*(1.-s);
    float sheen=pow(max(0.,dot(N,normalize(vec3(-.32,.83,.54)))),15.);
    c=(c+.037*sheen*s)*mix(vec3(1.),sunColor(),s);
    }
  }
  // Darken the daylight pass before adding electric light, so bright
  // bulbs are not capped at the brightness of an unlit wall.
  if(clay<.5)c=grade(c);
  c=nightColor(c);
  if(fixtureCount>0)c+=localLight()*(1.-.6*min(c,1.));
  if(beamCount>0)c+=searchlights(fixturePos);
  outputColor=vec4(c,1.);
}`
// Food, flowers and small lights keep their plain colour.
const edible=/^(far_)?(o[0-9a-f]{6}|apple|berry|border|bush|cabbage|carrot|cherry|daisy|grain|grass|hay|hedge|pumpkin|rose|tomato|river(Plant|Fish)|sprout|tater|sweetcorn|produce|buns|eggs|plate|page|fire|cookfire|lamp|lantern|butterfly|fish|sea|dolphin|whale|ripple|fir|oak|tree)/
// Grey and sand coloured lumps are river stones.
const pebble=/^(far_)?o(878e81|a5a48a|4c5367)$/
const coats=/^(far_)?(wild|eagle|bird|dairy|duck|pullet|npcClayPet)/
const materials=new Map()
export function materialOf(name){
  if(!materials.has(name))materials.set(name,/Evening|Pair/.test(name)?0:name.startsWith('wildZombie')?2:coats.test(name)?3:
    /^(far_)?npc(?!Gear)/.test(name)?2:/^(far_)?(lostBus|pickup|air|base|hill)/.test(name)?4:(name==='fortRock'||pebble.test(name))?5:edible.test(name)?0:1)
  return materials.get(name)
}
const wildKin={fir:['outerPine',.55],oak:['outerOak',.55],tree:['outerOak',.5],cherry:['outerOak',.5],apple:['outerOak',.5],bush:['outerShrub',.5],grass:['outerGrass',1]}
function makeProgram(gl,vs,fs){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return p
}
const outerVertexSource=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in vec3 origin;
layout(location=4) in vec3 size;
layout(location=5) in vec4 turn;
layout(location=6) in vec3 beat;
uniform vec4 flex;
uniform vec3 neck;
uniform vec4 orbit;
uniform float eyeY;
uniform vec4 lens;
uniform float uTime;
uniform int uKind;
out vec3 color;
out vec3 norm;
out vec3 worldPos;
out vec3 body;
out vec3 bodyNorm;
out float vary;
vec3 transformAxis(vec3 p){
  float x=p.x*turn.w-p.y*turn.z;
  return vec3(x*turn.y+p.z*turn.x,p.x*turn.z+p.y*turn.w,p.z*turn.y-x*turn.x);
}
// Legs, necks, tails and wings of the animals. beat is phase, strength, hold.
vec3 alive(vec3 p){
  if(flex.x<1.5){
    vec2 head=p.yz-neck.xy;
    float leg=p.z>flex.z&&p.z<neck.y?clamp(1.-p.y/flex.y,0.,1.):0.;
    // Hind before fore on each side, then the other side.
    float step=beat.x+(p.x>0.?3.1416:0.)+(p.z>0.?1.5708:0.);
    p.z+=leg*beat.y*flex.y*flex.w*sin(step);
    p.y+=leg*beat.y*flex.y*.24*max(cos(step),0.);
    float bend=beat.z*max(smoothstep(0.,neck.z,head.y+.9*head.x),smoothstep(.8,1.1,head.x/neck.z));
    p.yz+=mat2(cos(bend),sin(bend),-sin(bend),cos(bend))*head-head;
  }else if(flex.x<3.5){
    float along=flex.x<2.5?p.z:p.x,tail=max((flex.y-along)/flex.z,0.);
    float sweep=flex.w*beat.y*tail*tail*sin(beat.x+along*2.6/flex.z);
    if(flex.x<2.5)p.x+=sweep;else p.y+=sweep;
  }else{
    float across=flex.z>.5?p.z:p.x,reach=abs(across)-flex.y;
    if(reach>0.){
      float lift=beat.z+beat.y*sin(beat.x-reach*.9);
      p.y+=reach*sin(lift);
      across=sign(across)*(flex.y+reach*cos(lift));
      if(flex.z>.5)p.z=across;else p.x=across;
    }
  }
  return p;
}
void main(){
  vec3 local=(flex.x>.5?alive(position):position)*size;
  if(uKind==2&&local.y>1.2){
    // Subtle natural breeze sway on treetops, bamboo crowns and lakeside reeds
    float sway=sin(uTime*1.35+origin.x*.17+origin.z*.13)*.06*(local.y-1.2);
    local.x+=sway;
    local.z+=sway*.5;
  }
  vec3 p=origin+transformAxis(local);
  worldPos=p;
  body=local;
  bodyNorm=normal;
  vary=fract(sin(dot(origin.xz,vec2(12.9898,78.233)))*43758.5453);
  norm=transformAxis(normal);
  // Mist carries its density here: full at the heart, nothing at the rim.
  color=uKind==3?vec3(1.-smoothstep(.05,.9,length(position.xz/vec2(6.1,3.)))):paint;
  vec2 rel=p.xz-lens.xy;
  float dz=dot(rel,orbit.xy);
  float vx=dot(rel,vec2(orbit.y,-orbit.x));
  float height=p.y-(eyeY!=0.?eyeY:.4);
  float vy=dot(vec2(height,-dz),orbit.wz);
  float d=-dot(vec2(height,dz),orbit.zw);
  // Positive w in front of Minh. Near 8 cm, far 240 m.
  gl_Position=eyeY!=0.?vec4(vec2(vx,vy)*lens.zw,1.000667*d-.160053,d)
                     :vec4(vec2(vx,vy)*lens.zw,d/240.,1.);
}`
const outerFragmentSource=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
in float vary;
in vec3 body;
in vec3 bodyNorm;
in vec3 color;
in vec3 norm;
in vec3 worldPos;
uniform int uKind;
uniform float uTime;
uniform vec3 uFogColor;
uniform vec2 uFogRange;
${lighting}
out vec4 outputColor;
uniform sampler2DArray yard;
uniform vec3 yardInfo; // Shadow layer, radio desk x, flood stain.
// The whole part of blue names the surface at M4 and M7. Their rock continues the cliff.
float grain(vec3 q){return texture(yard,vec3(q.xz*.21+q.y*vec2(.13,.19),4.)).g;}
vec3 rampart(vec3 c,vec3 q,vec3 n,vec3 dx,vec3 dy){
  int kind=int(c.b);c.b=fract(c.b);
  bool river=yardInfo.z>.5;
  vec3 a=abs(n);
  vec2 uv=a.y>max(a.x,a.z)?q.xz:a.x>a.z?q.zy:q.xy;
  float l=dot(c,weigh),dirt=grain(q);
  vec3 paint;
  if(kind==1||kind==10){
    float k=kind==1?1.:2.3;
    paint=cliff(kind==1?worldPos:q*k,n,dx*k,dy*k);
    if(kind==1)paint=mix(paint,texture(nature,vec3(worldPos.xz*.145,3.)).rgb*.78,smoothstep(.72,.9,n.y));
    paint*=clamp(.25+1.7*l,.12,1.35);
    float moss=smoothstep(.8,.95,n.y)*smoothstep(.42,.56,dirt);
    if(kind==1)paint=mix(paint,texture(nature,vec3(worldPos.xz*.31,0.)).rgb*.72,moss*step(1.2,q.y));
  }else if(kind==2){
    float t=texture(craft,vec3(uv*.5,1.)).g,broad=texture(craft,vec3(uv*.11+.3,1.)).g;
    float seam=a.y<.5?(1.-smoothstep(.003,.014,abs(fract(q.y/.31+.03*dirt)-.5)*.31))*smoothstep(.34,.6,t):0.;
    float run=a.y<.5?smoothstep(.5,.72,texture(craft,vec3(uv*vec2(.9,.06),1.)).g):0.;
    paint=c*vec3(1.02,1.,.95)*(.2+.78*t+.42*broad)*(1.-.15*seam)*(1.-.3*run);
  }else if(kind==3){
    // Gravel behind a weathered wire cage. Filter the wire at distance
    // without fading out the fill or the darker foot of each row.
    vec2 bend=texture(craft,vec3(uv*.57,1.)).rg-.5;
    vec2 st=uv+.09*bend;
    vec3 gravel=texture(nature,vec3(st*.58,3.)).rgb;
    float dust=texture(yard,vec3(st*.35,4.)).g;
    paint=mix(c,gravel*vec3(.93,.84,.72),.67)*(.55+.44*dust+.48*dirt);
    paint*=.66+.34*smoothstep(.0,.65,q.y+.14*bend.x);
    vec2 g=abs(fract((uv+.017*bend)/vec2(.115,.158))-.5);
    vec2 px=max(fwidth(uv)/vec2(.115,.158),vec2(.012));
    vec2 wire=(1.-smoothstep(vec2(.019),vec2(.02)+.75*px,.5-g))*(1.-smoothstep(.12,.46,px));
    paint=mix(paint,vec3(.15,.14,.12)+.09*dust,.73*max(wire.x,wire.y));
  }else if(kind==4||kind>11){
    bool lying=kind==12&&a.x<max(a.y,a.z)||kind==13&&a.x>max(a.y,a.z);
    vec3 plank=texture(yard,vec3((lying?uv:uv.yx)*.54,2.)).rgb;
    paint=mix(plank,vec3(dot(plank,weigh)),.45)*(.35+2.1*c);
  }else if(kind==5){
    float weave=texture(craft,vec3(uv*2.3,3.)).g;
    paint=c*(.3+.85*weave+.28*dirt);
  }else if(kind==6)paint=mix(texture(yard,vec3(uv*vec2(.52,-.52),0.)).rgb,vec3(.33,.32,.29),.38)*(.5+.9*c);
  else if(kind==7){
    vec3 dust=texture(yard,vec3(q.xz*.29,4.)).rgb,mud=texture(yard,vec3(q.zx*vec2(.21,.17),3.)).rgb;
    float worn=1.-smoothstep(.5,1.25,abs(q.x)+.5*(dirt-.5)),rut=0.;
    if(abs(q.y-.03)<.002){
      if(q.z>3.9){
        float edge=min(min(5.55-abs(q.x),8.25-q.z),abs(q.x)>4.6?q.z-4.1:1.);
        if(edge<1.1*dirt+.25*sin(q.x*2.1+q.z*1.3)-.1)discard;
        rut=(1.-smoothstep(.1,.24,abs(abs(q.z-6.12+.05*sin(q.x*1.7))-.72)))*smoothstep(1.1,1.7,abs(q.x));
      }else worn=max(worn,1.-smoothstep(.3,.9,abs(q.z+.42)+.3*(dirt-.5)));
    }
    vec3 earth=mix(dust,mud,.25+.3*rut);
    paint=mix(vec3(dot(earth,weigh))*vec3(1.07,1.,.89),earth,.35)*(.5+.85*l)*(.84+.18*worn-.24*rut);
  }else if(kind==8)paint=c*.8;
  else if(kind==11)paint=c*(.75+.35*dirt); // Brushed-on numbers.
  else if(kind==9){
    // Garnish strips tied into a net. The gaps are cut out.
    vec2 g=q.xz*19.+q.y*vec2(9.1,13.3);
    float leaf=sin(g.x+1.9*sin(g.y*.73))*sin(g.y*1.13+1.7*sin(g.x*.61));
    if(leaf<-.05)discard;
    paint=mix(c,vec3(.36,.32,.22),smoothstep(.45,.58,dirt))*(.7+.4*leaf+.35*dirt);
  }else{
    vec3 chipped=texture(yard,vec3(uv*.73,6.)).rgb;
    float worn=smoothstep(.16,.32,chipped.r-chipped.b);
    paint=mix(c*(.42+1.05*dot(chipped,weigh)),chipped*.6,.5*worn);
  }
  // High water left silt over the lower courses at M7.
  if(river&&kind!=7&&kind!=8){
    float line=.92+.16*(dirt-.5)+.05*sin(q.x*.9+q.z*.7)-q.y;
    vec3 silt=vec3(.43,.37,.28)*(.55+.75*dirt);
    paint=mix(paint,silt,.52*smoothstep(-.02,.05,line)*smoothstep(1.4,.0,line)+.3*smoothstep(.045,.0,abs(line-.02)));
  }
  return paint;
}
vec3 salvage(vec3 c,vec3 q,vec3 n){
  vec3 a=abs(n);
  vec2 uv=a.y>max(a.x,a.z)?q.xz:a.x>a.z?q.zy:q.xy;
  if(abs(q.y-.014)<.0001&&n.y>.99){
    vec3 dust=texture(yard,vec3(q.xz*.29,4.)).rgb;
    vec3 tracks=texture(yard,vec3(q.xz*vec2(.21,.15),3.)).rgb;
    // The gate is a footpath at the school, a pair of ruts at the workshop.
    float path=q.x-(uKind==7?-.35:1.8)*(1.-smoothstep(-1.4,2.65,q.z));
    float wear=abs(path)+.12*(dust.g-.5);
    float rut=1.-smoothstep(.07,.22,abs(wear-.66));
    float worn=uKind==7?1.-smoothstep(.35,1.12,wear):rut;
    vec3 earth=mix(dust,tracks,uKind==7?.32:.57);
    float grain=dot(earth,weigh);
    vec3 mud=mix(grain*vec3(1.09,1.,.86),earth,.27);
    return mud*(uKind==7?.71:.81)*(.96-.22*worn+.18*(tracks.g-.5));
  }
  float l=dot(c,weigh);
  if(length(c-vec3(.631,.522,.447))<.048||length(c-vec3(.58,.48,.41))<.025)
    return mix(texture(yard,vec3(uv*vec2(.42,-.42),1.)).rgb,texture(yard,vec3(uv*vec2(.23,-.23),5.)).rgb,.62);
  if(c.r>c.g*1.62&&c.g>c.b*1.18||uKind==8&&l>.31&&abs(c.r-c.g)<.045&&abs(q.x)>6.3)
    return texture(yard,vec3(uv*vec2(.52,-.52),0.)).rgb*(.47+1.12*c);
  if(c.r>c.g*1.17&&c.g>c.b*1.11)
    return texture(yard,vec3(uv.yx*.54,2.)).rgb*(.39+1.23*c);
  if(c.g>c.r*1.1&&c.r>c.b||abs(c.r-.494)<.012&&abs(c.b-.345)<.012){
    float thread=texture(craft,vec3(uv*1.8,3.)).g;
    float stain=texture(yard,vec3(q.xz*.36,4.)).g;
    return c*(.23+.93*thread+.55*stain);
  }
  vec3 chipped=texture(yard,vec3(uv*.73,6.)).rgb;
  float rust=smoothstep(.12,.28,chipped.r-chipped.b);
  vec3 metal=mix(c,l*vec3(1.,.97,.92),.52);
  return mix(metal*(.36+1.25*dot(chipped,weigh)),chipped*.73,.62*rust);
}
void main(){
  vec3 N=uKind==1?vec3(0.,1.,0.):normalize(norm);
  vec3 paint=color,slope=dFdx(worldPos),rise=dFdy(worldPos);
  bool leaf=color.r>1.5,wild=uKind!=1&&uKind!=3;
  if(leaf){
    // Cut out of a photograph: red and green carry its place on the sheet,
    // blue the species and how deep the spray sits in the crown.
    vec2 at=vec2(color.r-2.,color.g),u=dFdx(at),v=dFdy(at);
    if(natureOn<.5)discard;
    float mask=textureGrad(nature,vec3(at,6.),u,v).g;
    // Distant mips average the gaps away. Widen the cut so a far wood stays full.
    float mip=max(0.,.5*log2(max(dot(u,u),dot(v,v))*1048576.));
    if(mask*(1.+.22*mip)<.48)discard;
    int kind=int(color.b);
    vec3 dye=kind==0?vec3(.80,.95,.78):kind==1?mix(vec3(.84,1.16,.92),vec3(1.16,1.20,.92),vary):
      kind==2?vec3(.88,.98,.62):kind==3?mix(vec3(.72,.80,.56),vec3(1.02,.94,.62),vary):vec3(1.);
    paint=textureGrad(nature,vec3(at,5.),u,v).rgb;
    if(kind==4)paint=mix(vec3(.93,.66,.73),vec3(1.,.86,.89),vary)*(.35+1.5*dot(paint,weigh));
    else if(kind==5)paint=mix(paint*vec3(.8,.95,.9),vec3(.84,.89,.94),smoothstep(.1,.8,N.y));
    else paint*=dye;
    paint*=(.50+.80*fract(color.b))*(.88+.24*vary);
  }else if(uKind==4)paint=terrain(color,worldPos,N);
  else if(uKind==0)paint=crafted(color,body,bodyNorm);
  else if(uKind>=7){
    paint=uKind>=11?texture(yard,color).rgb:uKind>=9?rampart(color,body,N,slope,rise):salvage(color,body,N);
    vec3 shade=texture(yard,vec3(body.xz/16.+.5,yardInfo.x)).rgb;
    paint*=mix(.32+.68*shade.r,1.,smoothstep(.02,.35,body.y));
    paint*=mix(.57+.43*shade.g,1.,smoothstep(.05,1.35,body.y));
  }
  else if(uKind==5&&natureOn>.5)paint=cliff(worldPos,N,slope,rise)*clamp(.3+1.6*dot(color,weigh),.5,1.2)*mix(vec3(1.),vec3(.62,.78,.42),.75*smoothstep(.03,.12,color.g-max(color.r,color.b)));
  float lit=max(0.,dot(N,sunDirection()));
  float s=mix(.26,lit,sunlight.z);
  float b=.72+.09*N.y+.40*s;
  vec3 c=paint*(b+vec3(.032*s,0.,.055-.085*s))+vec3(0.,0.,.022)*(1.-s);
  // Open country: cool light from the sky, strong warm light from the sun.
  if(wild)c=paint*(vec3(.56,.60,.68)*(.80+.20*N.y)+vec3(.98,.90,.74)*(leaf?.38+.62*s:s)*.95);
  c*=mix(vec3(1.),sunColor(),s);
  float alpha=1.;
  if(uKind==1){
    // On water the spare normal slot holds either velocity and bank
    // proximity or sheet coordinates. Keep the CPU normals untouched.
    float foam=clamp((color.r-.093-.267*bodyNorm.z)/.64,0.,1.);
    // Sheets carry -1. Edge samples of still water may dip just below zero.
    vec4 wet=bodyNorm.z<-.5?cascade(bodyNorm.xy):surface(worldPos,bodyNorm,foam,1.);
    c=wet.rgb;alpha=wet.a;
  }else if(uKind==3){
    // Soft valley and mountain clouds
    c=mix(vec3(.93,.96,1.),uFogColor,.35);
    // Thin towards the outline, so a puff has no visible shell.
    vec3 view=eyeY!=0.?normalize(vec3(lens.x,eyeY,lens.y)-worldPos):vec3(orbit.w*orbit.x,orbit.z,orbit.w*orbit.y);
    float face=abs(dot(N,view));
    alpha=.34*color.r*face*face;
  }else{
    float sheen=pow(max(0.,dot(N,normalize(vec3(-.32,.83,.54)))),16.);
    if(!wild)c+=.028*sheen*s;
    if(uKind!=1&&uKind!=3)c=coat(c,worldPos.xz,N.y);
  }
  // Gentle atmospheric perspective beyond the inner farm valley
  float dist=length(worldPos.xz-lens.xy);
  float fogT=clamp((dist-uFogRange.x)/(uFogRange.y-uFogRange.x),0.,1.);
  fogT=fogT*fogT*(3.-2.*fogT);
  if(uKind==3)fogT*=.45;
  c=grade(c);
  // Each ridge settles into one flatter, bluer tone than the ridge before it.
  if(uKind!=1&&uKind!=3)c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,(wild?1.:.84)-.3*fogT);
  c=mix(c,uFogColor,fogT*.74);
  c=nightColor(c);
  if(uKind>=7&&(uKind-7)%4>1){
    // Their own lanterns: one indoors, two at the gate.
    vec3 desk=vec3(yardInfo.y,1.2,-1.75)-body,gate=vec3(1.31-abs(body.x),3.15-body.y,4.35-body.z);
    float glow=2.4*max(0.,dot(N,normalize(desk)))/(1.+1.1*dot(desk,desk))+1.5*(.25+.75*max(0.,dot(N,normalize(gate))))/(1.+.7*dot(gate,gate));
    c+=nightTint*paint*vec3(1.9,1.28,.66)*glow;
    if(uKind<11&&int(color.b)==8)c=mix(c,vec3(1.,.82,.5),nightTint);
  }else if(uKind>=7){
    vec3 fire=(uKind&1)==1?vec3(-2.65,.64,-2.61):vec3(-3.87,1.29,-.28);
    vec3 ray=fire-body;
    vec3 bench=(uKind&1)==1?vec3(1.25,1.491,-2.43):vec3(-.73,1.491,-2.42);
    vec3 fromLamp=bench-body,gate=vec3(1.119-abs(body.x),1.285-body.y,2.69-body.z);
    float glow=1./(1.+dot(fromLamp,fromLamp))+.7/(1.+dot(gate,gate));
    c+=nightTint*paint*vec3(1.7,1.19,.62)*glow;
    if(uKind<=8&&color.r>.8&&color.g>.65&&color.b<.61)
      c=mix(c,vec3(1.,.79,.43),nightTint);
    float flame=.94+.06*sin(uTime*12.);
    c+=nightTint*paint*vec3(2.7,1.32,.46)*flame*(.31+.69*max(0.,dot(N,normalize(ray))))/(1.+.48*dot(ray,ray));
  }
  if(beamCount>0&&uKind!=3)c+=searchlights(worldPos);
  outputColor=vec4(c,alpha);
}`
// Render the projected effects after opaque meshes. Keep the same
// near/far plane transform as vertexSource. No depth readback or copy.
const effectVertex=`#version 300 es
precision highp float;
layout(location=0) in vec4 centre;
layout(location=1) in vec4 extent;
layout(location=2) in vec4 tint;
uniform vec2 resolution;
uniform bool flatView;
out vec2 uv;
out vec4 paint;
flat out int kind;
void main(){
  uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  vec2 p=uv*extent.xy;
  float c=cos(extent.z),s=sin(extent.z);
  vec2 pixel=centre.xy+mat2(c,s,-s,c)*p;
  float inv=1./centre.z+extent.w*uv.x;
  gl_Position=vec4((pixel/resolution*2.-1.)*vec2(1.,-1.),flatView?(1./inv-120.)/240.:1.000667-.160053*inv,1.);
  paint=tint;
  kind=int(centre.w);
}`
const effectPixel=`#version 300 es
precision highp float;
in vec2 uv;
in vec4 paint;
flat in int kind;
out vec4 outColor;
void main(){
  float r=length(uv);
  vec4 c=paint;
  if(kind==1)c.a*=max(0.,1.-r);
  else if(kind==2){
    vec2 p=vec2(abs(uv.x),uv.y);
    if(p.y<-.12)r=length(p-vec2(.44,-.36))/.54;
    else r=p.x+.85*p.y+.17;
  }else if(kind==3){
    vec2 p=sqrt(abs(uv));
    r=p.x+p.y;
  }else if(kind==4){
    r=uv.y>.08?length(uv-vec2(0.,.32))/.67:(abs(uv.x)-uv.y*.6+.032)/.63;
    if(r>.89)c.rgb=vec3(.145,.384,.556);
    r/=1.12;
  }else if(kind==5)r=0.;
  if(r>1.)discard;
  outColor=c;
}`
function effectPass(gl,main){
 const program=makeProgram(gl,effectVertex,effectPixel)
 const resolution=gl.getUniformLocation(program,'resolution'),flatLoc=gl.getUniformLocation(program,'flatView')
 const vao=gl.createVertexArray(),buffer=gl.createBuffer()
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16)
   gl.vertexAttribDivisor(i,1)
 }
 gl.bindVertexArray(null)
 return (data,w,h,flat)=>{
   gl.useProgram(program)
   gl.uniform1i(flatLoc,+flat)
   gl.bindVertexArray(vao)
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW)
   gl.uniform2f(resolution,w,h)
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
   gl.disable(gl.CULL_FACE);gl.depthMask(false)
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,data.length/12)
   gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND)
   gl.bindVertexArray(null);gl.useProgram(main)
 }
}
// Bounding sphere of a packed mesh, measured around its own middle. Parts of the
// fortress share the world origin, so the origin says nothing about where they are.
export function ball(v,stride,unit=1){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<v.length;i+=stride)for(let k=0;k<3;k++){
    if(v[i+k]<lo[k])lo[k]=v[i+k]
    if(v[i+k]>hi[k])hi[k]=v[i+k]
  }
  const c=lo.map((a,k)=>(a+hi[k])/2)
  let r=0
  for(let i=0;i<v.length;i+=stride)r=Math.max(r,(v[i]-c[0])**2+(v[i+1]-c[1])**2+(v[i+2]-c[2])**2)
  return [...c.map(a=>a*unit),Math.sqrt(r)*unit]
}
// The same placement as transformAxis in the shaders, for that one sphere.
export function inView(cam,[bx,by,bz,br],x,y,z,a=0,sx=1,sy=1,sz=1,q=0,pitch=0){
  bx*=sx;by*=sy;bz*=sz
  if(pitch){const s=Math.sin(pitch),c=Math.cos(pitch);[by,bz]=[by*c-bz*s,by*s+bz*c]}
  if(q){const s=Math.sin(q),c=Math.cos(q);[bx,by]=[bx*c-by*s,bx*s+by*c]}
  const s=Math.sin(a),c=Math.cos(a),r=br*Math.max(Math.abs(sx),Math.abs(sy),Math.abs(sz))
  x+=bx*c+bz*s;y+=by;z+=bz*c-bx*s
  if(cam.eye)return cam.sees(x,y,z,r)
  const dx=x-cam.x,dz=z-cam.z
  return Math.abs(cam.cy*dx-cam.sy*dz)<=cam.hw+r&&Math.abs((dx*cam.sy+dz*cam.cy)*cam.sp+(.4-y)*cam.cp)<=cam.hh+r
}
export function gpuRenderer(canvas,geo,memory){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,depth:true,stencil:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
  if(!gl)return null
  const p=makeProgram(gl,vertexSource,fragmentSource)
  gl.useProgram(p)
  const loc=name=>gl.getUniformLocation(p,name)
  const beamUniforms=get=>({count:get('beamCount'),eye:get('beamEye'),data:get('beams[0]')})
  const beamLoc=beamUniforms(loc)
  function setBeams(loc,beams){
    gl.uniform1i(loc.count,beams.length/6)
    if(!beams.length)return
    const c=lastCam,far=c.eye?0:200 // overhead rays are parallel
    gl.uniform3f(loc.eye,c.x+far*c.cp*c.sy,c.eye??.4+far*c.sp,c.z+far*c.cp*c.cy)
    // An empty slot points away from the valley.
    const rows=new Float32Array(24).fill(1e4)
    for(let i=0;i<beams.length;i++)rows[i%6*4+(i/6|0)]=beams[i]
    gl.uniform4fv(loc.data,rows)
  }
  const nightLoc=loc('nightTint'),emitters=loc('fixtures[0]'),countLoc=loc('fixtureCount'),eyeLight=loc('observer')
  const pass=loc('pass'),orbit=loc('orbit'),lens=loc('lens'),eyeLoc=loc('eyeY'),clayLoc=loc('clay')
  const touchLoc=loc('touchPoint')
  const groups=new Map(),meshes=new Map()
  let staticList=[],liveList=[],shadows=[],dirty=true,res=0
  function drawGroup(name,n){
    const [ptr,size,count,block]=geo[name]
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    function attach(target,data,usage=gl.STATIC_DRAW){
      const buf=gl.createBuffer();gl.bindBuffer(target,buf);gl.bufferData(target,data,usage);return buf
    }
    function field(id,len,type,normalized,stride,offset){
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,len,type,normalized,stride,offset)
      if(id>=3)gl.vertexAttribDivisor(id,1)
    }
    // Share vertex and index buffers between sun, scenery and animation.
    // Only the transforms and VAO need to be specific to a render pass.
    let mesh=meshes.get(name)
    if(!mesh){
      const vertices=attach(gl.ARRAY_BUFFER,new Uint8Array(block?.buffer??memory.buffer,ptr,size*12))
      const indices=attach(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(block?.buffer??memory.buffer,ptr+size*12,count*3))
      meshes.set(name,mesh={vertices,indices,ball:ball(new Int16Array(block?.buffer??memory.buffer,ptr,size*6),6,.001)})
    }else{
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vertices)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices)
    }
    field(0,3,gl.SHORT,false,12,0);field(1,3,gl.BYTE,true,12,6);field(2,3,gl.UNSIGNED_BYTE,true,12,9)
    let data=new Float32Array(11*Math.max(n,8)),buffer=attach(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
    field(3,3,gl.FLOAT,false,44,0);field(4,3,gl.FLOAT,false,44,12);field(5,4,gl.FLOAT,false,44,24);field(6,1,gl.FLOAT,false,44,40)
    gl.bindVertexArray(null)
    return {vao,buffer,count:count*3,data,n:0,ball:mesh.ball,source:name.replace(/^far_/,'')}
  }
  function assign(list,flag){
    const result=new Map()
    for(const item of list){
      let name=item[0]
      let group=result.get(name)
      if(!group){
        const id=flag+name
        // Reuse the instance list and its resized buffers. A forest or
        // horde batch can exceed the initial 64 instances on every frame.
        if(!groups.has(id))groups.set(id,{...drawGroup(name,64),items:[],flag,name})
        group=groups.get(id)
        group.items.length=0
        result.set(name,group)
      }
      group.items.push(item)
    }
    return [...result.values()]
  }
  function upload(batch,cam=null,shadow=false){
    const {items,buffer}=batch,name=batch.source
    // An articulated surface has one instance. Replace only its vertex
    // stream, leaving the element buffer and all static assets untouched.
    const morph=items[0]?.deformed
    // A shared head may next be drawn in its ordinary resting pose.
    const mesh=meshes.get(batch.name)
    if(morph||mesh.deformed){
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vertices)
      gl.bufferSubData(gl.ARRAY_BUFFER,0,morph||geo[name][3],0,geo[name][1]*12)
      mesh.deformed=!!morph
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    if(items.length*11>batch.data.length){
      batch.data=new Float32Array(items.length*11)
      gl.bufferData(gl.ARRAY_BUFFER,batch.data.byteLength,gl.DYNAMIC_DRAW)
    }
    let d=batch.data,i=0
    for(const o of items){
      let x=o[1],y=o[2],z=o[3],a=o[4],s=o[5],q=o[8]
      if(shadow&&(!o[9]||Math.abs(x)>20||Math.abs(z)>20))continue
      if(cam&&!morph&&!inView(cam,batch.ball,x,y,z,a,s,o[6],o[7],q,o.pitch))continue
      d[i++]=x;d[i++]=y;d[i++]=z;d[i++]=s;d[i++]=o[6];d[i++]=o[7];d[i++]=Math.sin(a);d[i++]=Math.cos(a);d[i++]=Math.sin(q);d[i++]=Math.cos(q);d[i++]=o.pitch||0
    }
    batch.n=i/11
    if(i)gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,i)
  }
  let worn=0
  function draw(batch,close=false){
    if(!batch.n)return
    const dense=batch.source?.startsWith('npcMinh')||batch.source?.startsWith('npcClay')
    const pair=close&&(batch.source.startsWith('npcPair')||batch.source==='npcHeadEvening'||batch.source==='npcEveningEyes')
    if(dense||pair)gl.uniform1f(clayLoc,pair?2:1)
    if(batch.source){const k=pair?0:materialOf(batch.source);if(k!==worn)gl.uniform1i(materialLoc,worn=k)}
    gl.bindVertexArray(batch.vao)
    gl.drawElementsInstanced(gl.TRIANGLES,batch.count,gl.UNSIGNED_SHORT,0,batch.n)
    if(dense||pair)gl.uniform1f(clayLoc,0)
  }
  // Ground and foliage photographs on unit 1, building materials on unit 2.
  // Flat colour until they arrive.
  let natural=0
  const natureLoc=gl.getUniformLocation(p,'natureOn'),materialLoc=gl.getUniformLocation(p,'material')
  for(const [i,name] of [[1,'nature'],[2,'craft'],[3,'yard']]){
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture())
    gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,1,1,7,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
    gl.uniform1i(gl.getUniformLocation(p,name),i)
  }
  gl.activeTexture(gl.TEXTURE4)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,waterTile(128))
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.uniform1i(loc('ripples'),4)
  gl.activeTexture(gl.TEXTURE0)
  function setNature(...images){
    for(const [i,image] of images.entries()){
      const size=image.width
      gl.activeTexture(gl.TEXTURE1+i)
      gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,size,size,image.height/size,0,gl.RGBA,gl.UNSIGNED_BYTE,image)
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
      gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      const sharp=gl.getExtension('EXT_texture_filter_anisotropic')
      if(sharp)gl.texParameterf(gl.TEXTURE_2D_ARRAY,sharp.TEXTURE_MAX_ANISOTROPY_EXT,4)
    }
    gl.activeTexture(gl.TEXTURE0)
    natural=images.length;gl.uniform1f(natureLoc,natural)
  }
  const shadow=gl.createFramebuffer()
  const dummy=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,dummy)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1,1,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
  let depth=null
  function quality(mode){
    const dim=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),[1536,2048,3072][mode])
    if(res===dim)return
    res=dim
    if(depth)gl.deleteTexture(depth)
    depth=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,depth)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    for(const [k,v] of [[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v)
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadow)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow texture unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.uniform1f(loc('texel'),1/res);gl.uniform1i(loc('sunDepth'),0);dirty=true
  }
  quality(1)
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
  gl.clearColor(.53,.78,.32,1.)
  const ground=assign(Object.keys(geo).filter(x=>x.startsWith('ground')).map(name=>[name,0,0,0,0,1,1,1,0]),2)
  ground.unshift(...assign([['valley',0,0,0,0,4,1,4,0]],2))
  ground.forEach(g=>upload(g))
  const sunLoc=loc('sunlight'),waterLoc=loc('water'),iceLoc=loc('iceCover')
  const roomLight=[-.56,.29,1,0]
  let daylight=roomLight,previousSun=null
  // --- Outer vast natural world & wildlife pipeline (WebGL 2 only) ---
  let outerProg=null,outerU=null,outerChunks=[],outerWater=null,seaTiles=[]
  let outerPropGroups=new Map(),outerWildlifeGroups=new Map()
  let outerActive=false,lastCam=null
  let atmo={ice:0,night:0,sky:0,dusk:0,fog:[.70,.84,.96],range:[38,158]}
  function computeFog(){
    const {night,sky,dusk}=atmo
    let fog=[.68,.81,.91],start=30,end=150
    if(sky===storm){fog=[.33,.42,.54];start=16;end=84}
    else if(sky===snow){fog=[.78,.87,.94];start=13;end=79}
    else if(sky===frost){fog=[.69,.81,.92];start=25;end=122}
    else if(sky===3){fog=[.79,.85,.89];start=28;end=108}
    else if(sky===2){fog=[.45,.56,.67];start=32;end=128}
    else if(sky===1){fog=[.62,.74,.85];start=36;end=148}
    if(dusk>.05){
      const k=Math.min(1,dusk*.9)
      fog=fog.map((v,i)=>v+([.95,.67,.48][i]-v)*k)
    }
    if(night>.03){
      const k=Math.min(1,night*1.05)
      fog=fog.map((v,i)=>v+([.10,.14,.27][i]-v)*k)
    }
    atmo.fog=fog;atmo.range=[start,end]
  }
  computeFog()
  function setAtmosphere(night,sky,dusk,light){
    daylight=light
    atmo.ice=sky===snow?.83:sky===frost?.41:0
    atmo.night=night;atmo.sky=sky;atmo.dusk=dusk;computeFog()
  }
  function makeOuterGroup(mesh,initialCap=16){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    const attach=(target,data,usage=gl.STATIC_DRAW)=>{
      const buf=gl.createBuffer();gl.bindBuffer(target,buf);gl.bufferData(target,data,usage);return buf
    }
    const field=(id,len,stride,offset)=>{
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,len,gl.FLOAT,false,stride,offset)
      if(id>=3)gl.vertexAttribDivisor(id,1)
    }
    attach(gl.ARRAY_BUFFER,mesh.positions);field(0,3,12,0)
    attach(gl.ARRAY_BUFFER,mesh.flow??mesh.normals);field(1,3,12,0)
    attach(gl.ARRAY_BUFFER,mesh.colors);field(2,3,12,0)
    attach(gl.ELEMENT_ARRAY_BUFFER,mesh.indices)
    const data=new Float32Array(13*Math.max(initialCap,4))
    const buffer=attach(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
    field(3,3,52,0);field(4,3,52,12);field(5,4,52,24);field(6,3,52,40)
    gl.bindVertexArray(null)
    return {name:mesh.name,flex:mesh.flex,vao,buffer,count:mesh.indices.length,data,n:0,ball:ball(mesh.positions,3),items:[]}
  }
  function uploadOuter(group,list,cam){
    gl.bindBuffer(gl.ARRAY_BUFFER,group.buffer)
    if(list.length*13>group.data.length){
      group.data=new Float32Array(list.length*13)
      gl.bufferData(gl.ARRAY_BUFFER,group.data.byteLength,gl.DYNAMIC_DRAW)
    }
    const d=group.data
    let i=0
    for(const o of list){
      const x=o[1],y=o[2],z=o[3],a=o[4],sx=o[5],sy=o[6],sz=o[7],q=o[8]
      if(cam&&!inView(cam,group.ball,x,y,z,a,sx,sy,sz,q))continue
      d[i++]=x;d[i++]=y;d[i++]=z;d[i++]=sx;d[i++]=sy;d[i++]=sz;d[i++]=Math.sin(a);d[i++]=Math.cos(a);d[i++]=Math.sin(q);d[i++]=Math.cos(q);d[i++]=(o[9]||0)%(2*Math.PI);d[i++]=o[10]||0;d[i++]=o[11]||0
    }
    group.n=i/13
    if(i)gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,i)
  }
  function setCamps(pairs,image){
    const w=image.width,d=image.height/w
    if(w!==512||!Number.isInteger(d)||d<23)throw Error('Ảnh trại không hợp lệ')
    const groups=[]
    gl.activeTexture(gl.TEXTURE3)
    gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,w,w,d+pairs.length,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,w,w,d,gl.RGBA,gl.UNSIGNED_BYTE,image)
    for(const [i,pair] of pairs.entries()){
      const {items}=outerPropGroups.get(pair[0].name)
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,d+i,w,w,1,gl.RGBA,gl.UNSIGNED_BYTE,campShade(pair,w))
      for(const [j,mesh] of pair.entries()){
        const g=makeOuterGroup(mesh,1)
        g.items=items
        // Share one station shader. Each pair samples its own shadows, including the tools.
        const {station,deskX}=pair[0]
        g.kind=7+(station?2:i)+j*4
        g.yardInfo=[d+i,deskX??0,station===7?1:0]
        uploadOuter(g,items,lastCam);groups.push(g)
      }
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.activeTexture(gl.TEXTURE0)
    for(const g of groups)outerPropGroups.set(g.name,g)
  }
  function setOuter(landscape,wildlife){
    if(!landscape)return
    if(!outerProg){
      outerProg=makeProgram(gl,outerVertexSource,outerFragmentSource)
      gl.useProgram(outerProg)
      const ul=n=>gl.getUniformLocation(outerProg,n)
      outerU={yardInfo:ul('yardInfo'),beams:beamUniforms(ul),nature:ul('natureOn'),material:ul('material'),flex:ul('flex'),neck:ul('neck'),night:ul('nightTint'),eye:ul('eyeY'),orbit:ul('orbit'),lens:ul('lens'),time:ul('uTime'),kind:ul('uKind'),fog:ul('uFogColor'),range:ul('uFogRange'),sun:ul('sunlight'),water:ul('water'),ice:ul('iceCover')}
      gl.uniform1i(ul('ripples'),4)
      gl.uniform1i(ul('nature'),1);gl.uniform1i(ul('craft'),2);gl.uniform1i(ul('yard'),3)
    }
    function stationary(ch){
      const g=makeOuterGroup(ch,1)
      uploadOuter(g,[['',0,0,0,0,1,1,1,0]],null)
      return g
    }
    outerChunks=landscape.terrainChunks.map(stationary)
    outerWater=stationary(landscape.waterMesh)
    seaTiles=landscape.seaTiles.map(stationary)
    outerPropGroups=new Map()
    const grouped=new Map()
    const plants=Object.fromEntries(foliage().map(m=>[m.name,m]))
    for(const item of landscape.items.concat(meadow())){
      if(!grouped.has(item[0]))grouped.set(item[0],[])
      grouped.get(item[0]).push(item)
    }
    for(const [name,mesh] of Object.entries({...landscape.props,...plants})){
      const list=grouped.get(name)||[]
      const g=makeOuterGroup(mesh,Math.max(list.length,name==='outerCloud'?24:8))
      g.items=list
      if(list.length)uploadOuter(g,list,null)
      outerPropGroups.set(name,g)
    }
    outerWildlifeGroups=new Map()
    if(wildlife){
      for(const [name,mesh] of Object.entries(wildlife.meshes)){
        outerWildlifeGroups.set(name,makeOuterGroup(mesh,24))
      }
    }
    outerActive=true
    gl.useProgram(p)
  }
  function setScene(all,feet,original,refreshShadow){
    if(outerActive){
      // The near banks grow the same plants as the hills. The yard keeps its own.
      for(const g of outerPropGroups.values())g.near=[]
      all=all.filter(o=>{
        const [name,scale]=o[2]< -1&&wildKin[o[0].replace('far_','')]||[],g=name&&outerPropGroups.get(name)
        if(!g)return true
        g.near.push([name,o[1],o[2],o[3],o[4],o[5]*scale,o[6]*scale,o[7]*scale,0])
      })
    }
    staticList=assign(all,0)
    if(refreshShadow){
      shadows=assign(original.concat(feet),1)
      dirty=true
    }
  }
  // Indoor cameras still use the room-specific overlay.
  const darkness=cam=>!cam.indoor&&atmo.night>.03?atmo.night*.468:0
  function camera(cam,fixtures){
    gl.uniform1f(nightLoc,darkness(cam))
    const n=cam.eye&&fixtures?fixtures.length/4:0
    gl.uniform1i(countLoc,Math.ceil(n/4))
    if(n){
      const rows=new Float32Array(maxLamps*5).fill(1e4)
      for(let i=0;i<n;i++){
        const at=(i>>2)*20+i%4
        for(let k=0;k<4;k++)rows[at+k*4]=fixtures[i*4+k]
        // No bloom from a lamp right at the eye.
        const far=Math.min(1,Math.max(0,(Math.hypot(fixtures[i*4]-cam.x,fixtures[i*4+1]-cam.eye,fixtures[i*4+2]-cam.z)-.12)/.38))
        rows[at+16]=far*far*(3-2*far)
      }
      gl.uniform4fv(emitters,rows)
      gl.uniform4f(eyeLight,cam.x,cam.eye,cam.z,.38+.62*atmo.night)
    }
    lastCam=cam
    const light=cam.indoor?roomLight:daylight
    if(!previousSun||light[0]!==previousSun[0]||light[1]!==previousSun[1])dirty=true
    previousSun=light
    gl.uniform4f(sunLoc,...light)
    if(dirty){
      gl.bindTexture(gl.TEXTURE_2D,dummy)
      gl.bindFramebuffer(gl.FRAMEBUFFER,shadow)
      gl.viewport(0,0,res,res);gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.uniform1i(pass,1)
      for(const b of shadows){upload(b,null,true);draw(b)}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      gl.bindTexture(gl.TEXTURE_2D,depth)
      dirty=false
    }
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.uniform1f(eyeLoc,cam.eye||0)
    gl.uniform4f(orbit,cam.sy,cam.cy,cam.sp,cam.cp)
    gl.uniform4f(lens,cam.x,cam.z,1/cam.hw,1/cam.hh)
    gl.clearColor(0,0,0,0)
    liveList=cam.indoor?[]:ground.filter(g=>{
      if(g.name==='valley')return !outerActive
      return inView(cam,g.ball,0,0,0)
    })
    for(const b of staticList)upload(b,cam.indoor?null:cam)
    if(outerActive&&!cam.indoor){
      for(const [name,g] of outerPropGroups){
        if(name==='outerCloud'||!g.items.length&&!g.near?.length)continue
        uploadOuter(g,g.near?.length?g.items.concat(g.near):g.items,cam)
      }
    }
  }
  const rigidProps=new Set(['outerIslet','outerArch','outerBoulder','outerPeakCrag','outerRiverRock','outerWaterfallLedge','outerLily'])
  const stones=new Set(['outerIslet','outerArch','outerBoulder','outerPeakCrag','outerRiverRock','outerWaterfallLedge'])
  const rigid=name=>name.startsWith('camp_')||rigidProps.has(name)
  // Solid ground first, then its water and clouds over everything.
  function renderOuter(t,herds,sky,beams){
    if(!outerActive||!lastCam||lastCam.indoor||!outerProg)return
    const cam=lastCam
    gl.useProgram(outerProg)
    setBeams(outerU.beams,beams)
    gl.uniform1f(outerU.night,darkness(cam))
    gl.uniform1f(outerU.nature,natural)
    gl.uniform1f(outerU.eye,cam.eye||0)
    gl.uniform4f(outerU.orbit,cam.sy,cam.cy,cam.sp,cam.cp)
    gl.uniform4f(outerU.lens,cam.x,cam.z,1/cam.hw,1/cam.hh)
    gl.uniform1f(outerU.time,t)
    gl.uniform3f(outerU.fog,atmo.fog[0],atmo.fog[1],atmo.fog[2])
    gl.uniform2f(outerU.range,atmo.range[0],atmo.range[1])
    gl.uniform4f(outerU.sun,...daylight)
    gl.uniform2f(outerU.water,t%256,rainLevel(atmo.sky))
    gl.uniform1f(outerU.ice,atmo.ice)
    // 1) Outer chunked terrain (culled per chunk for high FPS)
    gl.uniform1i(outerU.kind,4)
    for(const ch of outerChunks)if(inView(cam,ch.ball,0,0,0))draw(ch)
    gl.uniform1i(outerU.kind,0)
    gl.uniform1i(outerU.material,1)
    // 2) Rigid landmarks & rocks (no breeze sway)
    for(const [name,g] of outerPropGroups){
      if(name==='outerCloud'||!rigid(name))continue
      if(g.yardInfo&&g.n)gl.uniform3f(outerU.yardInfo,...g.yardInfo)
      gl.uniform1i(outerU.kind,g.kind??(name.startsWith('camp_route')?4:stones.has(name)?5:0))
      draw(g)
    }
    // 3) Swaying outer forests, willows, bamboo, shrubs & ferns
    gl.uniform1i(outerU.kind,2)
    for(const [name,g] of outerPropGroups){
      if(name==='outerCloud'||rigid(name))continue
      draw(g)
    }
    // 3) Living wildlife (deer herds, goats, boars, foxes, eagles, birds, fish)
    gl.uniform1i(outerU.kind,0)
    for(const g of herds){
      const [mode=0,a=0,b=0,c=0,...neck]=g.flex??[]
      gl.uniform4f(outerU.flex,mode,a,b,c)
      gl.uniform3f(outerU.neck,neck[0]??0,neck[1]??0,neck[2]??0)
      gl.uniform1i(outerU.material,materialOf(g.name));draw(g)
    }
    gl.uniform4f(outerU.flex,0,0,0,0)
    // 4) Animated outer rivers, highland lakes & cascading waterfalls
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform1i(outerU.kind,1)
    draw(outerWater)
    for(const tile of seaTiles)if(inView(cam,tile.ball,0,0,0))draw(tile)
    // 5) Drifting translucent valley & mountain clouds
    if(sky){
      gl.depthMask(false)
      gl.uniform1i(outerU.kind,3)
      // Clouds veil the valley only. The stencil keeps them off Minh's base.
      gl.stencilFunc(gl.EQUAL,0,1)
      draw(sky)
      gl.depthMask(true)
    }
    gl.disable(gl.BLEND)
    gl.useProgram(p)
  }
  // Fill every moving buffer before the first draw. A tile-based GPU would
  // otherwise store and reload the whole frame at each transfer between draws.
  function wildlife(actors){
    const byName=new Map()
    for(const a of actors??[]){
      if(!byName.has(a[0]))byName.set(a[0],[])
      byName.get(a[0]).push(a)
    }
    const found=[]
    for(const [name,list] of byName){
      const g=outerWildlifeGroups.get(name)
      if(g){uploadOuter(g,list,lastCam);found.push(g)}
    }
    return found
  }
  function render(actors,t,wildActors,clouds,beams=[],touch=null){
    const live=assign(actors,3),open=outerActive&&lastCam&&!lastCam.indoor
    for(const b of live)upload(b,lastCam?.indoor?null:lastCam)
    const herds=open?wildlife(wildActors):[]
    const sky=open&&clouds?.length&&(lastCam.eye||Math.max(lastCam.hw,lastCam.hh)>20)?outerPropGroups.get('outerCloud'):null
    if(sky)uploadOuter(sky,clouds,lastCam)
    if(outerActive&&lastCam&&!lastCam.indoor&&!lastCam.eye){
      const k=darkness(lastCam),night=[27/255,33/255,104/255]
      gl.clearColor(...atmo.fog.map((v,i)=>v+(night[i]-v)*k),1.)
    }else gl.clearColor(0,0,0,0)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT)
    gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.ALWAYS,1,1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE)
    setBeams(beamLoc,beams)
    gl.uniform2f(waterLoc,t%256,rainLevel(atmo.sky))
    gl.uniform1f(iceLoc,lastCam?.indoor?0:atmo.ice)
    gl.uniform1i(pass,3)
    if(touch){
      gl.uniform4fv(touchLoc,touch)
      gl.uniform4f(eyeLight,lastCam.x,lastCam.eye,lastCam.z,.38+.62*atmo.night)
    }
    for(const b of live)draw(b,!!touch)
    gl.uniform1i(pass,0)
    for(const b of staticList)draw(b)
    gl.uniform1i(pass,2)
    for(const b of liveList)draw(b)
    // Most of the valley is hidden behind the camp. Draw it last, so the depth
    // test skips those pixels before their costly rock and light shading.
    gl.stencilFunc(gl.ALWAYS,0,1)
    renderOuter(t,herds,sky,beams)
    gl.disable(gl.STENCIL_TEST)
    gl.bindVertexArray(null)
  }
  let drawEffects
  function effects(data,w,h,flat=false){
    if(!data.length)return
    if(!drawEffects)drawEffects=effectPass(gl,p)
    drawEffects(data,w,h,flat)
  }
  return {setScene,camera,render,quality,setOuter,setCamps,setNature,setAtmosphere,effects}
}
