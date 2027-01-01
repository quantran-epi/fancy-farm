import {positions} from './visit.js'
// A local screen lock, not account authentication. Never put the key or the choice in a save.
const storageKey='nang-private-lock'
export async function unlock(password,storage=localStorage,setup=false,signal){
 if(typeof password!=='string'||password.trim().length<8||password.length>128)return false
 const old=storage.getItem(storageKey)
 if(setup!==(old===null))return false
 const salt=old===null?crypto.getRandomValues(new Uint8Array(16)):Uint8Array.from(atob(old.split('.')[0]),c=>c.charCodeAt(0))
 if(salt.length!==16)return false
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits'])
 const digest=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},key,256)
 const token=btoa(String.fromCharCode(...salt))+'.'+btoa(String.fromCharCode(...new Uint8Array(digest)))
 if(signal?.aborted||storage.getItem(storageKey)!==old)return false
 if(setup)storage.setItem(storageKey,token)
 return storage.getItem(storageKey)===token
}
export function privateMenu({prepare,invite,status,select,steer,gaze,finish,climax}){
 if(document.querySelector('#privateRoom'))return
 const box=document.createElement('dialog')
 box.id='privateRoom'
 box.setAttribute('aria-labelledby','privateTitle')
 document.body.append(box)
 let timer,meeting,locked=false,arrived=false,chosen
 let depth=0,side=0,drag=null,pad,look,down=false,meter
 const session=new AbortController()
 const stop=()=>{
   if(session.signal.aborted)return
   session.abort()
   clearInterval(timer)
   if(meeting)finish(meeting)
   document.body.classList.remove('inVisit','visitLocked')
   box.close();box.remove()
 }
 box.oncancel=e=>{e.preventDefault();stop()}
 box.onclose=stop
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden||locked)return
   if(!meeting)return stop()
   locked=true;drag=pad=null
   document.body.classList.add('visitLocked')
   box.className=''
   screen()
 },{signal:session.signal})
 window.addEventListener('pagehide',stop,{signal:session.signal})
 box.onkeydown=e=>{
   e.stopPropagation()
   if(!chosen||locked||e.ctrlKey||e.metaKey||e.altKey)return
   const axis={ArrowUp:[.1,0],ArrowDown:[-.1,0],ArrowLeft:[0,-.1],ArrowRight:[0,.1]}[e.key]
   if(!axis)return
   e.preventDefault()
   move(depth+axis[0],side+axis[1])
 }
 box.onkeyup=e=>e.stopPropagation()
 function page(title,text,actions=[],exit='Đóng'){
   box.innerHTML='<h2 id="privateTitle"></h2><p role="status"></p>'
   box.firstChild.textContent=title;box.lastChild.textContent=text
   for(const [label,action] of [...actions,[exit,stop]]){
     const button=document.createElement('button')
     button.type='button';button.className='btn'+(action===stop?' alt':'');button.textContent=label;button.onclick=action
     box.append(button)
   }
   box.querySelector('button').focus({preventScroll:true})
 }
 async function call(event){
   const button=event.currentTarget
   button.disabled=true
   box.querySelector('p').textContent='Đang chuẩn bị cảnh 3D…'
   try{await prepare()}
   catch{
     if(!session.signal.aborted)page('Chưa tải được mô hình','Kiểm tra kết nối và thử lại.',[['Thử lại',call]])
     return
   }
   if(session.signal.aborted||document.hidden)return
   const result=invite()
   if(typeof result==='string')return page('Chưa thể gặp',result,[['Thử lại',call]])
   meeting=result
   document.body.classList.add('inVisit')
   controls()
   timer=setInterval(()=>{
     if(locked||document.hidden)return
     const state=status(meeting)
     if(!state)return stop()
     if(arrived)return updateMeter()
     if(state==='walking')return
     arrived=true
     controls()
   },150)
 }
 function controls(){
   box.className='liveVisit'
   if(!arrived)return page('Đang gặp Mai','',[],'Hủy lời mời')
   box.classList.add('options')
   if(chosen)box.classList.add('steering')
   page('Minh và Mai',chosen?'Kéo lên xuống hoặc dùng phím mũi tên':'“Lão đại, em muốn ở bên anh.”',
     positions.map(([mode,label])=>[label,()=>scene(mode)]),'Dừng')
   positions.forEach(([mode],i)=>{
     const button=box.querySelectorAll('button')[i]
     button.dataset.pose=mode
     button.setAttribute('aria-pressed',mode===chosen)
   })
   const bar=document.createElement('section')
   bar.className='visitBar'
   bar.append(...box.childNodes)
   pad=document.createElement('div')
   pad.className='visitPad'
   pad.setAttribute('role','slider')
   pad.setAttribute('aria-orientation','vertical')
   pad.setAttribute('aria-label','Kéo lên xuống để di chuyển, kéo ngang để nghiêng')
   pad.setAttribute('aria-valuemin',-100)
   pad.setAttribute('aria-valuemax',100)
   pad.onpointerdown=e=>{
     if(!chosen||locked||e.button!==0||drag)return
     pad.setPointerCapture(e.pointerId)
     drag={id:e.pointerId,x:e.clientX,y:e.clientY}
   }
   pad.onpointermove=e=>{
     if(e.pointerId!==drag?.id)return
     const span=Math.min(170,pad.clientHeight*.34)
     move(depth+(drag.y-e.clientY)/span,side+(e.clientX-drag.x)/Math.min(165,pad.clientWidth*.38))
     drag.x=e.clientX;drag.y=e.clientY
   }
   pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{
     if(drag?.id===e.pointerId)drag=null
   }
   look=document.createElement('button')
   look.type='button'
   look.className='visitLook'
   look.onclick=()=>{
     if(!chosen||locked||!gaze(meeting,!down))return
     down=!down
     feedback()
   }
   // One meter, no autoplay: it only reads how much work has been done.
   meter=document.createElement('div')
   meter.className='visitHeat'
   meter.setAttribute('role','meter')
   meter.setAttribute('aria-label','Mức kích thích')
   meter.setAttribute('aria-valuemin',0)
   meter.setAttribute('aria-valuemax',100)
   meter.hidden=true
   box.append(pad,meter,bar,look)
   feedback()
   const current=bar.querySelector('[aria-pressed=true]')||bar.querySelector('button')
   current.focus({preventScroll:true})
 }
 function move(d,x){
   if(!chosen||locked||!steer(meeting,d,x))return
   depth=Math.max(-1,Math.min(1,d))
   side=Math.max(-1,Math.min(1,x))
   const hint=box.querySelector('p')
   if(hint.textContent)hint.textContent=''
   feedback()
 }
 function feedback(){
   look.hidden=!chosen
   look.textContent=down?'Nhìn lên':'Nhìn xuống'
   pad.tabIndex=chosen?0:-1
   pad.setAttribute('aria-disabled',!chosen)
   pad.setAttribute('aria-valuenow',Math.round(depth*100))
   pad.style.setProperty('--depth',50-46*depth+'%')
   updateMeter()
 }
 function updateMeter(){
   const state=chosen&&climax?.(meeting)
   if(state){
     const pct=Math.round(state.level*100)
     meter.style.setProperty('--heat',pct+'%')
     meter.setAttribute('aria-valuenow',pct)
     meter.classList.toggle('spent',state.spent)
     meter.dataset.label=state.spent?(pct===100?'Xuất tinh':'Hồi phục'):'Minh · '+pct+'%'
     meter.setAttribute('aria-valuetext',meter.dataset.label)
     meter.hidden=false
   }else meter.hidden=true
 }
 function scene(key){
   if(locked||key===chosen||!select(meeting,key))return
   if(!chosen){
     box.querySelector('p').textContent='Kéo lên xuống hoặc dùng phím mũi tên'
     pad.animate?.([{background:'#23131f00'},{background:'#23131f',offset:.30},
       {background:'#23131f',offset:.56},{background:'#23131f00'}],{duration:820})
   }
   chosen=key
   box.classList.add('steering')
   feedback()
   for(const b of box.querySelectorAll('[data-pose]'))b.setAttribute('aria-pressed',b.dataset.pose===key)
 }
 function screen(){
   let setup
   try{setup=localStorage.getItem(storageKey)===null}catch{page('Không thể mở','Cần cho phép lưu cục bộ.',[],meeting?'Dừng':'Đóng');return}
   if(setup&&meeting)return stop()
   page('Riêng tư',setup?'Đặt mật khẩu riêng cho trò chơi trên thiết bị này, ít nhất 8 ký tự. Không dùng mật khẩu tài khoản khác.':'Nhập mật khẩu trò chơi trên thiết bị này.',[],meeting?'Dừng':'Đóng')
   const form=document.createElement('form')
   form.innerHTML='<label>Mật khẩu<input type="password" required minlength="8" maxlength="128" autocomplete="off"></label>'+(setup?'<label>Nhập lại mật khẩu<input type="password" required maxlength="128" autocomplete="off"></label>':'')+'<button class="btn">'+(setup?'Đặt mật khẩu':'Mở khóa')+'</button>'
   form.onsubmit=async e=>{
     e.preventDefault()
     const error=box.querySelector('p'),pass=form.elements[0].value
     if(setup&&pass!==form.elements[1].value){error.textContent='Hai mật khẩu chưa khớp.';return}
     if(form.lastChild.disabled)return
     form.lastChild.disabled=true;form.reset()
     try{
       const ok=await unlock(pass,localStorage,setup,session.signal)
       if(!box.open||document.hidden||!form.isConnected)return
       if(!ok){error.textContent=setup?'Dùng ít nhất 8 ký tự, không tính khoảng trắng ở hai đầu.':'Mật khẩu chưa đúng.';return}
       if(meeting){
         locked=false
         document.body.classList.remove('visitLocked')
         return controls()
       }
       page('Cuộc hẹn riêng · 18+','Minh và Mai đều trưởng thành và tự nguyện. Chỉ khi chọn tư thế, bạn mới xem cảnh khỏa thân và quan hệ bằng đồ họa 3D. Bạn có thể dừng bất cứ lúc nào.',[['Tôi đủ 18 tuổi · Mời Mai',call]])
     }catch{error.textContent='Không thể mở khóa. Cần HTTPS và quyền lưu cục bộ.'}
     finally{form.lastChild.disabled=false}
   }
   box.lastChild.before(form);form.elements[0].focus()
 }
 screen()
 box.showModal()
}
