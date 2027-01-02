// Adult Mai, in metres. Standing landmarks follow iMOVE 6-002, standing
// measurements of women 18–64 (median ratios scaled to 1.67 m).
// The hip rotation centre is slightly above the widest part of the hip.
export const mai={
 hip:.844,knee:.452,ankle:.082,waist:1.03,shoulder:1.37,eyes:1.547,
 head:.83,halfShoulder:.164,halfHip:.082,arm:.296,forearm:.242
}
// Seated poses compress the waist, not the neck or the limbs.
export const torsoDrop=.028
export const femur=mai.hip-mai.knee,tibia=mai.knee-mai.ankle
// Solve the forward knee from the ankle target in the sagittal plane.
// This same pair of lengths is used to place the packed leg meshes.
export function solveStep(ahead,down){
 const d=Math.hypot(ahead,down)
 const joint=(femur*femur+d*d-tibia*tibia)/(2*femur*d)
 const r=Math.atan2(ahead,down)+Math.acos(Math.max(-1,Math.min(1,joint)))
 const shin=Math.atan2(ahead-femur*Math.sin(r),down-femur*Math.cos(r))
 return {r,bend:r-shin}
}

// The same two-link solve for the walk, the hold and every pose. Clamp
// the wrist target before solving so the elbow never stretches either link.
export function armJoints(shoulder,wrist,pole,upper,fore){
 const ray=wrist.map((v,i)=>v-shoulder[i]),span=Math.hypot(...ray)
 const d=span?ray.map(v=>v/span):[0,-1,0]
 const reach=Math.max(upper-fore+.005,Math.min(span,(upper+fore)*.99))
 const dot=d.reduce((s,v,i)=>s+v*pole[i],0)
 const n=pole.map((v,i)=>v-d[i]*dot)
 const along=(reach*reach+upper*upper-fore*fore)/(2*reach)
 const side=Math.sqrt(Math.max(0,upper*upper-along*along))/Math.max(1e-9,Math.hypot(...n))
 return [shoulder.map((v,i)=>v+d[i]*along+n[i]*side),shoulder.map((v,i)=>v+d[i]*reach)]
}

