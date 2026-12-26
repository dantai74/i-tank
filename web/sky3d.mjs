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
  const paint=[0x53749a,0x674ca0,0x83a2c2,0x8c3c29,0x37407b][kind-3]
  const trim=[0xffb12c,0xcb8aff,0x4df8ff,0xff6820,0xff4e99][kind-3]
  const sweep=[0,15,-9,8,20][kind-3]
  plate([[-68,-18],[-41,-35],[41,-35],[68,-18],[60,24],[0,37],[-60,24]],0,12,0x152844)
  for(const side of [-1,1]){
   const part=(pts,z,d,c)=>plate(pts.map(([x,y])=>[x*side,y]),z,d,c)
   part([[13,-32],[53,-34],[76,-20+sweep],[64,27+sweep/2],[19,32]],6,8,paint)
   part([[18,-24],[54,-23],[58,21],[17,23]],8,2,0x23354e)
   part([[57,-25],[67,-17+sweep],[60,24],[55,20]],9,3,trim)
   part([[20,-31],[49,-31],[46,-28],[22,-28]],10,1,0xe6f5ff)
   for(let i=0;i<6;i++)part([[25,-18+i*6],[49,-18+i*6],[48,-15+i*6],[24,-15+i*6]],9,1,paint)
  }
  body([[-40,0,2,0],[-27,13,7,8],[15,17,8,10],[40,0,2,0]],paint)
  plate([[-6,-22],[6,-22],[9,-10],[-9,-10]],19,2,trim)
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
