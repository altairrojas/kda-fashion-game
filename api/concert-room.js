import {getCache} from '@vercel/functions';
import {roomRequest} from '../lib/concert-room.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store, private');
 res.setHeader('Referrer-Policy','no-referrer');
 if(req.method==='GET')return res.status(200).json({service:'kda-private-concert',mode:'temporary'});
 if(req.method!=='POST')return res.status(405).json({error:'Método no permitido.'});
 // Same-origin browser requests only; invitations and credentials stay in POST bodies and URL fragments.
 if(req.headers.origin&&req.headers.origin!=='https://'+req.headers.host&&req.headers.origin!=='http://'+req.headers.host)return res.status(403).json({error:'Origen no permitido.'});
 try{
  if(Number(req.headers['content-length']||0)>4096)return res.status(413).json({error:'Solicitud demasiado grande.'});
  const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
  const result=await roomRequest(getCache({namespace:'kda-concert-v1'}),body);
  return res.status(result.status).json(result.body);
 }catch{return res.status(503).json({error:'La sala no está disponible ahora. Puedes tocar en solitario.'})}
}
