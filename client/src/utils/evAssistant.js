// Pure deterministic rules; no network or AI calls.
export function getEVAssistantMessage({todayCount,goal,enabled=true,tone='reflexivo',date=new Date()}={}){
 if(!enabled||!Number.isInteger(todayCount)||todayCount<0||!Number.isInteger(goal)||goal<1)return null;
 const month=date.getMonth()+1,day=date.getDate();
 const remaining=Math.max(0,goal-todayCount);
 if(remaining===0)return {id:'goal',text:'Você atingiu sua meta de hoje. Observe como foi sua experiência.'};
 if(todayCount===0&&month===4&&day===12)return {id:'waldo',text:'Hoje é 12 de abril, data prevista para o Troféu Waldo Vieira.'};
 if(todayCount===0&&month===3&&day===21)return {id:'zefiro',text:'Hoje é 21 de março, data prevista para o Troféu Zéfiro.'};
 if(todayCount===0)return {id:'start',text:'Que tal iniciar sua prática de EV hoje?'};
 if(tone==='objetivo')return {id:'progress',text:'Você registrou '+todayCount+' de '+goal+' EVs hoje.'};
 if(todayCount>=goal/2)return {id:'half',text:'Você já atingiu pelo menos metade da sua meta. Continue no seu ritmo.'};
 return {id:'reflect',text:'Como você percebe a qualidade dos seus EVs de hoje?'};
}
