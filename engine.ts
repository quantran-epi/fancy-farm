// A compact orthographic triangle renderer. Coordinates are metres, Y up.
// Memory is shared with the scene builder and the 2D canvas.
const TEMP:i32=7500000, SM:i32=10000000, BASE:i32=20000000, SW:i32=1536
let w:i32=0,h:i32=0,bytes:i32=0,out:i32=0,depth:i32=0
let sy:f32=0,cy:f32=1,sp:f32=0,cp:f32=1,zoom:f32=1,ox:f32=0,oz:f32=0
export function camera(W:i32,H:i32,scale:f32,yaw:f32,pitch:f32,tx:f32,tz:f32):i32 {
  w=W;h=H;bytes=w*h*4;zoom=scale
  sy=Mathf.sin(yaw);cy=Mathf.cos(yaw);sp=Mathf.sin(pitch);cp=Mathf.cos(pitch);ox=tx;oz=tz
  let mem=BASE+bytes*4
  if(mem>(memory.size()<<16)) memory.grow((mem>>16)+1-memory.size())
  return BASE+2*bytes
}
export function begin(mode:i32):void{
  if(mode==1){memory.fill(SM,0,SW*SW*4);return}
  out=BASE+(mode==0?0:2*bytes);depth=out+bytes
  if(mode==0){memory.fill(out,0,bytes*2)}
  else memory.copy(out,BASE,2*bytes)
}
@inline function sampleShadow(x:f32,z:f32,y:f32):f32{
  let xx=i32(x),zz=i32(z)
  if(u32(xx)>=u32(SW-1)||u32(zz)>=u32(SW-1))return 0
  let k=SM+((zz*SW+xx)<<2)
  let a=f32(load<f32>(k)>y),b=f32(load<f32>(k+4)>y),c=f32(load<f32>(k+SW*4)>y),d=f32(load<f32>(k+(SW+1)*4)>y)
  let u=x-f32(xx),t=z-f32(zz)
  return (a+(b-a)*u)*(1-t)+(c+(d-c)*u)*t
}
@inline function shade(x:f32,z:f32,y:f32,r:f32):f32{
  return .25*(sampleShadow(x-r,z,y)+sampleShadow(x+r,z,y)+sampleShadow(x,z-r,y)+sampleShadow(x,z+r,y))
}
@inline function chan(a:f32):i32{return i32(Mathf.min(255,Mathf.max(0,a)))}
function triangle(a:i32,b:i32,c:i32,mode:i32):void{
  let ax=load<f32>(a),ay=load<f32>(a+4),bx=load<f32>(b),by=load<f32>(b+4),cx=load<f32>(c),yy=load<f32>(c+4)
  let dx=bx-ax,dy=by-ay,ex=cx-ax,ey=yy-ay,det=dx*ey-ex*dy
  if(det>=-.0001)return
  let row=mode==1?SW:w
  let x0=max(0,i32(Mathf.ceil(Mathf.min(ax,Mathf.min(bx,cx))))),x1=min(row-1,i32(Mathf.floor(Mathf.max(ax,Mathf.max(bx,cx)))))
  let y0=max(0,i32(Mathf.ceil(Mathf.min(ay,Mathf.min(by,yy))))),y1=min((mode==1?SW:h)-1,i32(Mathf.floor(Mathf.max(ay,Mathf.max(by,yy)))))
  if(x1<x0||y1<y0)return
  let iz=load<f32>(a+8),jz=load<f32>(b+8)-iz,kz=load<f32>(c+8)-iz
  let red=load<f32>(a+12),grn=load<f32>(a+16),blu=load<f32>(a+20)
  let rx=load<f32>(b+12)-red,ry=load<f32>(c+12)-red,gx=load<f32>(b+16)-grn,gy=load<f32>(c+16)-grn,bux=load<f32>(b+20)-blu,buy=load<f32>(c+20)-blu
  let ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det
  let addr=mode==1?SM:depth
  for(let y=y0;y<=y1;y++){
    let u=(f32(x0)-ax)*ux+(f32(y)-ay)*uy,vv=(f32(x0)-ax)*vx+(f32(y)-ay)*vy
    let offset=(y*row+x0)*4
    for(let x=x0;x<=x1;x++,u+=ux,vv+=vx,offset+=4){
      if(u<-.00002||vv<-.00002||u+vv>1.00002)continue
      let z=iz+u*jz+vv*kz
      if(z<=load<f32>(addr+offset))continue
      store<f32>(addr+offset,z)
      if(mode==1)continue
      let r=red+u*rx+vv*ry,g=grn+u*gx+vv*gy,bl=blu+u*bux+vv*buy
      if(mode==2){
        let tx=(f32(x)-f32(w)*.5)/zoom,tz=(f32(y)-f32(h)*.5)/zoom
        let ht=sp*(z-50)-cp*tz+.4,lz=tz*sp+(z-50)*cp
        let sx=(ox+cy*tx+sy*lz+.56*ht)*48+768,sz=(oz-sy*tx+cy*lz-.29*ht)*48+768
        let ao=shade(sx,sz,Mathf.max(.014,ht+.025),1.22)
        r*=1-.302*ao;g*=1-.208*ao;bl=bl*(1-.121*ao)+8*ao
      }
      store<i32>(out+offset,0xff000000|chan(r)|(chan(g)<<8)|(chan(bl)<<16))
    }
  }
}
export function draw(p:i32,num:i32,faces:i32,mode:i32,X:f32,Y:f32,Z:f32,rot:f32,sx:f32,syy:f32,sz:f32,roll:f32):void{
  let sn=Mathf.sin(rot),cs=Mathf.cos(rot),rs=Mathf.sin(roll),rc=Mathf.cos(roll)
  for(let i=0;i<num;i++,p+=12){
    let k=TEMP+i*24
    let lx=f32(load<i16>(p))*.001*sx,ly=f32(load<i16>(p+2))*.001*syy,lz=f32(load<i16>(p+4))*.001*sz
    let tmp=lx*rc-ly*rs
    let x=X+tmp*cs+lz*sn,y=Y+lx*rs+ly*rc,z=Z+lz*cs-tmp*sn
    let su=(x+.56*y)*48+768,sv=(z-.29*y)*48+768
    if(mode==1){
      store<f32>(k,su);store<f32>(k+4,sv);store<f32>(k+8,y)
      continue
    }
    let dz=(x-ox)*sy+(z-oz)*cy
    store<f32>(k,f32(w)*.5+((x-ox)*cy-(z-oz)*sy)*zoom)
    store<f32>(k+4,f32(h)*.5+((.4-y)*cp+dz*sp)*zoom)
    store<f32>(k+8,50+sp*(y-.4)+cp*dz)
    let r=f32(load<u8>(p+9)),g=f32(load<u8>(p+10)),b=f32(load<u8>(p+11))
    if(mode!=2){
      let nx=f32(load<i8>(p+6))*.007874,ny=f32(load<i8>(p+7))*.007874,nz=f32(load<i8>(p+8))*.007874
      let n=nx*rc-ny*rs,up=ny*rc+nx*rs
      let light=Mathf.max(0,-.49*(n*cs+nz*sn)+.833*up+.26*(nz*cs-n*sn))
      let ao:f32=mode==3?0.0:shade(su,sv,y+.052,.83)
      let sun=light*(1-ao)
      let br:f32=.844+.074*up+.242*sun-.033*ao
      r*=br+.033*sun;g*=br;b=b*(br+.06-.09*sun)+6*(1-sun)
    }
    store<f32>(k+12,r);store<f32>(k+16,g);store<f32>(k+20,b)
  }
  for(let i=0;i<faces;i++,p+=6){
    triangle(TEMP+load<u16>(p)*24,TEMP+load<u16>(p+2)*24,TEMP+load<u16>(p+4)*24,mode)
  }
}
export function pick(x:i32,y:i32):f32{
  if(x<0||y<0||x>=w||y>=h)return -50
  return load<f32>(BASE+bytes*3+(y*w+x)*4)-50
}
