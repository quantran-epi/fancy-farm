// A compact orthographic and first-person triangle renderer. Coordinates are metres, Y up.
// Memory is shared with the scene builder and the 2D canvas.
const TEMP:i32=7500000, SM:i32=10000000, BASE:i32=20500000, SW:i32=1536
let eye:f32=0
// 0 selects the original orthographic camera. The others are eye heights in metres.
export function perspective(height:f32):void{eye=height}
let w:i32=0,h:i32=0,bytes:i32=0,out:i32=0,depth:i32=0
let sy:f32=0,cy:f32=1,sp:f32=0,cp:f32=1,zoom:f32=1,ox:f32=0,oz:f32=0
export function camera(W:i32,H:i32,scale:f32,yaw:f32,pitch:f32,tx:f32,tz:f32):i32 {
  eye=0;w=W;h=H;bytes=w*h*4;zoom=scale
  sy=Mathf.sin(yaw);cy=Mathf.cos(yaw);sp=Mathf.sin(pitch);cp=Mathf.cos(pitch);ox=tx;oz=tz
  let mem=BASE+bytes*4
  if(mem>(memory.size()<<16)) memory.grow((mem>>16)+1-memory.size())
  return BASE+2*bytes
}
// Orthographic follow mode can reuse the overlapping rectangle of the
// static colour and depth buffers. All other passes reset this rectangle.
let keepLeft:i32=0,keepRight:i32=0,keepTop:i32=0,keepBottom:i32=0
let left:i32=0,right:i32=0,top:i32=0,bottom:i32=0
export function begin(mode:i32):void{
  keepBottom=keepTop=0
  left=top=0;right=mode==1?SW:w;bottom=mode==1?SW:h
  if(mode==1){memory.fill(SM,0,SW*SW*4);return}
  out=BASE+(mode==0?0:2*bytes);depth=out+bytes
  if(mode==0){memory.fill(out,0,bytes*2)}
  else memory.copy(out,BASE,2*bytes)
}
// dx and dy are camera motion in whole pixels. Use the live buffer as
// scratch space before drawing this frame's actors, never last frame's actors.
export function scroll(dx:i32,dy:i32):void{
  if(eye!=0||dx<=-w||dx>=w||dy<=-h||dy>=h){begin(0);return}
  let scratch=BASE+2*bytes
  memory.copy(scratch,BASE,2*bytes)
  begin(0)
  keepLeft=max(0,-dx);keepRight=min(w,w-dx)
  keepTop=max(0,-dy);keepBottom=min(h,h-dy)
  let delta=(dy*w+dx)*4,len=(keepRight-keepLeft)*4
  let dz=f32(dy)*cp/(zoom*sp)
  for(let y=keepTop;y<keepBottom;y++){
    let offset=(y*w+keepLeft)*4
    memory.copy(out+offset,scratch+offset+delta,len)
    let end=offset+len
    for(;offset<end;offset+=4){
      let z=load<f32>(scratch+bytes+offset+delta)
      if(z!=0)store<f32>(depth+offset,z-dz)
    }
  }
}
// Actors change every frame, but the overscan margin is never displayed.
export function liveCrop(x:i32,y:i32,width:i32,height:i32):void{
  keepBottom=keepTop=0
  left=max(0,x);right=min(w,x+width);top=max(0,y);bottom=min(h,y+height)
  out=BASE+2*bytes;depth=out+bytes
  if(right<=left)return
  for(let row=top;row<bottom;row++){
    let p=(row*w+left)*4,len=(right-left)*4
    memory.copy(out+p,BASE+p,len)
    memory.copy(depth+p,BASE+bytes+p,len)
  }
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
  let x0=max(left,i32(Mathf.ceil(Mathf.min(ax,Mathf.min(bx,cx))))),x1=min(right-1,i32(Mathf.floor(Mathf.max(ax,Mathf.max(bx,cx)))))
  let y0=max(top,i32(Mathf.ceil(Mathf.min(ay,Mathf.min(by,yy))))),y1=min(bottom-1,i32(Mathf.floor(Mathf.max(ay,Mathf.max(by,yy)))))
  if(x1<x0||y1<y0)return
  if(y0>=keepTop&&y1<keepBottom&&x0>=keepLeft&&x1<keepRight)return
  let iz=load<f32>(a+8),jz=load<f32>(b+8)-iz,kz=load<f32>(c+8)-iz
  let red=load<f32>(a+12),grn=load<f32>(a+16),blu=load<f32>(a+20)
  let rx=load<f32>(b+12)-red,ry=load<f32>(c+12)-red,gx=load<f32>(b+16)-grn,gy=load<f32>(c+16)-grn,bux=load<f32>(b+20)-blu,buy=load<f32>(c+20)-blu
  let ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det
  let addr=mode==1?SM:depth
  for(let y=y0;y<=y1;y++){
    let start=x0,end=x1
    if(y>=keepTop&&y<keepBottom){
      // The overlap touches either edge, leaving at most one new span.
      if(keepLeft==0)start=max(start,keepRight)
      else end=min(end,keepLeft-1)
      if(start>end)continue
    }
    let u=(f32(start)-ax)*ux+(f32(y)-ay)*uy,vv=(f32(start)-ax)*vx+(f32(y)-ay)*vy
    let offset=(y*row+start)*4
    for(let x=start;x<=end;x++,u+=ux,vv+=vx,offset+=4){
      if(u<-.00002||vv<-.00002||u+vv>1.00002)continue
      let z=iz+u*jz+vv*kz
      if(z<=load<f32>(addr+offset))continue
      store<f32>(addr+offset,z)
      if(mode==1)continue
      let r=red+u*rx+vv*ry,g=grn+u*gx+vv*gy,bl=blu+u*bux+vv*buy
      if(mode==2){
        let tx=(f32(x)-f32(w)*.5)/zoom,tz=(f32(y)-f32(h)*.5)/zoom
        let along=z-50,origin:f32=.4
        if(eye!=0){along=-1/z;tx*=-along;tz*=-along;origin=eye}
        let ht=sp*along-cp*tz+origin,lz=tz*sp+along*cp
        let sx=(ox+cy*tx+sy*lz+.56*ht)*48+768,sz=(oz-sy*tx+cy*lz-.29*ht)*48+768
        let ao=shade(sx,sz,Mathf.max(.014,ht+.025),1.22)
        r*=1-.302*ao;g*=1-.208*ao;bl=bl*(1-.121*ao)+8*ao
      }
      store<i32>(out+offset,0xff000000|chan(r)|(chan(g)<<8)|(chan(bl)<<16))
    }
  }
}
// Between the 1536² shadow buffer and storeBase (19,440,000).
// Front vertices hold screen coordinates and reciprocal view depth.
// Keep rejected ones in camera space to clip faces crossing the near plane.
const CLIP:i32=19437500, NEAR:f32=.08
@inline function crossing(front:i32,back:i32,dst:i32):void{
  const half:f32=.5
  let d:f32=1/load<f32>(front+8),u=(d-NEAR)/(d-(load<f32>(back+8)+NEAR))
  for(let i=0;i<2;i++){
    let origin=f32(i==0?w:h)*half
    let v=(load<f32>(front+i*4)-origin)*d
    store<f32>(dst+i*4,origin+(v+(load<f32>(back+i*4)-v)*u)/NEAR)
  }
  store<f32>(dst+8,1/NEAR)
  for(let i=12;i<=20;i+=4){
    let c=load<f32>(front+i)
    store<f32>(dst+i,c+u*(load<f32>(back+i)-c))
  }
}
function clipped(a:i32,b:i32,c:i32,mode:i32):void{
  // Output a triangle or quad in the original winding order.
  let n=0,prev=c,inside=load<f32>(prev+8)>0
  for(let j=0;j<3;j++){
    let p=j==0?a:j==1?b:c,keep=load<f32>(p+8)>0
    if(keep!=inside){
      crossing(keep?p:prev,keep?prev:p,CLIP+24*n)
      n++
    }
    if(keep){memory.copy(CLIP+24*n,p,24);n++}
    prev=p;inside=keep
  }
  triangle(CLIP,CLIP+24,CLIP+48,mode)
  if(n==4)triangle(CLIP,CLIP+48,CLIP+72,mode)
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
    let vx=((x-ox)*cy-(z-oz)*sy)*zoom
    if(eye!=0){
      let d=sp*(eye-y)-cp*dz,vy=((eye-y)*cp+dz*sp)*zoom
      if(d>=NEAR){
        store<f32>(k,f32(w)*.5+vx/d);store<f32>(k+4,f32(h)*.5+vy/d);store<f32>(k+8,1/d)
      }else{
        // Use the signed distance to NEAR as a nonpositive tag.
        store<f32>(k,vx);store<f32>(k+4,vy);store<f32>(k+8,d-NEAR)
      }
    }else{
      store<f32>(k,f32(w)*.5+vx)
      store<f32>(k+4,f32(h)*.5+((.4-y)*cp+dz*sp)*zoom)
      store<f32>(k+8,50+sp*(y-.4)+cp*dz)
    }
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
    let a=TEMP+load<u16>(p)*24,b=TEMP+load<u16>(p+2)*24,c=TEMP+load<u16>(p+4)*24
    if(eye!=0&&mode!=1){
      let count=i32(load<f32>(a+8)>0)+i32(load<f32>(b+8)>0)+i32(load<f32>(c+8)>0)
      if(count==0)continue
      if(count<3){clipped(a,b,c,mode);continue}
    }
    triangle(a,b,c,mode)
  }
}
export function pick(x:i32,y:i32):f32{
  if(x<0||y<0||x>=w||y>=h)return -50
  return load<f32>(BASE+bytes*3+(y*w+x)*4)-50
}
