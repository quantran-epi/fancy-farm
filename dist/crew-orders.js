import {coverage,guards} from './watch.js'
import {bodyguardPost} from './household.js'
import {stewardPost} from './intercom.js'
import {chefId} from './chef.js'

export function crewGroups(g,t){
 const {posts,patrols}=coverage(g.guard,t)
 return [['Trong nhà',[bodyguardPost,stewardPost,chefId]],['Chòi gác',posts],['Tuần chó',patrols],
   ['Đang nghỉ ca',guards.filter(i=>!posts.includes(i)&&!patrols.includes(i))]]
}
