// Conservative 2D footprint collisions for the illustrated world; no changes to saves.
function overlap(p,o,r){const w=Math.max(.01,o.width*.5+r),d=Math.max(.01,o.depth*.5+r),x=Math.abs(p.x-o.x),z=Math.abs(p.z-o.z);if(o.shape==='ellipse')return 1-Math.hypot(x/w,z/d);return Math.min(w-x,d-z)}
// Allow exiting an existing overlap (old saves or spawned NPCs), but never moving deeper.
export function resolveFootprintStep(from,to,obstacles,radius=.28){
 const blocked=p=>obstacles.some(o=>{const next=overlap(p,o,radius);if(next<=0)return false;const before=overlap(from,o,radius);return before<=0||next>before+1e-5});
 if(!blocked(to))return to;
 const xOnly={x:to.x,z:from.z},zOnly={x:from.x,z:to.z};const canX=!blocked(xOnly),canZ=!blocked(zOnly);
 if(canX&&canZ)return Math.abs(to.x-from.x)>=Math.abs(to.z-from.z)?xOnly:zOnly;
 if(canX)return xOnly;if(canZ)return zOnly;return {...from};
}
