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
 const data=deform(mesh,transforms),dst=new Int16Array(data.buffer,0,mesh[1]*6)
 const {joints}=mesh.skin,src=mesh[3],rest=new Int16Array(src.buffer,src.byteOffset,mesh[1]*6)
 const back=Math.max(0,-v),spring=pair.follow??recoil
 for(let j=0;j<mesh[1];j++){
   const i=j*6,k=j*4,x=rest[i],y=rest[i+1],z=rest[i+2]
   const link=joints[k],next=joints[k+1],weight=joints[k+2]/255
   if(link<3&&next<3){
     const fill=.035*Math.max(0,1-((y-160)/235)**2)
     dst[i]+=Math.round(fill*x);dst[i+2]+=Math.round(fill*z)
   }
   if(joints[k+3]){
     // Shape the back of the existing pelvic patch in the hip frame.
     if(z<0){
       const fullness=Math.max(0,1-((y+98)/118)**2)**2*Math.min(1,-z/72)
       const under=Math.max(0,Math.min(1,(-y-120)/58))
       const cleft=Math.exp(-(x*x)/169)*Math.max(fullness,under)*Math.min(1,-z/30)
       const round=fullness*Math.max(0,1-((Math.abs(x)-71)/92)**2)**2
       const depth=(31-12*under)*cleft-53*round
       const lift=9*under*cleft-5*round
       dst[i]+=Math.round(.108*x*fullness)
       dst[i+1]+=Math.round(r*lift-t*depth);dst[i+2]+=Math.round(t*lift+r*depth)
       for(let h=12*j+9;h<12*j+12;h++)data[h]=Math.round(src[h]*(1-.19*cleft))
     }
     const squash=load*Math.min(1,Math.max(0,(-y-108)/68))
     dst[i]+=Math.round(.032*x*squash);dst[i+1]+=Math.round(6*r*squash);dst[i+2]+=Math.round(6*t*squash)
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
     const bounce=spring+Math.sign(x)*.13*lag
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
function deform(mesh,transforms){
 const {joints,data}=mesh.skin,src=mesh[3]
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
