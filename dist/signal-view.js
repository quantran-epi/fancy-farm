import {channels} from './radio.js'
import {actionTime,incident,replyWindow} from './incidents.js'
import {fieldRole} from './camp-scene.js'

export function signalCard(e){
 const status=e.stage==='ask'?'Chờ góp ý':e.stage==='work'?'Đang phối hợp':'Đã có tin'
 return '<button class="signalCard" data-a="signal"><span aria-hidden="true">📻</span><span>'+
    '<small>'+channels[e.lead].name+' + '+channels[e.other].name+'</small><strong>'+e.title+
    '</strong></span><b>'+status+' ›</b></button>'
}
export function signalPanel(e,i,t,cut,btn){
 const {stage,lead,other,slot,replied,branches,branch}=e
 const ask=stage==='ask',done=stage==='done',target=i===lead?other:lead
 const status=ask?(cut?'Radio mất điện · Chỉ xem':'Góp ý qua radio'):done?'Đã xong':replied?'Minh đã báo':'Hai trại tự chọn'
 const heading='<span class="signalMeta">'+channels[i].name+' · '+status+'</span>'+e.title
 const doing=index=>channels[index].name+' đang '+fieldRole(e,index,t).label.toLowerCase()+'.'
 const info=ask?channels[lead].speaker+' · “'+e.prompt+'”':done?branch[3]:
   doing(i)+' '+doing(target)
 const bar='<div class="signalTimer"><span><i id="signalFill"></i></span><b id="signalTime"></b></div>'
 const choices=ask&&!cut?branches.map(([name],k)=>btn(name,'replySignal-'+slot+'-'+k,k?'alt':'')).join(''):''
 const actions=choices+btn('Xem '+channels[target].name,'signalLook-'+target,'quiet')+btn('Về vườn','leave','quiet')
 return [heading,info+bar,actions]
}
export function signalClock(e,t){
 const [until,length,prefix]=e.stage==='ask'?[e.deadline,replyWindow,'Tự chọn sau ']:
   e.stage==='work'?[e.at+actionTime,actionTime,'Còn ']:[e.end,e.end-e.at-actionTime,'Tin mới sau ']
 return {percent:Math.max(0,Math.min(100,100*(until-t)/length)),text:prefix+Math.max(0,Math.ceil((until-t)/1000))+' giây'}
}
export function signalFor(g,i,t){
 const e=incident(g,t)
 return e.lead===i||e.other===i?signalCard(e):''
}