// Shortest rotation from a bind segment to its IK target, plus translation.
function bone(origin,end,target,tip,scale){
 const [x,y,z]=origin
 const axis=(a,b)=>{
   const v=b.map((x,i)=>x-a[i]),len=Math.max(.001,Math.hypot(...v))
   return v.map(x=>x/len)
 }
 const [u,v,w]=axis(origin,end),[a,b,c]=axis(target,tip)
 const i=v*c-w*b,j=w*a-u*c,k=u*b-v*a,d=1/Math.max(1e-10,1+u*a+v*b+w*c)
 const m=[1-d*(j*j+k*k),i*j*d-k,i*k*d+j,
          i*j*d+k,1-d*(i*i+k*k),j*k*d-i,
          i*k*d-j,j*k*d+i,1-d*(i*i+j*j)]
 for(let n=0;n<9;n++)m[n]*=scale
 for(let n=0;n<3;n++)m.push(target[n]-m[n*3]*x-m[n*3+1]*y-m[n*3+2]*z)
 return m
}
export function skinDress(geo,body,head){
 const {pivots}=geo.npcPairMai.skin
 const [,x,y,z,a]=body.stance,c=Math.cos(a),s=Math.sin(a)
 const local=([,u,v,w])=>[1000*((u-x)*c-(w-z)*s),1000*(v-y),1000*((u-x)*s+(w-z)*c)]
 const jointsAt=body.bones.map(local)
 const middle=(i,j)=>jointsAt[i].map((u,k)=>(u+jointsAt[j][k])/2)
 const hip=middle(0,3),chest=middle(6,9),neck=local(head)
 const transforms=[bone(pivots[0],pivots[1],hip,chest,.97),bone(pivots[1],pivots[2],chest,neck,1)]
 // Bury the top ring inside the jaw even at the peak of a walking nod.
 transforms[2]=bone(pivots[2],pivots[3],[neck[0],neck[1]-77,neck[2]-7],neck,.9)
 const tips=body.bones.map((b,i)=>{
   if(i%3!==2)return
   const at=jointsAt[i],angle=b[8]
   return [at[0],at[1]-Math.cos(angle),at[2]+Math.sin(angle)]
 })
 limbs(pivots,transforms,jointsAt,tips)
 body.splice(1,8,x,y,z,a,1,1,1,0)
 body.pitch=0
 body.deformed=deform(geo.npcCoatEvening,transforms)
 const skin=['npcPairMai',...body.slice(1)]
 skin.deformed=deform(geo.npcPairMai,transforms)
 return skin
}
function limbs(pivots,transforms,jointsAt,tips){
 const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 for(let side=0;side<2;side++){
   const k=5+6*side
   for(const arm of [false,true]){
     const link=k+(arm?3:0),first=3*side+(arm?6:0)
     const [base,mid,tip]=jointsAt.slice(first,first+3)
     for(let j=0;j<2;j++){
       const p=pivots[link+j],q=pivots[link+j+1],u=j?mid:base,v=j?tip:mid
       transforms[link+j]=bone(p,q,u,v,length(u,v)/Math.max(1,length(p,q)))
     }
     const p=pivots[link+2]
     const end=arm?[p[0]+(side?54:-54),p[1]-118,p[2]]:[p[0],p[1]-1,p[2]]
     transforms[link+2]=bone(p,end,tip,tips[first+2],arm?.94:.76)
   }
 }
}
// The supplied GLB ends at the belt. Sculpt the back of the stitched body
// patch once in bind space. Keep the dressed bind and its normals intact.
function pelvis(mesh){
 const [,n,f,src]=mesh,{joints}=mesh.skin
 const data=new Uint8Array(src.subarray(0,12*n)),pos=new Int16Array(data.buffer),norm=new Int8Array(data.buffer)
 const moved=new Uint8Array(n),sum=new Float32Array(3*n)
 const flex=mesh.skin.hipFlex=new Float32Array(n)
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 for(let j=0;j<n;j++){
   if(!joints[4*j+3])continue
   const i=j*6,x=pos[i],y=pos[i+1],z=pos[i+2],u=Math.abs(x)
   if(z>=0||y>=65)continue
   // Broad upper hip, oblique gluteal mass and a soft lateral transition.
   const back=ease(-z/72),top=ease((65-y)/104),bottom=ease((y+180)/76)
   const hip=top*bottom*back
   const centre=75-.14*(y+88)
   const dome=Math.max(0,1-((u-centre)/108)**2-((y+92)/111)**2)**2
   const side=Math.exp(-((u-126)**2/3100+(y+38)**2/3900))
   // Medial fold fades into the lateral thigh (Si et al., PMID 37220258).
   const fold=back*ease(u/32)*ease((127-u)/78)*Math.exp(-(((y+151-.10*u)/13)**2))
   const under=ease((-y-118)/55)
   const cleft=top*ease((y+176)/12)*ease(-z/46)*Math.exp(-((x/(14-5*under))**2))
   pos[i]+=Math.round(x*(.066*hip+.047*side*back))
   pos[i+1]+=Math.round(7*under*cleft+4*fold-5*back*dome)
   pos[i+2]+=Math.round((26-18*under)*cleft+8*fold-back*(51*dome+12*side))
   flex[j]=back*dome*(1-cleft)
   const shadow=1-.13*cleft-.045*fold
   for(let h=12*j+9;h<12*j+12;h++)data[h]=Math.round(src[h]*shadow)
   moved[j]=1
 }
 // Area-weighted normals from the actual welded triangles, not the dress.
 const faces=new Uint16Array(src.buffer,src.byteOffset+n*12,f*3)
 for(let i=0;i<faces.length;i+=3){
   const a=faces[i],b=faces[i+1],c=faces[i+2]
   if(!moved[a]&&!moved[b]&&!moved[c])continue
   const p=a*6,q=b*6,r=c*6
   const x=pos[q]-pos[p],y=pos[q+1]-pos[p+1],z=pos[q+2]-pos[p+2]
   const u=pos[r]-pos[p],v=pos[r+1]-pos[p+1],w=pos[r+2]-pos[p+2]
   for(let k=i;k<i+3;k++){
     const h=faces[k]*3
     sum[h]+=y*w-z*v;sum[h+1]+=z*u-x*w;sum[h+2]+=x*v-y*u
   }
 }
 for(let j=0;j<n;j++)if(moved[j]){
   const h=j*3,k=j*12+6,len=Math.hypot(sum[h],sum[h+1],sum[h+2])
   if(len)for(let d=0;d<3;d++)norm[k+d]=Math.round(127*sum[h+d]/len)
 }
 return data
}

