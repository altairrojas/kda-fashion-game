import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const TTL=1800;
const token=()=>randomBytes(24).toString('hex');
const hash=s=>createHash('sha256').update(s).digest('hex');
const valid=s=>typeof s==='string'&&/^[a-f0-9]{48}$/.test(s);
const equals=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const boundedInt=(v,min,max,fallback)=>Number.isInteger(v)&&v>=min&&v<=max?v:fallback;
function look(v){
 const idol=boundedInt(v?.idol,0,3,2),style=boundedInt(v?.style,0,4,3);
 return {idol,style:style===4&&![1,2].includes(idol)?3:style,score:boundedInt(v?.score,0,16,0),cheer:boundedInt(v?.cheer,0,3,0),round:typeof v?.round==='string'&&/^[a-f0-9]{48}$/.test(v.round)?v.round:''};
}
const failure=(status,error)=>({status,body:{error}});
const success=body=>({status:200,body});
export async function roomRequest(cache,body,now=Date.now()){
 if(!body||typeof body!=='object'||Array.isArray(body))return failure(400,'Solicitud inválida.');
 const action=body.action;
 if(action==='create'){
  const id=token(),host=token(),invite=token(),expires=now+TTL*1000;
  await cache.set('room:'+id,{host:hash(host),invite:hash(invite),expires},{ttl:TTL});
  await cache.set(id+':control',{accepted:null,round:null,closed:false},{ttl:TTL});
  await cache.set(id+':host',{...look(body.look),seen:now},{ttl:TTL});
  return success({id,host,invite,expires,role:'host',serverNow:now});
 }
 if(!valid(body.id)||!valid(body.token)||!['join','poll','approve','start','leave'].includes(action))return failure(400,'Enlace inválido.');
 const id=body.id,room=await cache.get('room:'+id);
 if(!room||room.expires<=now)return failure(410,'La sala terminó. Crea otra invitación.');
 const secret=hash(body.token),host=equals(secret,room.host),guest=equals(secret,room.invite);
 if(!host&&!guest)return failure(403,'No tienes acceso a esta sala.');
 if(guest&&!valid(body.member))return failure(400,'Invitación inválida.');
 const member=guest?hash(body.member):null,remaining=Math.max(1,Math.ceil((room.expires-now)/1000));
 const put=(key,value)=>cache.set(id+':'+key,value,{ttl:remaining});
 const control=await cache.get(id+':control');
 if(!control||control.closed)return failure(410,'La sala se cerró.');
 let pending=await cache.get(id+':pending');
 if(action==='join'){
  if(!guest)return failure(403,'Solo el invitado puede solicitar entrada.');
  if(control.accepted&&!equals(control.accepted,member))return failure(409,'Esta sala ya tiene un invitado.');
  if(!control.accepted&&pending&&pending.seen>now-30000&&!equals(pending.member,member))return failure(409,'Ya hay una solicitud pendiente.');
  pending={member,seen:now,look:look(body.look)};await put('pending',pending);
  await put('guest:'+member,{...look(body.look),seen:now});
 }
 if(action==='approve'){
  if(!host)return failure(403,'Solo la anfitriona puede aceptar.');
  if(!pending||pending.seen<now-30000||control.accepted||typeof body.pending!=='string'||!equals(pending.member,body.pending))return failure(409,'La solicitud cambió o expiró.');
  control.accepted=pending.member;await put('control',control);
 }
 if(action==='start'){
  if(!host||!control.accepted)return failure(403,'Acepta primero a tu invitado.');
  const other=await cache.get(id+':guest:'+control.accepted);
  if(!other||other.seen<now-20000)return failure(409,'Tu invitado no está conectado.');
  if(control.round&&now<control.round.start+23000)return failure(409,'El concierto sigue en marcha.');
  control.round={id:token(),start:now+6500,theme:body.theme==='rose'?'rose':'neon'};await put('control',control);
 }
 if(action==='leave'){
  if(host){control.closed=true;await put('control',control)}
  else if(equals(control.accepted,member)){await put('guest:'+member,{...look(body.look),seen:0});}
  else if(pending&&equals(pending.member,member))await put('pending',{...pending,seen:0});
  return success({left:true});
 }
 if(guest&&!equals(control.accepted,member)){
  if(!pending||!equals(pending.member,member))return failure(409,'Solicita otra invitación.');
  if(now-pending.seen>10000){pending.seen=now;await put('pending',pending)}
  return success({role:'guest',waiting:true,expires:room.expires,serverNow:now});
 }
 const key=host?'host':'guest:'+member,prev=await cache.get(id+':'+key);
 const next={...look(body.look),seen:now};
 // A room exchanges limited game values only, not free text, identifiers, voice, or contacts.
 if(!prev||now-prev.seen>=10000||['idol','style','score','cheer','round'].some(k=>next[k]!==prev[k]))await put(key,next);
 const partner=host?(control.accepted?await cache.get(id+':guest:'+control.accepted):null):await cache.get(id+':host');
 const active=!!partner&&partner.seen>=now-20000;
 return success({role:host?'host':'guest',expires:room.expires,serverNow:now,accepted:!!control.accepted,connected:active,partner:active?look(partner):null,round:control.round,pending:host&&!control.accepted&&pending&&pending.seen>=now-30000?{id:pending.member,look:pending.look}:null});
}
