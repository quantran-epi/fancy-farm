import {maxLamps} from './local-light.js'
import {storm,snow,frost,rainLevel} from './climate.js'
// Same Blender vertex and transform formats as the offline renderer.
// Reuse the shadow texture until geometry or the minute's sun direction changes.
// Both the farm and extended valley shade the same world-space water surface.
const lighting=`
uniform vec4 sunlight;
uniform vec2 water; // seconds, rain intensity
uniform float iceCover;
uniform float nightTint;
uniform int beamCount;
uniform vec3 beams[8];
uniform vec3 beamEye;
// Find the closest point of the sweeping shaft to the visible ray
// segment. Clip at the surface instead of drawing over foreground walls.
vec3 searchlights(vec3 point){
  vec3 ray=point-beamEye;
  float inv=1./max(.001,dot(ray,ray));
  float glow=0.;
  for(int i=0;i<beamCount;i++){
    vec3 start=beams[i*2]-beamEye,axis=beams[i*2+1];
    vec3 crossAxis=axis-ray*(dot(axis,ray)*inv);
    float t=clamp(-dot(start,crossAxis)/max(.001,dot(crossAxis,crossAxis)),0.,1.);
    vec3 shaft=start+axis*t;
    vec3 gap=shaft-ray*clamp(dot(shaft,ray)*inv,0.,1.);
    float width=.23+.91*t;
    float core=max(0.,1.-dot(gap,gap)/(width*width));
    glow+=core*core*(.54-.36*t);
    vec3 hit=ray-start-axis;
    glow+=.37*max(0.,1.-dot(hit,hit)*.72);
  }
  return glow*vec3(1.,.92,.53);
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
vec3 sunDirection(){return normalize(vec3(sunlight.x,1.,sunlight.y));}
vec3 sunColor(){return mix(vec3(1.),vec3(1.24,.94,.71),sunlight.w);}
vec3 surface(vec3 base,vec2 p,float stream,float bank,float exposure){
  float t=water.x;
  vec2 q=p-vec2(t*(.085+.42*stream),.026*t);
  float a=sin(6.*q.x+2.2*q.y+sin(q.y*4.+t));
  float b=sin(18.*q.y+1.7*q.x+t*1.2+a*.72);
  float wave=a*b;
  vec3 tint=mix(vec3(.65,.89,.99),vec3(1.,.79,.51),sunlight.w);
  float glint=smoothstep(.68,.99,wave)*(.18+.32*sunlight.z);
  float foam=smoothstep(.65,1.,bank)*smoothstep(.33,.93,b)*(.08+.16*stream);
  if(water.y>0.){
    // One ring per wet cell. Stagger both the impact point and its age.
    vec2 coord=p*2.35;
    vec2 cell=floor(coord);
    float seed=fract(sin(dot(cell,vec2(12.71,31.43)))*4375.3);
    float age=fract(t*1.32+seed);
    vec2 center=.35+.3*fract(vec2(seed*13.,seed*37.));
    float d=abs(length(fract(coord)-center)-.34*age);
    foam+=(1.-smoothstep(.014,.058,d))*(1.-age)*.54*water.y;
  }
  vec3 c=base*(.97+.049*b+.032*a);
  return mix(c,tint,clamp((glint+foam+.05)*exposure,0.,.85));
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
vec3 transformAxis(vec3 p){
  float x=p.x*turn.w-p.y*turn.z;
  return vec3(x*turn.y+p.z*turn.x,p.x*turn.z+p.y*turn.w,p.z*turn.y-x*turn.x);
}
void main(){
  vec3 p=origin+transformAxis(position*.001*size);
  norm=transformAxis(normal);
  color=paint;
  fixturePos=p;
  groundPos=p.xz;
  vec3 sun=vec3((p.x-2.8-sunlight.x*p.y)/19.75,(-p.z+sunlight.y*p.y)/17.,.092-p.y*.121);
  lightPos=sun*.5+.5;
  if(pass==1){gl_Position=vec4(sun,1.);return;}
  vec2 rel=p.xz-lens.xy;
  float dz=dot(rel,orbit.xy);
  float vx=dot(rel,vec2(orbit.y,-orbit.x));
  float height=p.y-(eyeY>0.?eyeY:.4);
  float vy=dot(vec2(height,-dz),orbit.wz);
  float d=-dot(vec2(height,dz),orbit.zw);
  // Positive w in front of Minh. Near 8 cm, far 240 m.
  gl_Position=eyeY>0.?vec4(vec2(vx,vy)*lens.zw,1.000667*d-.160053,d)
                     :vec4(vec2(vx,vy)*lens.zw,d/240.,1.);
}`
export const fragmentSource=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
in vec3 color;
in vec3 lightPos;
in vec3 norm;
uniform int pass;
uniform sampler2DShadow sunDepth;
uniform float texel;
in vec2 groundPos;
in vec3 fixturePos;
uniform vec4 fixtures[${maxLamps}];
uniform int fixtureCount;
uniform vec4 observer; // eye position and light gain
vec3 localLight(){
  vec3 ray=fixturePos-observer.xyz;
  float denom=max(.001,dot(ray,ray));
  float pool=0.,halo=0.;
  for(int i=0;i<fixtureCount;i++){
    vec4 lamp=fixtures[i];
    vec3 offset=lamp.xyz-fixturePos;
    float dd=dot(offset,offset);
    float fall=max(0.,1.-dd*lamp.w);
    pool+=fall*fall/(1.+dd*1.1);
    // Clamp to the visible part of this ray. A lamp behind the wall
    // should not bloom through it when the camera turns.
    vec3 edge=offset-ray*clamp(dot(offset,ray)/denom,-1.,0.);
    float core=max(0.,1.-dot(edge,edge)*1.6);
    halo=max(halo,core*core*core*smoothstep(.12,.5,length(lamp.xyz-observer.xyz)));
  }
  return observer.w*(pool*vec3(.64,.34,.07)+halo*vec3(.58,.30,.066));
}
${lighting}
out vec4 outputColor;
float visibility(vec3 v, float bias){
  if(min(v.x,v.y)<0.||max(v.x,v.y)>1.)return 1.;
  float t=texel*1.25;
  v.z-=bias;
  return .25*(texture(sunDepth,v+vec3(-t, .4*t,0.))+
  texture(sunDepth,v+vec3(t,-.4*t,0.))+
  texture(sunDepth,v+vec3(-.4*t,-t,0.))+
  texture(sunDepth,v+vec3(.4*t,t,0.)));
}
void main(){
  if(pass==1){outputColor=vec4(1.);return;}
  vec3 c=color;
  if(pass==2){
    float a=(1.-visibility(lightPos,.0018))*sunlight.z;
    if(norm.x>.5)c=surface(c,groundPos,norm.y,norm.z,1.-a*.8);
    else c=coat(c,groundPos,1.);
    c=c*(1.-a*vec3(.302,.208,.121))+vec3(0.,0.,.031)*a;
    c*=mix(vec3(1.),sunColor(),.36*(1.-a));
  }else{
    vec3 N=normalize(norm);
    if(pass==0)c=coat(c,groundPos,N.y);
    float lit=max(0.,dot(N,sunDirection()));
    float vis=pass==3?1.:visibility(lightPos,.0026+.003*(1.-lit));
    vis=mix(1.,vis,sunlight.z);
    float s=mix(.26,lit*vis,sunlight.z);
    float b=.844+.074*N.y+.242*s-.033*(1.-vis);
    c=c*(b+vec3(.033*s,0.,.06-.09*s))+vec3(0.,0.,.02353)*(1.-s);
    float sheen=pow(max(0.,dot(N,normalize(vec3(-.32,.83,.54)))),15.);
    c=(c+.037*sheen*s)*mix(vec3(1.),sunColor(),s);
  }
  // Darken the daylight pass before adding electric light, so bright
  // bulbs are not capped at the brightness of an unlit wall.
  c=nightColor(c);
  if(fixtureCount>0)c+=localLight();
  if(beamCount>0)c+=searchlights(fixturePos);
  outputColor=vec4(c,1.);
}`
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
uniform vec4 orbit;
uniform float eyeY;
uniform vec4 lens;
uniform float uTime;
uniform int uKind;
out vec3 color;
out vec3 norm;
out vec3 worldPos;
vec3 transformAxis(vec3 p){
  float x=p.x*turn.w-p.y*turn.z;
  return vec3(x*turn.y+p.z*turn.x,p.x*turn.z+p.y*turn.w,p.z*turn.y-x*turn.x);
}
void main(){
  vec3 local=position*size;
  if(uKind==2&&local.y>1.2){
    // Subtle natural breeze sway on treetops, bamboo crowns and lakeside reeds
    float sway=sin(uTime*1.35+origin.x*.17+origin.z*.13)*.06*(local.y-1.2);
    local.x+=sway;
    local.z+=sway*.5;
  }
  vec3 p=origin+transformAxis(local);
  worldPos=p;
  norm=transformAxis(normal);
  color=paint;
  vec2 rel=p.xz-lens.xy;
  float dz=dot(rel,orbit.xy);
  float vx=dot(rel,vec2(orbit.y,-orbit.x));
  float height=p.y-(eyeY>0.?eyeY:.4);
  float vy=dot(vec2(height,-dz),orbit.wz);
  float d=-dot(vec2(height,dz),orbit.zw);
  // Positive w in front of Minh. Near 8 cm, far 240 m.
  gl_Position=eyeY>0.?vec4(vec2(vx,vy)*lens.zw,1.000667*d-.160053,d)
                     :vec4(vec2(vx,vy)*lens.zw,d/240.,1.);
}`
const outerFragmentSource=`#version 300 es
precision highp float;
precision highp int;
in vec3 color;
in vec3 norm;
in vec3 worldPos;
uniform int uKind;
uniform float uTime;
uniform vec3 uFogColor;
uniform vec4 lens;
uniform vec2 uFogRange;
${lighting}
out vec4 outputColor;
void main(){
  vec3 N=normalize(norm);
  float lit=max(0.,dot(N,sunDirection()));
  float s=mix(.26,lit,sunlight.z);
  float b=.84+.08*N.y+.24*s;
  vec3 c=color*(b+vec3(.032*s,0.,.055-.085*s))+vec3(0.,0.,.022)*(1.-s);
  c*=mix(vec3(1.),sunColor(),s);
  float alpha=1.;
  if(uKind==1){
    // Animated water shimmer, flowing rapids foam and waterfall sheen
    float flow=sin(worldPos.x*1.15+worldPos.z*.85-uTime*2.4)*sin(worldPos.z*1.75-worldPos.x*.65+uTime*1.7);
    float steepWater=1.-smoothstep(.3,.8,abs(N.y));
    float ripple=smoothstep(.58,.96,flow);
    c=mix(c,vec3(.88,.97,1.),ripple*.24+steepWater*(.22+.18*sin(worldPos.y*2.4+uTime*6.2)));
    float sheen=pow(max(0.,dot(N,normalize(vec3(-.32,.83,.54)))),22.);
    c+=.16*sheen*sunlight.z;
    if(steepWater<.3)c=surface(c,worldPos.xz,.29,.0,.72);
    else {
      float strands=sin((worldPos.x+worldPos.z)*15.+sin(worldPos.y*2.+uTime*5.));
      c+=vec3(.1,.08,.06)*strands*steepWater;
    }
    alpha=.91;
  }else if(uKind==3){
    // Soft valley and mountain clouds
    c=mix(vec3(.93,.96,1.),uFogColor,.35);
    alpha=.22;
  }else{
    float sheen=pow(max(0.,dot(N,normalize(vec3(-.32,.83,.54)))),16.);
    c+=.028*sheen*s;
    if(uKind==0||uKind==2)c=coat(c,worldPos.xz,N.y);
  }
  // Gentle atmospheric perspective beyond the inner farm valley
  float dist=length(worldPos.xz-lens.xy);
  float fogT=clamp((dist-uFogRange.x)/(uFogRange.y-uFogRange.x),0.,1.);
  fogT=fogT*fogT*(3.-2.*fogT);
  if(uKind==3)fogT*=.45;
  c=mix(c,uFogColor,fogT*.72);
  c=nightColor(c);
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
out vec2 uv;
out vec4 paint;
flat out int kind;
void main(){
  uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  vec2 p=uv*extent.xy;
  float c=cos(extent.z),s=sin(extent.z);
  vec2 pixel=centre.xy+mat2(c,s,-s,c)*p;
  float inv=1./centre.z+extent.w*uv.x;
  gl_Position=vec4((pixel/resolution*2.-1.)*vec2(1.,-1.),1.000667-.160053*inv,1.);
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
 const resolution=gl.getUniformLocation(program,'resolution')
 const vao=gl.createVertexArray(),buffer=gl.createBuffer()
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16)
   gl.vertexAttribDivisor(i,1)
 }
 gl.bindVertexArray(null)
 return (data,w,h)=>{
   gl.useProgram(program)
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
export function gpuRenderer(canvas,geo,memory){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  if(!gl)return null
  const p=makeProgram(gl,vertexSource,fragmentSource)
  gl.useProgram(p)
  const loc=name=>gl.getUniformLocation(p,name)
  const beamUniforms=get=>({count:get('beamCount'),eye:get('beamEye'),data:get('beams[0]')})
  const beamLoc=beamUniforms(loc)
  function setBeams(loc,beams){
    gl.uniform1i(loc.count,beams.length/6)
    if(!beams.length)return
    gl.uniform3f(loc.eye,lastCam.x,lastCam.eye,lastCam.z)
    gl.uniform3fv(loc.data,beams)
  }
  const nightLoc=loc('nightTint'),emitters=loc('fixtures[0]'),countLoc=loc('fixtureCount'),eyeLight=loc('observer')
  const pass=loc('pass'),orbit=loc('orbit'),lens=loc('lens'),eyeLoc=loc('eyeY')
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
      meshes.set(name,{vertices,indices})
    }else{
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vertices)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices)
    }
    field(0,3,gl.SHORT,false,12,0);field(1,3,gl.BYTE,true,12,6);field(2,3,gl.UNSIGNED_BYTE,true,12,9)
    let data=new Float32Array(10*Math.max(n,8)),buffer=attach(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
    field(3,3,gl.FLOAT,false,40,0);field(4,3,gl.FLOAT,false,40,12);field(5,4,gl.FLOAT,false,40,24)
    gl.bindVertexArray(null)
    return {vao,buffer,count:count*3,data,n:0,source:name.replace(/^far_/,'')}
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
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    if(items.length*10>batch.data.length){
      batch.data=new Float32Array(items.length*10)
      gl.bufferData(gl.ARRAY_BUFFER,batch.data.byteLength,gl.DYNAMIC_DRAW)
    }
    let d=batch.data,i=0
    for(const o of items){
      let x=o[1],y=o[2],z=o[3],a=o[4],s=o[5],q=o[8]
      if(shadow&&(!o[9]||Math.abs(x)>20||Math.abs(z)>20))continue
      if(cam?.eye){
        if(!cam.sees(x,y,z,Math.max(s,o[6],o[7])*(name.startsWith('crag')?13:6)))continue
      }else if(cam){
        if(name.startsWith('crag')&&cam.cy<-.06)continue
        let dx=x-cam.x,dz=z-cam.z
        let m=s*(name.startsWith('crag')?5.1:batch.name==='cottage'?3.39:batch.name==='bridge'?2.8:name==='redBarn'?2.63:1.96)
        if(Math.abs(cam.cy*dx-cam.sy*dz)>cam.hw+m||Math.abs((dx*cam.sy+dz*cam.cy)*cam.sp+(.4-y)*cam.cp)>cam.hh+m*2.95)continue
      }
      d[i++]=x;d[i++]=y;d[i++]=z;d[i++]=s;d[i++]=o[6];d[i++]=o[7];d[i++]=Math.sin(a);d[i++]=Math.cos(a);d[i++]=Math.sin(q);d[i++]=Math.cos(q)
    }
    batch.n=i/10
    if(i)gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,i)
  }
  function draw(batch){
    if(!batch.n)return
    gl.bindVertexArray(batch.vao)
    gl.drawElementsInstanced(gl.TRIANGLES,batch.count,gl.UNSIGNED_SHORT,0,batch.n)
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
    let fog=[.70,.84,.96],start=40,end=162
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
    attach(gl.ARRAY_BUFFER,mesh.normals);field(1,3,12,0)
    attach(gl.ARRAY_BUFFER,mesh.colors);field(2,3,12,0)
    attach(gl.ELEMENT_ARRAY_BUFFER,mesh.indices)
    const data=new Float32Array(10*Math.max(initialCap,4))
    const buffer=attach(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
    field(3,3,40,0);field(4,3,40,12);field(5,4,40,24)
    gl.bindVertexArray(null)
    return {name:mesh.name,vao,buffer,count:mesh.indices.length,data,n:0,cx:mesh.cx??0,cz:mesh.cz??0,radius:mesh.radius??999,items:[]}
  }
  function uploadOuter(group,list,cam,pad=4){
    gl.bindBuffer(gl.ARRAY_BUFFER,group.buffer)
    if(list.length*10>group.data.length){
      group.data=new Float32Array(list.length*10)
      gl.bufferData(gl.ARRAY_BUFFER,group.data.byteLength,gl.DYNAMIC_DRAW)
    }
    const d=group.data
    let i=0
    for(const o of list){
      const x=o[1],y=o[2],z=o[3],a=o[4],sx=o[5],sy=o[6],sz=o[7],q=o[8]
      if(cam?.eye){
        if(!cam.sees(x,y,z,Math.max(sx,sy,sz)*pad*2))continue
      }else if(cam){
        const dx=x-cam.x,dz=z-cam.z,m=Math.max(sx,sy,sz)*pad
        if(Math.abs(cam.cy*dx-cam.sy*dz)>cam.hw+m||Math.abs((dx*cam.sy+dz*cam.cy)*cam.sp+(.4-y)*cam.cp)>cam.hh+m*3.1)continue
      }
      d[i++]=x;d[i++]=y;d[i++]=z;d[i++]=sx;d[i++]=sy;d[i++]=sz;d[i++]=Math.sin(a);d[i++]=Math.cos(a);d[i++]=Math.sin(q);d[i++]=Math.cos(q)
    }
    group.n=i/10
    if(i)gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,i)
  }
  function setOuter(landscape,wildlife){
    if(!landscape)return
    if(!outerProg){
      outerProg=makeProgram(gl,outerVertexSource,outerFragmentSource)
      gl.useProgram(outerProg)
      const ul=n=>gl.getUniformLocation(outerProg,n)
      outerU={beams:beamUniforms(ul),night:ul('nightTint'),eye:ul('eyeY'),orbit:ul('orbit'),lens:ul('lens'),time:ul('uTime'),kind:ul('uKind'),fog:ul('uFogColor'),range:ul('uFogRange'),sun:ul('sunlight'),water:ul('water'),ice:ul('iceCover')}
    }
    function stationary(ch){
      const g=makeOuterGroup(ch,1)
      uploadOuter(g,[['',0,0,0,0,1,1,1,0]],null)
      g.cy=ch.cy
      return g
    }
    outerChunks=landscape.terrainChunks.map(stationary)
    outerWater=stationary(landscape.waterMesh)
    seaTiles=landscape.seaTiles.map(stationary)
    outerPropGroups=new Map()
    const grouped=new Map()
    for(const item of landscape.items){
      if(!grouped.has(item[0]))grouped.set(item[0],[])
      grouped.get(item[0]).push(item)
    }
    for(const [name,mesh] of Object.entries(landscape.props)){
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
    staticList=assign(all,0)
    if(refreshShadow){
      shadows=assign(original.concat(feet),1)
      dirty=true
    }
  }
  // Indoor and orthographic cameras still use the room-specific overlay.
  const darkness=cam=>cam.eye&&!cam.indoor&&atmo.night>.03?atmo.night*.468:0
  function camera(cam,fixtures){
    gl.uniform1f(nightLoc,darkness(cam))
    const n=cam.eye&&fixtures?fixtures.length/4:0
    gl.uniform1i(countLoc,n)
    if(n){
      gl.uniform4fv(emitters,fixtures)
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
      if(cam.eye)return true
      const k=g.items[0][0].slice(6),dx=+k[0]*14-21-cam.x,dz=+k[1]*14-21-cam.z
      return Math.abs(dx*cam.cy-dz*cam.sy)<cam.hw+10.15&&Math.abs((dx*cam.sy+dz*cam.cy)*cam.sp)<cam.hh+11.2
    })
    for(const b of staticList)upload(b,cam.indoor?null:cam)
    if(outerActive&&!cam.indoor){
      for(const [name,g] of outerPropGroups){
        if(name==='outerCloud'||!g.items.length)continue
        uploadOuter(g,g.items,cam,name.startsWith('camp_')?g.radius:name==='outerArch'||name==='outerPeakCrag'?16:name==='outerWaterfallLedge'?10:6)
      }
    }
  }
  const rigidProps=new Set(['outerIslet','outerArch','outerBoulder','outerPeakCrag','outerRiverRock','outerWaterfallLedge','outerLily'])
  const rigid=name=>name.startsWith('camp_')||rigidProps.has(name)
  function renderOuter(t,wildActors,clouds,beams){
    if(!outerActive||!lastCam||lastCam.indoor||!outerProg)return
    const cam=lastCam
    gl.useProgram(outerProg)
    setBeams(outerU.beams,beams)
    gl.uniform1f(outerU.night,darkness(cam))
    gl.uniform1f(outerU.eye,cam.eye||0)
    gl.uniform4f(outerU.orbit,cam.sy,cam.cy,cam.sp,cam.cp)
    gl.uniform4f(outerU.lens,cam.x,cam.z,1/cam.hw,1/cam.hh)
    gl.uniform1f(outerU.time,t)
    gl.uniform3f(outerU.fog,atmo.fog[0],atmo.fog[1],atmo.fog[2])
    gl.uniform2f(outerU.range,atmo.range[0],atmo.range[1])
    gl.uniform4f(outerU.sun,...daylight)
    gl.uniform2f(outerU.water,t,rainLevel(atmo.sky))
    gl.uniform1f(outerU.ice,atmo.ice)
    // 1) Outer chunked terrain (culled per chunk for high FPS)
    gl.uniform1i(outerU.kind,0)
    for(const ch of outerChunks){
      const dx=ch.cx-cam.x,dz=ch.cz-cam.z
      if(cam.eye?!cam.sees(ch.cx,0,ch.cz,ch.radius):
        Math.abs(cam.cy*dx-cam.sy*dz)>cam.hw+ch.radius||Math.abs((dx*cam.sy+dz*cam.cy)*cam.sp)>cam.hh+ch.radius*1.85)continue
      draw(ch)
    }
    // 2) Rigid landmarks & rocks (no breeze sway)
    for(const [name,g] of outerPropGroups){
      if(name==='outerCloud'||!rigid(name))continue
      draw(g)
    }
    // 3) Swaying outer forests, willows, bamboo, shrubs & ferns
    gl.uniform1i(outerU.kind,2)
    for(const [name,g] of outerPropGroups){
      if(name==='outerCloud'||rigid(name))continue
      draw(g)
    }
    // 3) Living wildlife (deer herds, goats, boars, foxes, eagles, birds, fish)
    if(wildActors&&wildActors.length){
      gl.uniform1i(outerU.kind,0)
      const byName=new Map()
      for(const a of wildActors){
        if(!byName.has(a[0]))byName.set(a[0],[])
        byName.get(a[0]).push(a)
      }
      for(const [name,list] of byName){
        const g=outerWildlifeGroups.get(name)
        if(!g)continue
        uploadOuter(g,list,cam,3.2)
        draw(g)
      }
    }
    // 4) Animated outer rivers, highland lakes & cascading waterfalls
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform1i(outerU.kind,1)
    draw(outerWater)
    for(const tile of seaTiles)if(cam.sees(tile.cx,tile.cy,tile.cz,tile.radius))draw(tile)
    // 5) Drifting translucent valley & mountain clouds
    if(clouds&&clouds.length&&(cam.eye||Math.max(cam.hw,cam.hh)>20)){
      const cg=outerPropGroups.get('outerCloud')
      if(cg){
        gl.depthMask(false)
        gl.uniform1i(outerU.kind,3)
        uploadOuter(cg,clouds,cam,11)
        draw(cg)
        gl.depthMask(true)
      }
    }
    gl.disable(gl.BLEND)
    gl.useProgram(p)
  }
  function render(actors,t,wildActors,clouds,beams=[]){
    if(outerActive&&lastCam&&!lastCam.indoor&&!lastCam.eye){
      gl.clearColor(atmo.fog[0],atmo.fog[1],atmo.fog[2],1.)
    }else gl.clearColor(0,0,0,0)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    renderOuter(t,wildActors,clouds,beams)
    setBeams(beamLoc,beams)
    gl.uniform2f(waterLoc,t,rainLevel(atmo.sky))
    gl.uniform1f(iceLoc,lastCam?.indoor?0:atmo.ice)
    gl.uniform1i(pass,2)
    for(const b of liveList)draw(b)
    gl.uniform1i(pass,0)
    for(const b of staticList)draw(b)
    gl.uniform1i(pass,3)
    for(const b of assign(actors,3)){upload(b);draw(b)}
    gl.bindVertexArray(null)
  }
  let drawEffects
  function effects(data,w,h){
    if(!data.length)return
    if(!drawEffects)drawEffects=effectPass(gl,p)
    drawEffects(data,w,h)
  }
  return {setScene,camera,render,quality,setOuter,setAtmosphere,effects}
}