// In bed, solve in the torso's local frame. Both poses use exactly the
// same bind vertices and weights. Only the 17 joint transforms change.
export function skinPose(mesh,pair,targets){
 const {a,bow,spine,pelvic,breath,lag,recoil,load}=pair
 const c=Math.cos(a),s=Math.sin(a),u=Math.cos(bow),v=Math.sin(bow)
 const local=([x,y,z])=>{
   x-=spine[0];y-=spine[1];z-=spine[2]
   const h=x*s+z*c
   return [1000*(x*c-z*s),1000*(y*u+h*v),1000*(h*u-y*v)]
 }
 const hip=local(pair.hip),r=Math.cos(pelvic-bow),t=Math.sin(pelvic-bow)
 const upper=[1,0,0,0,1,0,0,0,1,0,105-torsoDrop*1000,10]
 const transforms=[[1,0,0,0,r,-t,0,t,r,hip[0],hip[1]+60*r,hip[2]+60*t],upper,upper]
 limbs(mesh.skin.pivots,transforms,targets.map(local),targets.tips.map(local))
 const bind=mesh.skin.poseBind??=pelvis(mesh)
 const data=deform(mesh,transforms,bind),dst=new Int16Array(data.buffer,0,mesh[1]*6)
 const {joints}=mesh.skin,src=mesh[3],rest=new Int16Array(src.buffer,src.byteOffset,mesh[1]*6)
 const normal=new Int8Array(data.buffer),back=Math.max(0,-v),spring=pair.follow??recoil
 for(let j=0;j<mesh[1];j++){
   const i=j*6,k=j*4,x=rest[i],y=rest[i+1],z=rest[i+2]
   const link=joints[k],next=joints[k+1],weight=joints[k+2]/255
   if(link<3&&next<3){
     const fill=.035*Math.max(0,1-((y-160)/235)**2)
     dst[i]+=Math.round(fill*x);dst[i+2]+=Math.round(fill*z)
   }
   if(joints[k+3]){
     // Only unsupported tissue trails the hips. Fade to zero at the seam,
     // at the thigh crease and where the mattress carries the load.
     const flex=mesh.skin.hipFlex[j]*spring
     if(flex){
       const offset=flex*Math.min(1,Math.max(0,(spine[1]*1000+u*dst[i+1]-v*dst[i+2]-15)/110))
       dst[i]+=Math.round(x*.04*offset)
       dst[i+1]-=Math.round((8*u+4*t)*offset);dst[i+2]+=Math.round((8*v+4*r)*offset)
     }
     const squash=load*Math.min(1,Math.max(0,(-y-108)/68))
     dst[i]+=Math.round(.032*x*squash);dst[i+1]+=Math.round(6*r*squash);dst[i+2]+=Math.round(6*t*squash)
     // Flatten only the loaded underside. Project along the bed normal,
     // not the torso axis, so the fold stays put when the hips turn.
     const height=spine[1]*1000+u*dst[i+1]-v*dst[i+2]
     if(height<65){
       const load=Math.min(1,(65-height)/130),lift=load*(65-height)*.5
       dst[i]+=Math.round(x*.001*lift)
       dst[i+1]+=Math.round(u*lift);dst[i+2]-=Math.round(v*lift)
       const h=12*j+6,ny=normal[h+1],nz=normal[h+2]
       const delta=load*(u*ny-v*nz)
       const a=normal[h]*(1-load),b=ny*(1-load)+u*delta,c=nz*(1-load)-v*delta
       const scale=127/Math.max(1,Math.hypot(a,b,c))
       normal[h]=Math.round(a*scale);normal[h+1]=Math.round(b*scale);normal[h+2]=Math.round(c*scale)
     }
   }else if(link<3&&next<3){
     const ribs=Math.max(0,1-((y-285)/136)**2)*Math.min(1,Math.max(0,z/110))
     const soft=ribs*Math.max(0,(z-88)/95)
     // Colour and relief travel with the same skinned vertices. Dress
     // rendering uses the unmodified bind colours and positions.
     if(z>167){
       const dx=Math.abs(x)-75,dy=y-293,d2=dx*dx+dy*dy
       const rim=Math.max(0,1-d2/225),tip=Math.max(0,1-d2/36)
       const shade=rim*(2-rim)+.34*tip
       dst[i+2]+=Math.round(1.5*rim+4*tip)
       data[12*j+9]=src[12*j+9]-Math.round(47*shade)
       data[12*j+10]=src[12*j+10]-Math.round(77*shade)
       data[12*j+11]=src[12*j+11]-Math.round(48*shade)
     }
     const bounce=spring*(1.12-.23*back)+Math.sign(x)*.13*lag
     dst[i]+=Math.round(x*(.016*ribs*breath+soft*(.19*back-.04*Math.max(0,v)+.045*bounce)))
     dst[i+1]+=Math.round(3*ribs*breath-soft*(11*u+17*bounce+6*lag))
     dst[i+2]+=Math.round(6*ribs*breath+soft*(12*v-15*back-12*bounce+5*lag))
   }else{
     // Mid-link tissue follows impact; do not stretch wrists or bones.
     const arm=next===8||next===9||next===14||next===15
     const thigh=next===5||next===11
     if(arm||thigh){
       const sway=weight*(1-weight)*4*spring*(arm?4:7)
       dst[i+1]-=Math.round(sway*u);dst[i+2]+=Math.round(sway*v)
     }
   }
 }
 return data
}
function deform(mesh,transforms,src=mesh[3]){
 const {joints,data}=mesh.skin
 const pos=new Int16Array(src.buffer,src.byteOffset,6*mesh[1]),dst=new Int16Array(data.buffer,0,6*mesh[1])
 const norm=new Int8Array(src.buffer,src.byteOffset,12*mesh[1]),out=new Int8Array(data.buffer,0,12*mesh[1])
 for(let j=0;j<mesh[1];j++){
   const h=j*4,p=j*6,n=j*12+6,A=transforms[joints[h]],B=transforms[joints[h+1]],t=joints[h+2]/255
   data[n+3]=src[n+3];data[n+4]=src[n+4];data[n+5]=src[n+5]
   for(let row=0;row<3;row++){
     const q=3*row,u=A[q]+t*(B[q]-A[q]),v=A[q+1]+t*(B[q+1]-A[q+1]),w=A[q+2]+t*(B[q+2]-A[q+2])
     dst[p+row]=Math.round(u*pos[p]+v*pos[p+1]+w*pos[p+2]+A[9+row]+t*(B[9+row]-A[9+row]))
     out[n+row]=Math.max(-127,Math.min(127,Math.round(u*norm[n]+v*norm[n+1]+w*norm[n+2])))
   }
 }
 return data
}
