import {reactive} from 'vue'
export const ops=reactive([[15,3200000,'Аренда'],[16,-900000,'Тепло'],[17,-2400000,'Ремонт'],[18,-450000,'Охрана'],[18,800000,'Аренда']].map(([date,amount,name],i)=>({_id:'demo'+i,date,cellIndex:i===2||i===3?1:i===4?2:0,amount,type:amount>0?'income':'expense',categoryId:{name},accountId:'a'})))
export const useMainStore=()=>({currentTotalBalance:2100000,futureTotalBalance:2350000,currentAccountBalances:[{}],futureAccountBalances:[{}],projection:{rangeEndDate:new Date(2026,5,18)},accounts:[],categories:[],accountVisibilityMode:'all',getOperationsForDay:d=>String(d).startsWith('show')?sample.filter(x=>x.key===d):ops.filter(x=>x.date===+d),getPhantomOperations:()=>[],_isRetailWriteOff:()=>false,_isCreditIncome:()=>false,getOperationSubcategoryName:()=>'',allOperationsFlat:ops,isWorkspaceOwner:true})
export const usePermissions=()=>({isManager:{value:false},canEditOperation:()=>true})
export const useChatTransfer=()=>({operation(){}})

export const useTeamChatStore=()=>({me:{workspaceId:'demo',actorId:'sample'}})
export const teamError=()=>'',teamApi={get:async(_,config)=>({data:{asOf:'2026-06-14',forecastTo:config.params.to||'2026-06-18',wallets:[{id:'a',name:'Расчётный счёт',balance:2100000,futureBalance:ops.filter(x=>!config.params.to||'2026-06-'+x.date<=config.params.to).reduce((a,x)=>a+x.amount,2100000)}]}})}
export {useOperationSearchFocus} from '@/composables/useOperationSearchFocus'

export const sample=reactive([])
