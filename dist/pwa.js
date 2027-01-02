// Installing and playing offline are independent. Safari, for instance,
// uses its Share sheet and never sends beforeinstallprompt.
export function installSteps(nav){
 const ua=nav.userAgent||''
 if(/iPhone|iPad|iPod/.test(ua)||nav.platform==='MacIntel'&&nav.maxTouchPoints>1)
   return ['Mở trang game trong Safari trên iPhone hoặc iPad.',
     'Chạm Chia sẻ, rồi chọn Thêm vào Màn hình chính.',
     'Bật Mở dưới dạng ứng dụng web nếu có, rồi chạm Thêm.']
 if(/Android/.test(ua))
   return ['Mở game trong Chrome, rồi chạm ⋮.',
     'Chọn Cài đặt và tạo lối tắt hoặc Thêm vào màn hình chính.',
     'Chạm Cài đặt và xác nhận.']
 if(/Macintosh/.test(ua)&&/Safari/.test(ua)&&!/Chrome|Edg/.test(ua))
   return ['Mở game trong Safari trên máy Mac.', 'Chọn Tệp → Thêm vào Dock, rồi chọn Thêm.']
 return ['Mở trang game trong Chrome hoặc Edge.',
   'Chọn biểu tượng cài ứng dụng trên thanh địa chỉ hoặc tìm Cài đặt trong trình đơn trình duyệt.',
   'Chọn Cài đặt để mở Last Survival trong cửa sổ riêng.']
}

export function setupPwa(win,changed){
 const nav=win.navigator
 let sw
 try{sw=nav.serviceWorker}catch{}
 const mode=win.matchMedia('(display-mode: standalone)')
 let deferred,installed=false,busy=false,registration,applying=false
 let offline='loading'
 function standalone(){return !!(mode.matches||nav.standalone)}
 function hasApp(){return installed||standalone()}
 win.addEventListener('beforeinstallprompt',event=>{
   if(hasApp())return
   event.preventDefault()
   deferred=event
   changed()
 })
 win.addEventListener('appinstalled',()=>{
   installed=true;deferred=null;changed()
 })
 mode.addEventListener?.('change',changed)
 async function install(){
   if(hasApp()||busy||!deferred)return
   const event=deferred
   deferred=null;busy=true
   try{
     // This must run in the original click, before any asynchronous work.
     const result=await event.prompt()
     const choice=await (event.userChoice||result)
     return installed?'installed':choice?.outcome
   }catch{return 'failed'}
   finally{busy=false;changed()}
 }

 // Reloading alone keeps the old release, so a page nobody has touched yet
 // moves to the new one by itself. Once play starts, only the button does.
 let touched=false
 for(const type of ['pointerdown','keydown'])win.addEventListener(type,()=>touched=true,{once:true,capture:true})
 const refresh=()=>{if(!touched&&registration.active)update()}
 function watch(worker){
   if(!worker)return
   worker.addEventListener('statechange',()=>{
     if(worker.state==='installed')refresh()
     if(worker.state==='activated')offline='ready'
     if(worker.state==='redundant'&&!registration.active)offline='failed'
     changed()
   })
 }
 async function prepare(){
   if(!sw||!win.isSecureContext){offline='unsupported';return}
   offline='loading'
   try{
     registration=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'})
     registration.addEventListener('updatefound',()=>watch(registration.installing))
     watch(registration.installing)
     watch(registration.waiting)
     refresh()
     if(registration.active?.state==='activated')offline='ready'
     else if(registration.active)watch(registration.active)
     else if(!registration.installing&&!registration.waiting)offline='failed'
   }catch{offline='failed'}
   changed()
 }
 sw?.addEventListener('controllerchange',()=>{
   offline='ready'
   if(applying){applying=false;win.location.reload()}
   else changed()
 })
 // Never interrupt a session for a new version.
 function update(){
   if(!registration?.waiting||applying)return
   applying=true
   registration.waiting.postMessage('activate')
 }
 prepare()
 win.addEventListener('online',()=>{if(offline==='failed')prepare()})
 return {
   install,update,prepare,
   get offline(){return offline},
   get hasUpdate(){return !!registration?.waiting&&!!registration.active},
   get installed(){return hasApp()},
   get canPrompt(){return !!deferred&&!hasApp()},
   get busy(){return busy}
 }
}
