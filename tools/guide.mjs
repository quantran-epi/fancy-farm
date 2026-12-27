// Regenerate the player tables from the same modules as the mobile game.
import {readFileSync,writeFileSync} from 'node:fs'
import {items,seeds,crafts,machines} from '../dist/farm.js'
import {DAY,remaining} from '../dist/climate.js'
import {flexibleFish} from '../dist/catalog.js'
import {species,fishIds,rarity} from '../dist/lake.js'
import {herds} from '../dist/herds.js'
import {meals} from '../dist/life.js'

const path=new URL('../README.md',import.meta.url)
const before=readFileSync(path,'utf8')
let guide=before
function insert(name,body){
 const start='<!-- '+name+' -->',end='<!-- /'+name+' -->'
 const a=guide.indexOf(start),b=guide.indexOf(end)
 if(a<0||b<a)throw Error('Missing section '+name)
 guide=guide.slice(0,a+start.length)+'\n\n'+body+'\n\n'+guide.slice(b)
}
const times=new Map()
for(const id of seeds){
 const [name,,days]=items[id],time=remaining(days*DAY)
 if(!times.has(time))times.set(time,[])
 times.get(time).push(name)
}
insert('crops',['| Thời gian đủ ẩm | Giống cây |','| --- | --- |',
 ...Array.from(times,([time,names])=>'| '+time+' | '+names.join(', ')+' |')].join('\n'))

insert('herds',['| Đàn | Ban đầu | Mỗi bữa | Mỗi đợt | Sinh hoặc nở | Lớn sau | Thịt mỗi con |','| --- | ---: | --- | --- | --- | --- | ---: |',
 ...herds.map(h=>'| '+[h.name,h.count,h.qty+' × ('+h.foods.map(id=>items[id][0]).join(' / ')+')',
   (h.item==null?'Ăn lại':items[h.item][0]+' × '+h.amount)+' sau '+remaining(h.hours*3600000),
   (h.hatch?'Ấp 1 trứng':'Sinh '+(h.litter??1)+' con')+' sau '+(h.hatch??h.birth)+' ngày',
   h.grow+' ngày',h.portions+' phần'].join(' | ')+' |')].join('\n'))

insert('fish',['| Loài | Dễ gặp | Độ hiếm | Món riêng |','| --- | --- | --- | --- |',
 ...fishIds.map(id=>{
   const [dish]=crafts.find(([dish,req])=>req[id]&&!flexibleFish.has(dish))
   return '| '+[species[id][0],species[id][2],rarity(id),items[dish][0]].join(' | ')+' |'
 })].join('\n'))

insert('recipes',machines.map(([name,,recipes])=>{
 const rows=recipes.map(i=>{
   const [dish,req,minutes]=crafts[i]
   const amounts=Object.entries(req).map(([key,n])=>{
     const ingredient=key==='9'&&flexibleFish.has(dish)?'Cá bất kỳ':items[key][0]
     return ingredient+' × '+n
   })
   return '| '+[items[dish][0],amounts.join(', '),minutes,meals[dish]??'Sơ chế'].join(' | ')+' |'
 })
 return ['<details>','<summary>'+name+' · '+rows.length+' công thức</summary>','',
   '| Thành phẩm | Nguyên liệu | Phút | Hồi no |','| --- | --- | ---: | ---: |',...rows,'','</details>'].join('\n')
}).join('\n\n'))

if(process.argv.includes('--check')){
 if(guide!==before)throw Error('Cập nhật bảng tra bằng lệnh node tools/guide.mjs')
}else if(guide!==before)writeFileSync(path,guide)
