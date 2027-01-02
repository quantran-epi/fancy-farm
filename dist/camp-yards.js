// Local metres. +Z faces the gate. Static props and the walking plan share footprints.
const {sin,cos,PI,hypot,atan2,ceil}=Math
const wood=[116,88,62],plank=[142,112,80],old=[96,80,64],bark=[84,62,44],rope=[168,148,110]
const rust=[132,66,44],tin=[126,130,130],steel=[112,120,124],iron=[62,66,70],tyre=[38,38,40],concrete=[142,140,134]
const canvas=[126,120,88],olive=[88,94,66],blueTarp=[64,88,99],faded=[128,69,54],pane=[53,68,71],soil=[86,64,46],ash=[52,48,46],greens=[84,116,54],red=[150,50,40],white=[185,181,166]

// A local frame: turned furniture keeps its own axes.
function frame(m,x,z,a,solid,props){
 const c=cos(a),s=sin(a),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
 const o={
   p:(u,y,v)=>{const [X,Z]=at(u,v);return [X,y,Z]},
   box(u,y,v,w,h,d,col,rx=0,ry=0,rz=0){const [X,Z]=at(u,v);m.box(X,y,Z,w,h,d,col,rx,ry+a,rz)},
   cone(u,y,v,r,R,h,n,col){const [X,Z]=at(u,v);m.cone(X,y,Z,r,R,h,n,col)},
   blob(u,y,v,r,h,d,n,k,col){const [X,Z]=at(u,v);m.blob(X,y,Z,r,h,d,n,k,col)},
   quad(a,b,c,d,col){m.quad(o.p(...a),o.p(...b),o.p(...c),o.p(...d),col);m.quad(o.p(...d),o.p(...c),o.p(...b),o.p(...a),col)},
   // A pole between any two points.
   pole(a,b,r,col){
     const [x1,y1,z1]=a,[x2,y2,z2]=b,n=hypot(x2-x1,y2-y1,z2-z1),flat=hypot(x2-x1,z2-z1)
     o.box((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,r,n,col,-atan2(y2-y1,flat),atan2(x2-x1,z2-z1))
   },
   solid(u,v,w,d){const [X,Z]=at(u,v);solid.push([X,Z,w/2,d/2,a])},
   prop(name,u=0,y=0,v=0,angle=0,scale=1){
     if(!props)return false
     props.push([name,...o.p(u,y,v),a+angle,scale,scale,scale,0]);return true
   }
 }
 return o
}
// Corrugated sheets, one shade apart, never quite flush.
function sheets(o,u,y,v,w,h,d,cols,rx=0){
 const n=ceil(w/.42)
 for(let k=0;k<n;k++){
   const j=sin(k*7.3+u+v)
   o.box(u-w/2+(k+.5)*w/n,y+.03*j,v+.02*j,w/n*1.02,h,d,cols[k%cols.length],rx)
 }
}
// Sagging tarpaulin on poles. People work underneath, so it is not solid.
function tarp(o,w,d,h,col,drop=.35){
 const y=(u,v)=>h-drop*(v/d+.5)-(.27+.025*sin(22*u+v))*(1-(2*u/w)**2)*(1-(2*v/d)**2),n=12
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
   const u=-w/2+a*w/n,v=-d/2+b*d/n,U=u+w/n,V=v+d/n
   o.quad([u,y(u,v),v],[U,y(U,v),v],[U,y(U,V),V],[u,y(u,V),V],col)
 }
 // Double hems, tension lines and stitched panels.
 for(const side of [-1,1]){
   const v=side*d/2
   o.pole([-w/2,y(-w/2,v),v],[w/2,y(w/2,v),v],.036,old)
   o.pole([side*w/2,y(side*w/2,-d/2),-d/2],[side*w/2,y(side*w/2,d/2),d/2],.03,bark)
   for(let j=0;j<6;j++){
     const z=-d/2+d*j/6,Z=z+d/6,u=side*w/6
     o.pole([u,y(u,z),z],[u,y(u,Z),Z],.018,old)
   }
 }
 for(const a of [-1,1])for(const b of [-1,1])o.pole([a*w/2,0,b*d/2],[a*w/2,y(a*w/2,b*d/2)+.05,b*d/2],.07,bark)
}
function wheel(o,u,v,r=.36){
 if(o.prop('old_tyre',u,0,v,0,r/.30)){o.box(u,r,v,r*.84,r*.84,.14,iron,0,0,.3);return}
 o.box(u,r,v,2*r*.92,2*r*.92,.22,tyre);o.box(u,r,v,2*r*.92,2*r*.92,.21,tyre,0,0,PI/4);o.box(u,r,v,r*.7,r*.7,.25,steel,0,0,.4)
}
function bus(o,l,col){
 o.solid(0,0,l,1.9)
 o.box(0,.95,0,l,.8,1.84,col);o.box(0,.5,0,l,.16,1.9,iron);o.box(0,2.2,0,l,.14,1.84,white)
 const n=ceil(l/.85)
 for(let k=0;k<=n;k++)for(const s of [-1,1]){
   const u=-l/2+.05+k*(l-.1)/n
   o.box(u,1.74,s*.88,.1,.8,.08,col)
   if(k<n)o.box(u+(l-.1)/n/2,1.74,s*.86,(l-.1)/n-.12,.7,.04,k%3===1?faded:k%4===2?plank:pane)
 }
 for(const s of [-1,1]){o.box(s*l/2,1.05,0,.07,1,1.84,col);o.box(s*l/2,1.8,0,.05,.66,1.7,pane);for(const u of [-l*.32,l*.3])wheel(o,u,s*.86)}
 o.box(0,2.33,0,l*.5,.18,1.1,olive);o.box(l*.33,2.4,.2,.7,.3,.6,plank)
}
function car(o,col,stripped=false){
 o.solid(0,0,3.3,1.5)
 if(!stripped&&o.prop('covered_car',0,.02,0,PI/2,.75))return
 // Crash beams, footwell, rear shelf and the bare engine bay.
 o.box(0,.38,0,3.16,.13,1.32,iron)
 o.box(-.52,.61,0,2.18,.43,1.32,col)
 o.box(-1.31,.86,0,.66,.105,1.37,col,0,0,.08)
 o.box(-.36,1.33,0,1.38,.08,1.18,col)
 for(const s of [-1,1]){
   const side=s*.717
   for(const [a,b] of [[-1.32,-.98],[-.32,-.32],[.77,.26]])
     o.pole([a,.82,side],[b,1.32,s*.56],.063,col)
   o.box(-.22,.86,side,2.19,.075,.08,col)
   o.box(-.67,.63,side,.68,.38,.043,[96,93,79])
   o.box(.25,.63,side,.94,.38,.043,col)
   o.box(1.2,.63,side,.89,.38,.082,col,0,0,-.06)
   for(const u of [-.89,-.04])o.box(u,.776,s*.75,.136,.036,.043,tin)
   o.box(.62,.94,s*.79,.185,.09,.13,iron,0,s*.31)
   o.box(-1.628,.7,s*.51,.055,.134,.28,faded)
   o.box(-.5,.91,s*.31,.184,.55,.42,old,0,0,.11)
   o.box(-.51,1.22,s*.31,.14,.134,.31,ash)
   if(stripped)o.box(1.15,.18,s*.55,.34,.36,.3,concrete)
   else wheel(o,1.1,s*.66,.32)
   wheel(o,-1.05,s*.66,.32)
 }
 if(stripped){
   // The hood pivots at the windscreen, leaving room to work on the belts.
   o.box(1.02,1.21,0,.95,.055,1.36,col,0,0,.96)
   o.box(.994,1.234,0,.79,.039,1.04,iron,0,0,.96)
   o.pole([1.4,.74,.51],[1.17,1.43,.51],.019,steel)
   o.box(1.15,.64,0,.68,.36,.91,iron)
 }else o.box(1.17,.81,0,.92,.1,1.38,col)
}
function woodpile(o,w,h=.9){
 o.solid(0,0,w,.6)
 const r=.15,rows=ceil(h/.27),n=ceil(w/.3)
 for(let j=0;j<rows;j++)for(let k=0;k<n-(j%2);k++)o.box(-w/2+r+(k+j%2*.5)*w/n,.13+j*.26,0,.25,.24,.6+.05*sin(k*3+j),[bark,wood,plank][(k+j*2)%3],0,0,k*.7+j)
}
function table(o,w,d=.7,h=.72,col=plank){
 o.solid(0,0,w,d)
 for(let k=0;k<3;k++)o.box(0,h,(k-1)*d/3,w,.06,d/3*.95,k%2?col:wood)
 for(const a of [-1,1])for(const b of [-1,1])o.box(a*(w/2-.1),h/2,b*(d/2-.08),.08,h,.08,old)
}
const bench=(o,w)=>{o.box(0,.32,0,w,.07,.28,plank);for(const s of [-1,1])o.box(s*(w/2-.15),.15,0,.08,.3,.24,old)}
function fire(o,r=.5,pot=true){
 o.solid(0,0,2*r,2*r)
 if(!o.prop('stone_fire_pit',0,.01,0,.2,.74))for(let k=0;k<9;k++)o.blob(r*sin(k*.698),.08,r*cos(k*.698),.15,.13,.15,6,3,k%2?concrete:steel)
 o.cone(0,0,0,r*.8,r*.5,.05,10,ash)
 for(let k=0;k<4;k++)o.box(0,.1,0,.1,.1,r*1.3,k%2?bark:ash,.12,k*.8)
 if(pot){for(let k=0;k<3;k++)o.pole([r*1.1*sin(k*2.1),0,r*1.1*cos(k*2.1)],[0,1.35,0],.045,iron);o.pole([0,1.3,0],[0,.75,0],.02,iron);if(!o.prop('pot_enamel_01',0,.43,0,-.31,1.8))o.cone(0,.44,0,.16,.23,.3,10,iron)}
}
function rows(o,w,d,n){
 o.solid(0,0,w,d)
 for(let k=0;k<n;k++){
   const u=-w/2+(k+.5)*w/n
   o.box(u,.07,0,w/n*.66,.16,d,soil)
   for(let j=0;j<d/.36;j++)for(let q=0;q<5;q++){
     const a=q*2.4+j+k,v=-d/2+.2+j*.36,h=.16+.08*sin(j*3+k)
     o.quad([u,.14,v],[u+.14*sin(a),.15+h*.7,v+.14*cos(a)],[u+.21*sin(a+.4),.15+h,v+.21*cos(a+.4)],[u+.12*sin(a+1),.15+h*.8,v+.12*cos(a+1)],q%2?greens:[104,132,66])
   }
 }
}
function tank(o,h=1.5){
 o.solid(0,0,1.2,1.2)
 for(const a of [-1,1])for(const b of [-1,1])o.pole([a*.5,0,b*.5],[a*.42,h,b*.42],.09,bark)
 o.pole([-.5,.1,.5],[.42,h,.42],.05,old);o.box(0,h,0,1.1,.09,1.1,plank)
 o.cone(0,h+.05,0,.5,.47,.95,12,blueTarp);o.cone(0,h+1,0,.5,.1,.16,12,steel);o.pole([0,h+.1,.5],[0,.55,.56],.045,steel)
 if(!o.prop('wooden_bucket_01',0,.015,.6,.4,.76))o.cone(0,0,.6,.17,.2,.3,9,tin)
}
// Platform height is the height of the sentry's boots.
function tower(o,h,cols){
 o.solid(0,0,1.7,1.7)
 for(const a of [-1,1])for(const b of [-1,1])o.pole([a*.78,0,b*.78],[a*.62,h+1.9,b*.62],.12,bark)
 for(const s of [-1,1]){o.pole([-.74,.3,s*.74],[.66,h-.2,s*.66],.06,wood);o.pole([s*.74,.3,.74],[s*.66,h-.2,-.66],.06,wood)}
 for(let k=0;k<5;k++)o.box(-.6+k*.3,h-.04,0,.28,.08,1.5,plank)
 for(const s of [-1,1]){sheets(o,0,h+.34,s*.68,1.4,.62,.04,cols);o.box(s*.68,h+.34,0,.04,.6,1.3,cols[0])}
 sheets(o,0,h+1.98,0,1.9,.05,1.9,cols,.12)
 for(const s of [-1,1])o.pole([s*.2,0,1],[s*.2,h+.3,.74],.05,bark)
 for(let k=0;k<h/.3;k++)o.box(0,.25+k*.3,1-.26*(.25+k*.3)/(h+.3),.44,.05,.05,wood)
}
function drum(o,col=rust){
 o.solid(0,0,.64,.64)
 if(o.prop('barrel_03',0,.012))return
 o.cone(0,0,0,.31,.31,.93,12,col)
 for(const h of [.08,.4,.86])o.cone(0,h,0,.32,.32,.04,12,iron)
}
function school(o){
 o.solid(0,0,5,2.1)
 const wall=[161,133,114],trim=[74,87,74]
 // A deep reveal with old shutters, missing panes and a boarded end window.
 o.box(0,1.13,-.12,5,2.26,1.86,wall)
 o.box(0,.15,0,5.06,.3,2.13,concrete)
 o.box(0,2.09,.93,5,.34,.24,wall)
 for(const [x,w] of [[-2.28,.44],[-.86,.46],[.84,.36],[2.32,.36]])o.box(x,1.1,.93,w,2.2,.24,wall)
 o.box(-1.57,1,.825,.98,1.93,.04,ash)
 for(let j=0;j<6;j++)o.box(-2+j*.15,.98,.86,.146,1.87,.055,j%2?old:wood)
 o.box(-1.26,.92,.9,.06,.06,.07,steel)
 for(const x of [0,1.59]){
   o.box(x,.49,.93,1.3,.8,.24,wall)
   o.box(x,.86,1.03,1.4,.095,.23,concrete)
   o.box(x,1.4,.86,1.18,1,.05,[32,41,42])
   for(let k=-1;k<=1;k++)for(const j of [-1,1]){
     if(k+j!==2)o.box(x+.37*k,1.4+j*.22,.89,.35,.41,.025,pane)
   }
   for(const k of [-1.5,-.5,.5,1.5])o.box(x+k*.37,1.4,.92,.046,1,.085,trim)
   for(const y of [.93,1.4,1.87])o.box(x,y,.93,1.2,.049,.09,trim)
   if(x)for(const j of [0,1])o.box(x,1.19+j*.33,1.08,1.53,.15,.055,j?wood:old,0,0,j?.19:-.08)
 }
 for(const s of [-1,1]){
   const pitch=s*.49
   sheets(o,0,2.55,s*.64,5.48,.085,1.52,[rust,[109,58,39],faded],pitch)
   for(const x of [-2.45,-1.6,-.6,.4,1.4,2.45])o.box(x,2.45,s*.64,.09,.13,1.52,old,pitch)
   o.box(0,2.12,s*1.28,5.46,.15,.1,bark)
   o.quad([s*2.48,2.22,-1.05],[s*2.48,2.82,0],[s*2.48,2.22,1.05],[s*2.48,2.18,0],wall)
 }
 o.box(0,2.92,0,5.5,.12,.17,rust)
 o.prop('wooden_ladder_02',.37,.02,1.48,-.2,.89)
 o.prop('compost_bag_02',2.04,.02,1.41,-.41)
}
function kitchen(f){
 school(f(3.86,-3.32))
 tarp(f(-2.59,-3.04),3.51,2.38,2.65,canvas)
 fire(f(-2.65,-2.61),.52)
 const k=f(-2.88,-3.88)
 table(k,2,.57);k.prop('pot_enamel_01',-.59,.76,0,.24,1.32);k.prop('wicker_basket_01',.26,.76,0,.5,1.44)
 const t=f(0,-1.13)
 if(t.prop('wooden_picnic_table',0,.015,0,PI/2,1.02))t.solid(0,0,3.1,.8)
 else{table(t,3.1,.8);for(const z of [-.29,-1.97])bench(f(0,z),3.05)}
 for(let j=0;j<6;j++)t.cone(-1.2+j*.47,.773,.18*(j%2?1:-1),.05,.1,.07,8,j%3?white:tin)
 t.prop('wicker_basket_01',-.25,.78,-.01,0,1.05)
 rows(f(-5.61,.46),1.84,2.12,4);tank(f(-5.52,-3.25),1.33)
 const b=f(5.32,.92,.19)
 b.solid(0,0,1.84,.14);b.box(0,1,0,1.8,.97,.1,wood);b.box(0,1,-.06,1.68,.86,.04,[36,50,42])
 for(const s of [-1,1])b.pole([s*.78,0,0],[s*.78,1.56,0],.07,wood)
 for(let j=0;j<22;j++)b.box(.62-(j%8)*.16,1.26-.19*Math.floor(j/8),-.088,.06,.045+.09*sin(j*3)**2,.01,white,0,0,sin(j)*.6)
 const r=f(-3.32,2.22);r.solid(0,0,2.45,.26)
 for(const s of [-1,1])r.pole([1.2*s,0,0],[1.2*s,1.97,0],.05,bark)
 for(let j=0;j<6;j++){
   const u=-1.2+j*.4,y=1.9-.17*sin(PI*j/6),v=1.9-.17*sin(PI*(j+1)/6)
   r.pole([u,y,0],[u+.4,v,0],.019,rope)
   r.quad([u+.04,y,0],[u+.36,v,0],[u+.35,v-.68,.06],[u+.02,y-.59,.04],[olive,white,blueTarp,faded][j%4])
 }
 woodpile(f(-4.27,-3.04,PI/2),1.64)
 drum(f(6.2,-.27),blueTarp)
 const s=f(.26,-3.83,-.1);s.solid(0,0,1.5,.85)
 s.prop('wooden_crate_02',.03,.01,0,PI/2);s.prop('wooden_crate_02',.1,.47,.04,1.36,.86)
 s.prop('compost_bag_02',-.71,.01,.16)
 f(-5.37,-1.88).prop('wooden_bucket_01')
}
function garage(f){
 tower(f(-5.8,-3.32),2.64,[rust,tin,iron]);tower(f(5.03,-3.54),2.64,[rust,iron,tin])
 const b=f(-2.39,-3.83);bus(b,4.8,[145,100,52])
 for(const s of [-1,1]){
   for(const y of [.56,1.23,2.08])b.box(0,y,s*.94,4.89,.06,.04,iron)
   for(const u of [-1.2,0,1.2])b.box(u,.86,s*.94,.021,.65,.04,old)
   for(const j of [0,1])b.box(-1.5,1.58+j*.32,s*.96,1.62,.14,.04,wood,0,0,j?.23:-.08)
   b.box(s*2.42,.5,0,.17,.2,1.96,steel)
   for(const k of [-1,1])b.box(s*2.47,.81,k*.71,.08,.19,.25,s>0?white:red)
 }
 const c=f(2.24,-3.97);c.solid(0,0,3.51,1.6)
 c.box(0,1.03,0,3.51,2.06,1.6,rust)
 for(let j=0;j<22;j++)c.box(-1.66+j*.157,1,.82,.056,1.93,.06,j%3?rust:old)
 for(const y of [.1,2])c.box(0,y,.83,3.58,.1,.1,iron)
 tarp(f(2.71,-2.07),3.8,2.18,2.81,[84,97,79],.46)
 const wreck=f(2.67,-2.04);car(wreck,[106,128,122],true)
 for(const s of [-1,1]){
   wreck.box(0,.44,.72*s,3.28,.085,.076,iron)
   wreck.box(1.61,.44,s*.61,.17,.12,.27,steel)
   wreck.box(1.65,.63,s*.53,.07,.16,.24,white)
 }
 wreck.box(1.65,.62,0,.05,.22,.73,iron)
 for(let j=0;j<6;j++)wreck.box(1.24,.856,-.31+j*.12,.37,.106,.06,steel)
 for(let j=0;j<5;j++)wreck.box(1.686,.525+j*.052,0,.026,.018,.71,steel)
 const t=f(-.75,-1.96);table(t,2.24,.75,.79,wood)
 t.prop('old_drill_press',-.68,.83,0,.32,.94);t.prop('metal_toolbox',.69,.83,.04,.2,1.2)
 const cart=f(-2.64,-1.96,-.14);cart.solid(0,0,1.29,.76);cart.prop('tool_cart')
 drum(f(-3.87,-.28));drum(f(-6.44,-1.52,.62));drum(f(-5.69,-1.38,.26));drum(f(6.03,-.92,-.42))
 const wheels=f(-5.36,2.79);wheels.solid(0,0,1.69,.73)
 for(let j=0;j<5;j++)wheels.prop('old_tyre',-.62+j*.31,.01,0,PI/2+.04*sin(j),1.11)
 const fuel=f(5.98,.23);fuel.solid(0,0,.72,.72)
 for(let j=0;j<3;j++)fuel.prop('metal_jerrycan',0,.016,-.25+j*.24,.16)
 car(f(4.1,1.75),faded)
 const p=f(-6.36,1.18,0);p.solid(0,0,.64,1.2)
 for(const y of [.01,.47])p.prop('wooden_crate_02',0,y,0,.03)
 p.prop('metal_toolbox',0,.94,.11)
}
// [x, z, heading, platform height, seated].
export const yards={
 0:{build:kitchen,light:[1.25,-2.43],hearth:[-2.65,-2.61],beds:5,
   lane:[[-1.66,-2.72],[-1.96,-1.64],[-2.35,.51],[0,.74],[3.35,.44],[4.21,-.69]],
   work:[[-2.65,-1.72,PI],[-1.79,-2.56,-PI/2],[-4.24,-1.7,PI]],
   eat:[[-1,-.29,PI,0,true],[0,-.29,PI,0,true],[1,-.29,PI,0,true],[-.71,-1.97,0,0,true],[.71,-1.97,0,0,true]],
   learn:[[4.85,-.06,.41],[5.63,-.21,-.27],[4.17,.39,1.1]],
   grow:[[-4.36,.5,-PI/2],[-4.36,1.63,-1.95]],water:[[-5.48,-2.02,PI]],
   home:[[4.51,1.55,-.5],[-3.81,1.51,.1]],rest:[[2.21,-1.54,.3],[-3.55,-1.58,.54]],
   guard:[[-1.57,2.18,0],[1.45,2.24,0]],ward:[[3.47,-1.43,0],[4.28,-1.43,0]],store:[[.2,-2.64,PI]]},
 2:{build:garage,light:[-.73,-2.42],hearth:[-3.87,-.28],beds:10,
   lane:[[-4.9,-1.63],[-5.14,.4],[-4.08,1.14],[-2.65,.66],[0,.44],[2.73,.16],[5.12,.17]],
   eat:[[-4.83,-.31,1.55],[-4.26,.59,2.72],[-3.43,.58,-2.67],[-2.95,-.24,-1.61]],
   learn:[[.62,-.81,-2.62]],
   // Service the drill, chassis and engine. Load by the cart, tyres and spare car.
   work:[[-1.42,-1.1,PI],[2,-.78,PI],[3.93,-.78,PI],[-2.44,-1,PI],[3.14,.64,0],[-4.76,1.94,-.32],
     [4.53,.62,0],[-5.74,.43,-.7],[5.25,-.76,1.38]],
   stations:['hammer','hammer','hammer','box','box','box','lantern','lantern','lantern'],
   grow:[[-6.25,-.59,PI]],water:[[5.27,.83,2.28]],home:[[-2.16,2.61,.26],[-4.21,2.32,-1]],
   rest:[[-5.38,1.56,-1.78],[-1.83,.22,-1.76],[.68,1.34,2.47],[-3.14,2.47,-1.23]],
   guard:[[-5.8,-3.32,0,2.64],[5.03,-3.54,0,2.64],[-1.57,2.61,0],[1.57,2.58,0],[-1.85,1.35,.72],[-5.45,2.19,-.68],[-4.28,-2.13,1.94]],
   ward:[[-3.94,1.51,0],[-3.13,1.51,0]],store:[[-5.71,1.06,-1.43],[1.18,-.74,PI]]}
}
// Steel cages over amber glass, mounted above the gate and work tables.
function fixture(o,height){
 o.box(0,height/2,0,.08,height,.08,iron)
 o.box(0,height,.072,.148,.21,.135,[246,207,138])
 for(const y of [-.128,.12])o.box(0,height+y,.077,.22,.04,.213,iron)
 for(const x of [-.085,.085])o.box(x,height,.144,.02,.25,.023,steel)
 o.box(0,height,.152,.186,.019,.015,iron)
 o.box(0,height+.169,.071,.29,.045,.28,old,.13)
}
export function layYard(m,i,props){
 // The story bell and generator are placed separately in world.js.
 const y=yards[i],solid=[[1.982,1.397,.47,i?.35:.075,-.453]]
 const f=(x,z,a=0)=>frame(m,x,z,a,solid,props)
 y.build(f)
 for(const side of [-1,1])fixture(f(side*1.119,2.69),1.285)
 fixture(f(...y.light),1.491)
 y.solid=solid
}

