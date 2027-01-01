// Adult Mai, in metres. Standing landmarks follow iMOVE 6-002, standing
// measurements of women 18–64 (median ratios scaled to 1.67 m).
// The hip rotation centre is slightly above the widest part of the hip.
export const mai={
 hip:.844,knee:.452,ankle:.082,waist:1.03,shoulder:1.37,eyes:1.547,
 head:.83,halfShoulder:.164,halfHip:.082,arm:.296,forearm:.242
}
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

// Shortest rotation from a bind segment to its IK target, plus translation.
// The visit uses the forward hemisphere of each joint (no 180° reversals).
function bone(origin,end,target,tip,scale){
 const [x,y,z]=origin
 const axis=(a,b)=>{
   const v=b.map((x,i)=>x-a[i]),len=Math.max(.001,Math.hypot(...v))
   return v.map(x=>x/len)
 }
 const [u,v,w]=axis(origin,end),[a,b,c]=axis(target,tip)
 const i=v*c-w*b,j=w*a-u*c,k=u*b-v*a,d=1/Math.max(.001,1+u*a+v*b+w*c)
 const m=[1-d*(j*j+k*k),i*j*d-k,i*k*d+j,
          i*j*d+k,1-d*(i*i+k*k),j*k*d-i,
          i*k*d-j,j*k*d+i,1-d*(i*i+j*j)]
 for(let n=0;n<9;n++)m[n]*=scale
 for(let n=0;n<3;n++)m.push(target[n]-m[n*3]*x-m[n*3+1]*y-m[n*3+2]*z)
 return m
}
export function skinDress(mesh,body,head,duet){
 const {pivots,joints,data}=mesh.skin,src=mesh[3]
 const [,x,y,z,a]=body.stance,c=Math.cos(a),s=Math.sin(a)
 const local=([,u,v,w])=>[1000*((u-x)*c-(w-z)*s),1000*(v-y),1000*((u-x)*s+(w-z)*c)]
 const jointsAt=body.bones.map(local)
 const middle=(i,j)=>jointsAt[i].map((u,k)=>(u+jointsAt[j][k])/2)
 const hip=middle(0,3),chest=middle(6,9),neck=local(head)
 const transforms=[bone(pivots[0],pivots[1],hip,chest,.97),bone(pivots[1],pivots[2],chest,neck,1)]
 // Bury the top ring inside the jaw even at the peak of a walking nod.
 transforms[2]=bone(pivots[2],pivots[3],[neck[0],neck[1]-77,neck[2]-7],neck,.9)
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
     const angle=body.bones[first+2][8],p=pivots[link+2]
     const end=arm?[p[0]+(side?54:-54),p[1]-118,p[2]]:[p[0],p[1]-1,p[2]]
     const aim=[tip[0],tip[1]-Math.cos(angle),tip[2]+Math.sin(angle)]
     transforms[link+2]=bone(p,end,tip,aim,arm?.94:.76)
   }
 }
  const pos=new Int16Array(src.buffer,src.byteOffset,6*mesh[1]),dst=new Int16Array(data.buffer,0,6*mesh[1])
 const norm=new Int8Array(src.buffer,src.byteOffset,12*mesh[1]),out=new Int8Array(data.buffer,0,12*mesh[1])
 for(let j=0;j<mesh[1];j++){
   const h=j*4,p=j*6,n=j*12+6,A=transforms[joints[h]],B=transforms[joints[h+1]],t=joints[h+2]/255
   for(let row=0;row<3;row++){
     const q=3*row,u=A[q]+t*(B[q]-A[q]),v=A[q+1]+t*(B[q+1]-A[q+1]),w=A[q+2]+t*(B[q+2]-A[q+2])
     dst[p+row]=Math.round(u*pos[p]+v*pos[p+1]+w*pos[p+2]+A[9+row]+t*(B[9+row]-A[9+row]))
     out[n+row]=Math.max(-127,Math.min(127,Math.round(u*norm[n]+v*norm[n+1]+w*norm[n+2])))
   }
 }
 body.splice(1,8,x,y,z,a,1,1,1,0)
 body.pitch=0;body.deformed=data
}
