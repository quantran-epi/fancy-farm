// Same Blender vertex and transform formats as the offline renderer.
// Each visible model is one instanced draw. A fixed sun map is regenerated
// when a crop changes stage or a new building is placed.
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
uniform vec4 lens;
uniform int pass;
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
  vec3 sun=vec3((p.x-2.8+.56*p.y)/19.75,(-p.z+.29*p.y)/17.,.092-p.y*.121);
  lightPos=sun*.5+.5;
  if(pass==1){gl_Position=vec4(sun,1.);return;}
  vec2 rel=p.xz-lens.xy;
  float dz=dot(rel,orbit.xy);
  float vx=dot(rel,vec2(orbit.y,-orbit.x));
  float vy=dot(vec2(p.y-.4,-dz),orbit.wz);
  float vz=dot(vec2(p.y-.4,dz),orbit.zw);
  gl_Position=vec4(vec2(vx,vy)*lens.zw,-vz/62.,1.);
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
    float a=1.-visibility(lightPos,.0018);
    c=c*(1.-a*vec3(.302,.208,.121))+vec3(0.,0.,.031)*a;
  }else if(pass==4){
    c=vec3(.62,.923,1.);
  }else{
    vec3 N=normalize(norm);
    float lit=max(0.,dot(N,vec3(-.49,.833,.26)));
    float vis=pass==3?1.:visibility(lightPos,.0026+.003*(1.-lit));
    float s=lit*vis;
    float b=.844+.074*N.y+.242*s-.033*(1.-vis);
    c=c*(b+vec3(.033*s,0.,.06-.09*s))+vec3(0.,0.,.02353)*(1.-s);
    float sheen=pow(max(0.,dot(N,normalize(vec3(-.32,.83,.54)))),15.);
    c+=.037*sheen*s;
  }
  outputColor=vec4(c,1.);
}`
function program(gl){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return p
}
export function gpuRenderer(canvas,geo,memory){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  if(!gl)return null
  const p=program(gl)
  gl.useProgram(p)
  const loc=name=>gl.getUniformLocation(p,name)
  const pass=loc('pass'),orbit=loc('orbit'),lens=loc('lens')
  const groups=new Map(),meshes=new Map()
  let staticList=[],liveList=[],shadows=[],dirty=true,res=0
  function drawGroup(name,n){
    const [ptr,size,count]=geo[name]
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
      const vertices=attach(gl.ARRAY_BUFFER,new Uint8Array(memory.buffer,ptr,size*12))
      const indices=attach(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(memory.buffer,ptr+size*12,count*3))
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
      if(cam){
        if(name.startsWith('crag')&&cam.cy<-.06)continue
        let dx=x-cam.x,dz=z-cam.z
        let m=s*(name.startsWith('crag')?5.1:batch.name==='cottage'?3.39:batch.name==='bridge'?2.8:batch.name==='barn'?2.57:1.96)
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
  const water=drawGroup('oeffae0',185)
  function setScene(all,feet,original,refreshShadow){
    staticList=assign(all,0)
    if(refreshShadow){
      shadows=assign(original.concat(feet),1)
      dirty=true
    }
  }
  function camera(cam){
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
    gl.uniform4f(orbit,cam.sy,cam.cy,cam.sp,cam.cp)
    gl.uniform4f(lens,cam.x,cam.z,1/cam.hw,1/cam.hh)
    gl.clearColor(0,0,0,0)
    liveList=cam.indoor?[]:ground.filter(g=>{
      if(g.name==='valley')return true
      const k=g.items[0][0].slice(6),dx=+k[0]*14-21-cam.x,dz=+k[1]*14-21-cam.z
      return Math.abs(dx*cam.cy-dz*cam.sy)<cam.hw+10.15&&Math.abs((dx*cam.sy+dz*cam.cy)*cam.sp)<cam.hh+11.2
    })
    for(const b of staticList)upload(b,cam.indoor?null:cam)
  }
  function render(actors,waves,t){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform1i(pass,2)
    for(const b of liveList)draw(b)
    gl.uniform1i(pass,0)
    for(const b of staticList)draw(b)
    gl.uniform1i(pass,3)
    for(const b of assign(actors,3)){upload(b);draw(b)}
    gl.uniform1i(pass,4)
    water.items=waves.map(([x,z,a])=>['oeffae0',x,-.124,z+.09*Math.cos(t+a),0,.113+.066*Math.sin(t*1.9+a),.011,.021,0])
    upload(water);draw(water);gl.bindVertexArray(null)
  }
  return {setScene,camera,render,quality}
}