// Project static triangles once. Red holds contact shade, green the softer roof shade.
export function campShade(meshes,w){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=w
 const ctx=canvas.getContext('2d'),paths=[new Path2D(),new Path2D()]
 for(const {positions:p,indices} of meshes)for(let k=0;k<indices.length;k+=3){
   const a=3*indices[k],b=3*indices[k+1],c=3*indices[k+2]
   if(Math.max(p[a+1],p[b+1],p[c+1])<.032)continue
   for(let j=0;j<2;j++){
     if(!j&&Math.min(p[a+1],p[b+1],p[c+1])>.62)continue
     const path=paths[j],x=i=>p[i]+.31*j*p[i+1],y=i=>p[i+2]-.19*j*p[i+1]
     if((x(b)-x(a))*(y(c)-y(a))<(x(c)-x(a))*(y(b)-y(a)))continue
     path.moveTo(x(a),y(a));path.lineTo(x(b),y(b));path.lineTo(x(c),y(c));path.closePath()
   }
 }
 ctx.fillStyle='white';ctx.fillRect(0,0,w,w);ctx.translate(w/2,w/2);ctx.scale(w/16,w/16)
 ctx.globalCompositeOperation='multiply'
 for(const [j,path] of paths.entries()){
   ctx.filter=`blur(${j?5:2}px)`;ctx.fillStyle=j?'magenta':'cyan';ctx.fill(path)
 }
 return canvas
}
