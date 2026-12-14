export const accessTypes=['publico','pago','privado','autorizacao','desconhecido'];
export const suitability=['sim','nao','desconhecido'];
export const initialExplorerAccess={difficulty:null,access:'desconhecido',children:'desconhecido',elderly:'desconhecido',wheelchair:'desconhecido',hoursType:'desconhecido',hours:'',directions:'',confirmed:false};
export function validateExplorerAccess(value,{publish=false}={}){
 if(!value||!Number.isInteger(value.difficulty)||value.difficulty<1||value.difficulty>5)throw new Error('Informe a dificuldade de acesso.');
 if(!accessTypes.includes(value.access))throw new Error('Informe o tipo de acesso.');
 for(const key of ['children','elderly','wheelchair'])if(!suitability.includes(value[key]))throw new Error('Informe as condições de acessibilidade.');
 if(!['livre','restrito','desconhecido'].includes(value.hoursType))throw new Error('Informe a condição de horário.');
 const hours=String(value.hours||'').trim(),directions=String(value.directions||'').trim();
 if(value.hoursType==='restrito'&&!hours)throw new Error('Informe os horários de funcionamento.');
 if(hours.length>300||directions.length>1000)throw new Error('Reduza o tamanho das orientações.');
 if(publish&&(!['publico','pago'].includes(value.access)||value.confirmed!==true))throw new Error('Compartilhe somente locais de acesso público confirmado.');
 return {difficulty:value.difficulty,access:value.access,children:value.children,elderly:value.elderly,wheelchair:value.wheelchair,hoursType:value.hoursType,hours:value.hoursType==='restrito'?hours:'',directions,confirmed:value.confirmed===true};
}
