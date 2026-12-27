// Convex armor plates shared by the 3D renderer and the Canvas fallback.
export function bossPlates(stage){
 const out=[]
 const add=(color,z,pts)=>out.push({color,z,pts})
 const pair=(color,z,pts)=>{for(const d of [-1,1])add(color,z,pts.map(([x,y])=>[d*x,y]))}
 const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
 const disk=(x,y,r)=>Array.from({length:16},(_,i)=>[x+r*Math.cos(i*Math.PI/8),y+r*Math.sin(i*Math.PI/8)])
 const steel=0x142841
 if(stage===0){
  // Carrier: runway, deck markings and twin engine pods.
  add(steel,1,[[-68,-32],[54,-32],[74,-14],[74,26],[53,34],[-68,34]])
  add(0x536d89,4,box(-64,-27,124,55))
  add(0x26394d,6,box(-62,-19,120,35))
  for(const y of [-19,14])add(0xf9bc49,7,box(-60,y,116,2))
  for(let i=0;i<10;i++)add(0xe7f3ff,8,box(i*12-61,-2,7,2))
  pair(steel,9,box(44,-36,14,12));pair(0xffaf47,11,box(46,-36,10,4))
 }else if(stage===1){
  // Tempest: swept manta wings with lightning forks and violet spines.
  pair(0x392061,2,[[0,-26],[89,-48],[67,9],[15,32],[0,21]])
  pair(0x9163e8,5,[[9,-14],[88,-47],[58,-3],[16,25]])
  pair(0x23eaff,7,[[16,17],[80,-36],[56,-4],[15,24]])
  pair(0xb9adff,9,[[36,8],[64,-8],[67,34],[55,14]])
  add(0x271548,11,[[0,-38],[20,-8],[0,47],[-20,-8]])
  add(0x6ffaff,14,[[0,-29],[6,-10],[0,30],[-6,-10]])
 }else if(stage===2){
  // Icebreaker: long armored bow and two outboard pontoons.
  add(0x326387,2,box(-62,-23,124,42))
  pair(0xc2f4ff,5,[[34,-44],[60,-41],[66,-12],[55,36],[34,25]])
  pair(0x4077a7,7,box(40,-33,16,45))
  add(0x91dbea,8,[[-29,-45],[29,-45],[34,13],[0,61],[-34,13]])
  add(0xe3fbff,10,[[0,57],[-30,12],[0,-17],[30,12]])
  add(0x1d4266,12,box(-22,-30,44,18))
  pair(0x5af2fc,14,box(3,-26,14,5))
 }else if(stage===3){
  // Caldera: furnace core inside a four-clawed siege frame.
  add(0x51232c,2,box(-62,-18,124,40))
  for(const d of [-1,1]){
   pair(0x87352a,5,[[28,0],[43,-39*d],[78,-54*d],[63,0]])
   pair(0xff8530,7,[[41,-18*d],[53,-36*d],[72,-47*d],[55,-25*d]])
  }
  for(const [r,color] of [[41,0x271620],[34,0xf65523],[29,0x622132],[18,0xffb223]])add(color,15-r/5,disk(0,0,r))
  for(let i=0;i<5;i++)pair(0xffb045,15,box(37+i*5,-10,2,20))
 }else{
  // Eclipse: orbital ring, central eye and four detached blade tips.
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10,b=a+.288,pt=(a,r)=>[r*Math.cos(a),r*.75*Math.sin(a)]
   add(i%2?0x7057ce:0xdb53ce,7,[pt(a,46),pt(a,73),pt(b,73),pt(b,46)])
  }
  add(0x15152e,8,[[-81,0],[0,-24],[81,0],[0,24]])
  pair(0x57faff,10,[[26,-8],[88,-4],[61,6],[27,7]])
  add(0x7c4dcc,11,disk(0,0,27));add(0x150f31,14,disk(0,0,21))
  add(0xff48b6,16,[[0,-35],[12,0],[0,35],[-12,0]])
 }
 return out
}
// Flat-shaded solid meshes. Local coordinates: +X starboard, -Y forward, +Z up.
export function skyMesh(kind){
 const data=[],boss=kind>=3
 function tri(a,b,c,paint){
  const [x,y,z]=b.map((n,i)=>n-a[i]),[u,v,w]=c.map((n,i)=>n-a[i])
  const normal=[y*w-z*v,z*u-x*w,x*v-y*u]
  const length=Math.hypot(...normal)
  if(!length)return
  const rgb=[16,8,0].map(shift=>((paint>>shift)&255)/255)
  for(const p of [a,b,c])data.push(...p,...normal.map(n=>n/length),...rgb)
 }
 function plate(points,z,depth,color){
  let top=points.map(([x,y,h=0])=>[x,y,z+h])
  const area=top.reduce((n,[x,y],i)=>{const [u,v]=top[(i+1)%top.length];return n+x*v-y*u},0)
  if(area<0)top.reverse()
  const base=top.map(([x,y,h])=>[x,y,h-depth])
  for(let i=1;i<top.length-1;i++){
   tri(top[0],top[i],top[i+1],color);tri(base[0],base[i+1],base[i],color)
  }
  top.forEach((p,i)=>{
   const j=(i+1)%top.length
   tri(p,base[i],base[j],color);tri(p,base[j],top[j],color)
  })
 }
 function body(stations,color){
  let prev
  for(const [y,w,z,h] of stations){
   const ring=[[w,y,z],[w*.56,y,z+h*.81],[0,y,z+h],[-w*.56,y,z+h*.81],[-w,y,z],[0,y,z-h*.65]]
   if(prev)ring.forEach((p,i)=>{
    const j=(i+1)%ring.length
    tri(prev[i],p,ring[j],color);tri(prev[i],ring[j],prev[j],color)
   })
   prev=ring
  }
 }
 if(boss){
  for(const face of bossPlates(kind-3))plate(face.pts,face.z,5,face.color)
 }else{
  const paint=[0xf1f9ff,0xef5345,0xff9039,0xc94664][kind+1]
  const trim=kind<0?0x1468c5:0x391c39
  const span=[31,28,24,35][kind+1],sweep=[12,17,-5,7][kind+1]
  for(const side of [-1,1]){
   const part=(pts,z,d,c)=>plate(pts.map(([x,y,h])=>[x*side,y,h]),z,d,c)
   part([[3,-13,2],[span,sweep],[span-2,sweep+6],[4,13,2]],1,2.5,paint)
   part([[10,-5],[span-4,sweep],[span-5,sweep+3],[10,4]],3.2,1,trim)
   part([[span-5,sweep-3],[span,sweep],[span-2,sweep+6],[span-6,sweep+4]],3.5,1,0xffac34)
   part([[3,11],[16,21],[15,25],[3,21]],3,1.5,trim)
   part([[4,7],[9,17,10],[9,23,11],[5,20]],5,1,paint)
   part([[5,-7],[10,-4],[9,21],[5,22]],4,5,0x465d79)
   part([[5,19],[9,19],[9,23],[5,23]],5,2,0x58eaff)
  }
  body([[-34,0,1,0],[-15,4,3,3],[1,7,3,5],[16,6,3,3],[24,0,2,0]],paint)
  body([[-20,0,5,0],[-10,3.8,7,3],[-3,4,8,3],[4,0,8,0]],kind<0?0x147791:0x401d33)
  plate([[-2,-12],[0,-16],[-.6,-6],[-2,-5]],10.5,.3,0xb9f6ff)
 }
 return new Float32Array(data)
}
export function skyRenderer(doc){
 const surface=doc.createElement('canvas')
 surface.width=800;surface.height=1440
 const gl=surface.getContext?.('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true})
 if(!gl?.createShader)return null
 const vertex=`
 attribute vec3 pos,normal,paint;
 uniform vec4 pose;
 uniform vec3 light;
 uniform float flash;
 varying mediump vec3 ink;
 void main(){
  float c=cos(pose.w),s=sin(pose.w),d=sign(pose.z);
  mat3 rot=mat3(c*d,0.,-s, 0.,d,0., s*d,0.,c);
  vec3 p=rot*pos;
  vec3 n=normalize(rot*normal);
  float shine=pow(max(dot(n,normalize(normalize(light)+vec3(0.,0.,1.))),0.),26.);
  ink=mix(paint*(.47+.64*max(dot(n,normalize(light)),0.))+vec3(.5*shine),vec3(1.),flash);
  vec2 xy=pose.xy+abs(pose.z)*p.xy*260./(260.-p.z);
  gl_Position=vec4(xy.x/200.-1.,1.-xy.y/360.,-p.z/90.,1.);
 }`
 const fragment='precision mediump float; varying mediump vec3 ink;void main(){gl_FragColor=vec4(ink,1.);}'
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(shader));return null}
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const loc=name=>gl.getUniformLocation(program,name)
 const pose=loc('pose'),light=loc('light'),flash=loc('flash')
 const meshes=new Map()
 function draw(kind,x,y,size,roll,hit){
  if(!meshes.has(kind)){
   const mesh=skyMesh(kind),buf=gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW)
   meshes.set(kind,{buf,count:mesh.length/9})
  }
  const {buf,count}=meshes.get(kind)
  gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  ;['pos','normal','paint'].forEach((name,i)=>{
   const slot=gl.getAttribLocation(program,name)
   gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,3,gl.FLOAT,false,36,i*12)
  })
  gl.uniform4f(pose,x,y,size,roll);gl.uniform1f(flash,hit?.82:0)
  gl.drawArrays(gl.TRIANGLES,0,count)
 }
 let lost=false
 surface.addEventListener('webglcontextlost',()=>{lost=true})
 return (ctx,s)=>{
  if(lost||gl.isContextLost())return false
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3f(light,Math.sin(s.time*.62)*.62,-.52,1)
  for(const e of s.enemies){
   if(e.ship||e.unit)continue
   if(e.kind===3)draw(3+s.stage,e.x,e.y,1,Math.sin(e.age)*.1,e.flash)
   else draw(e.kind,e.x,e.y,-[.58,.68,1.02][e.kind],Math.cos(e.age*1.5)*.48,e.flash)
  }
  gl.clear(gl.DEPTH_BUFFER_BIT)
  for(const p of s.wing)if(p.hp)draw(-1,p.x,p.y,.82,p.bank,false)
  if(s.hp)draw(-1,s.x,s.y,1,s.bank,false)
  ctx.drawImage(surface,0,0,400,720)
  return true
 }
}
