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
export function privateMenu(invite,available,finish){
 if(document.querySelector('#privateRoom'))return
 const box=document.createElement('dialog')
 box.id='privateRoom';box.setAttribute('aria-labelledby','privateTitle')
 document.body.append(box)
 let timer,meeting
 const session=new AbortController()
 const stop=()=>{session.abort();box.close()}
 box.oncancel=stop
 const hide=()=>{if(document.hidden)stop()}
 document.addEventListener('visibilitychange',hide)
 box.onclose=()=>{
   clearInterval(timer);document.removeEventListener('visibilitychange',hide);box.remove()
   if(meeting)finish(meeting)
 }
 box.onkeydown=e=>e.stopPropagation()
 box.onkeyup=e=>e.stopPropagation()
 function page(title,text,actions=[]){
   box.innerHTML='<h2 id="privateTitle"></h2><p role="status"></p>'
   box.firstChild.textContent=title;box.lastChild.textContent=text
   for(const [label,action] of [...actions,['Đóng',stop]]){
     const button=document.createElement('button')
     button.type='button';button.className='btn'+(action===stop?' alt':'');button.textContent=label;button.onclick=action
     box.append(button)
   }
   box.querySelector('button').focus()
 }
 function call(){
   const result=invite()
   if(typeof result==='string')return page('Chưa thể gặp',result,[['Thử lại',call]])
   meeting=result
   page('Lời hẹn','Mai đang đến gặp Minh. Có thể đóng để hủy lời hẹn.')
   let arrived=false
   timer=setInterval(()=>{
     const state=available(meeting)
     if(!state)return stop()
     if(state==='walking'||arrived)return
     arrived=true
     page('Chỉ hai người','Mai: “Lão đại, em muốn ở bên lão đại. Cả hai đều có thể dừng bất cứ lúc nào nhé.”',[
       ['Quan hệ bằng miệng',()=>scene('Mai chủ động quỳ xuống trước Minh. Sau khi cả hai đồng ý, Mai âu yếm Minh bằng miệng.')],
       ['Tư thế từ phía sau',()=>scene('Mai chủ động chọn tư thế quỳ chống tay. Minh và Mai cùng đồng ý quan hệ từ phía sau.')]
     ])
   },300)
 }
 function scene(text){
   if(available(meeting)!=='here')return stop()
   box.classList.add('curtains')
   page('Khoảnh khắc riêng',text,[['Kết thúc',()=>page('Sau cuộc hẹn','Hai người ôm nhau một lúc rồi chào nhau.')]])
   box.lastChild.textContent='Dừng ngay'
 }
 let setup
 try{setup=localStorage.getItem(storageKey)===null}catch{page('Không thể mở','Cần cho phép lưu cục bộ.');box.showModal();return}
 page('Riêng tư',setup?'Đặt mật khẩu riêng cho trò chơi trên thiết bị này, ít nhất 8 ký tự. Không dùng mật khẩu tài khoản khác.':'Nhập mật khẩu trò chơi trên thiết bị này.')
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
     if(!box.open||document.hidden)return
     if(!ok){error.textContent=setup?'Dùng ít nhất 8 ký tự, không tính khoảng trắng ở hai đầu.':'Mật khẩu chưa đúng.';return}
     page('Cuộc hẹn riêng · 18+','Minh và Mai đều là người trưởng thành. Lời mời chỉ dành cho hai người, không phải mệnh lệnh. Cảnh riêng được kể bằng chữ.',[['Tôi đủ 18 tuổi · Mời Mai',call]])
   }catch{error.textContent='Không thể mở khóa. Cần HTTPS và quyền lưu cục bộ.'}
   finally{form.lastChild.disabled=false}
 }
 box.lastChild.before(form);box.showModal();form.elements[0].focus()
}
