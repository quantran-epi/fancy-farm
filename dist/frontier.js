// Permanent coordinates are separate from the group currently occupying them.
// Read static locations directly. The valley simulation itself depends on
// the district roster via valley-memory and residents during module startup.
import {sites,floor} from './highlands.js'
import {channels} from './radio.js'
import {parties} from './camp-people.js'
const additions=[
 ['Khăn Đỏ',-35,44,-2.17],['Chợ Đen',68,106,-1.21],['Bầy Sói',-81,-1,1.14],
 ['Làng Chài',41,98,-1.63],['Xưởng Máy',-59,102,-2.1]
]
const origins=[
 ['Cô Mận',5,'Bếp trường · hạt giống','Vườn rau và bếp củi'],
 ['Lâm',4,'Kiểm lâm · dược liệu','Lều dã ngoại và ống nhòm'],
 ['Chị Vy',18,'Bãi xe · chiếm kho','Súng trường, súng ngắn, xe bọc thép'],
 ['Bác sĩ Hà',9,'Trạm xá · chữa thương','Cáng cứu thương và thuốc'],
 ['Tuấn',3,'Tháp cứu hộ · trinh sát','Dây cứu hộ và linh kiện'],
 ['Tài Chột',25,'Bến cướp · chặn thuyền','Thuyền máy và súng trường'],
 ['Bà Bích',14,'Chợ rào kín · giữ thuốc','Xe tải hàng, súng ngắn và nhiên liệu'],
 ['Lão Vinh',12,'Trại lưu động · cướp hàng','Lều ngụy trang và súng săn'],
 ['Chú Hải',8,'Nhà sàn · đánh cá','Lưới, sọt cá và thuyền'],
 ['Thợ cả Lý',6,'Nhà xưởng · sửa xe','Xe kéo và bàn phụ tùng']
]
export const gangs=[2,5,6,7],civil=[0,1,3,4,8,9]
export const districts=origins.map(([leader,size,trade,gear],i)=>{
 const [name,x,z,y]=i<5?[channels[i].name,sites[i].x,sites[i].z,floor+sites[i].h]:additions[i-5]
 return {i,name,x,y,z,leader,size,trade,gear,hostile:gangs.includes(i)}
})
export function settlement(i,cycle=0){
 const d=districts[i]
 return {cycle,people:d.size,leader:d.leader,food:3*d.size,water:4*d.size,meds:i===3||i===6?15:5,
  ammo:d.hostile?d.size*14:0,spirit:70,trust:0,fear:0,injured:0}
}
export function newFrontier(t){
 return {last:t,visitAfter:t+16000,next:t+80000,groups:districts.map(({i})=>({...settlement(i),tended:t})),history:[]}
}
export const population=(g,i)=>g.frontier?.groups[i].people??parties[i]?.length??0
export function faction(g,i){
 const d=districts[i],s=g.frontier.groups[i]
 return d.name+(s.cycle?' · Đợt '+(s.cycle+1):'')
}
export const reserveFood=(g,i)=>g.outside?.runners[i]??g.frontier.groups[i]
export const availablePeople=(s,t)=>Math.max(0,s.people-(t<s.heal?s.injured:0)-(s.captive?1:0))
