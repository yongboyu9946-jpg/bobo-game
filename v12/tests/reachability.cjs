/* Collision audit, independent of browser positioning shortcuts. */
const path=require('path');
const T=require(path.resolve(__dirname,'../../assets/vendor/three-r128.min.js'));
global.window=global;
const context=new Proxy({}, {get(t,k){return k==='measureText'?()=>({width:25}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}},set(t,k,v){return true}});
global.document={createElement:()=>({getContext:()=>context})};
T.TextureLoader.prototype.load=()=>new T.Texture();
for(const f of ['ch13','ch45','ch67','ch8'])require(path.resolve(__dirname,'../'+f+'.js'));
const reach=['hide','clue','lock','memory','exit'];
for(let i=0;i<8;i++){
 const scene=new T.Scene,obstacles=[],reg={};
 const material=(color,opts)=>color?.isMaterial?color:new T.MeshStandardMaterial({color,...opts});
 const room=Bobo12Rooms[i]({T,scene,chapter:i+1,add:o=>{if(reg[o.id])throw Error('duplicate '+o.id);reg[o.id]=o;},block:(...a)=>obstacles.push(a),box:(w,h,d,c)=>new T.Mesh(new T.BoxGeometry(w,h,d),material(c)),mat:material,light:(c,j,x,y,z)=>{const l=new T.PointLight(c,j,20,2);l.position.set(x,y,z);scene.add(l);return l}});
 room.animate?.(1.4,.016);
 const hide=reg.hide.object,m=hide.userData.open;
 if(m){const [a,b]=m.axis.split('.');hide[a][b]=m.to}
 scene.updateMatrixWorld(true);
 const [a,b,c,d]=room.bounds;
 const legal=(x,z)=>x>=a+.20&&x<=b-.20&&z>=c+.20&&z<=d-.20&&!obstacles.some(([ox,oz,hx,hz])=>Math.abs(x-ox)<hx+.20&&Math.abs(z-oz)<hz+.20);
 const visited=new Map,queue=[room.spawn.slice(0,2)];
 while(queue.length){const p=queue.pop(),[x,z]=p,key=x.toFixed(2)+','+z.toFixed(2);
  if(visited.has(key)||!legal(x,z))continue;
  visited.set(key,p);for(const [a,b] of [[.2,0],[-.2,0],[0,.2],[0,-.2]])queue.push([x+a,z+b]);}
 for(const id of reach){const e=reg[id];if(!e)throw Error('Missing '+(i+1)+' '+id);const box=new T.Box3().setFromObject(e.object),p=box.isEmpty()?e.object.getWorldPosition(new T.Vector3()):box.getCenter(new T.Vector3()),r=Math.min(4,Math.max(2.55,e.radius||3.05))+.15;
 if(!p.toArray().every(Number.isFinite)||![...visited.values()].some(([x,z])=>Math.hypot(x-p.x,1.62-p.y,z-p.z)<r))throw Error('Unreachable: '+(i+1)+' '+id+' '+p.toArray());}
 if([1,2,3,6].includes(i)&&reg.lock.object.userData.parts?.length!==3)throw Error('Missing physical wheels '+i);
 console.log('Chapter',i+1,visited.size,'walkable samples; all 5 essential interactions reachable.');
}
