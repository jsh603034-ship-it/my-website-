"use client";
import dynamic from "next/dynamic";
import { ChangeEvent, PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { Box, Home, ImagePlus, Plus, RotateCw, Save, Trash2, Upload, WandSparkles } from "lucide-react";
import { Furniture, Room, RoomWindow } from "./types";
const RoomScene=dynamic(()=>import("./RoomScene"),{ssr:false});
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));

export default function Planner(){
 const [room,setRoom]=useState<Room>({width:400,depth:320,height:240});
 const [items,setItems]=useState<Furniture[]>([{id:uid(),name:"퀸 침대",width:160,depth:200,height:50,x:20,z:70,rotation:0,color:"#c4b5fd"}]);
 const [windows,setWindows]=useState<RoomWindow[]>([{id:uid(),offset:120,width:150,height:120,sill:90}]);
 const [selectedId,setSelectedId]=useState<string|null>(null); const [mode,setMode]=useState<"2d"|"3d">("3d");
 const planRef=useRef<HTMLDivElement>(null); const drag=useRef<{id:string,dx:number,dz:number}|null>(null);
 const selected=items.find(x=>x.id===selectedId)||null;
 const collisions=useMemo(()=>new Set(items.filter(a=>items.some(b=>a.id!==b.id&&!(a.x+a.width<=b.x||a.x>=b.x+b.width||a.z+a.depth<=b.z||a.z>=b.z+b.depth))).map(x=>x.id)),[items]);
 useEffect(()=>{try{const raw=localStorage.getItem("roomly-v2");if(raw){const d=JSON.parse(raw);setRoom(d.room);setItems(d.items);setWindows(d.windows||[])}}catch{}},[]);
 const patch=(p:Partial<Furniture>)=>setItems(v=>v.map(x=>x.id===selectedId?{...x,...p}:x));
 const add=()=>{const n:{[k:string]:any}={id:uid(),name:"새 가구",width:100,depth:60,height:75,x:20,z:20,rotation:0,color:"#9dc7bb"};setItems(v=>[...v,n as Furniture]);setSelectedId(n.id)};
 const upload=async(e:ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];if(!file||!selected)return;if(file.size>5*1024*1024){alert("이미지는 5MB 이하로 올려주세요.");return}const reader=new FileReader();reader.onload=()=>patch({photo:String(reader.result)});reader.readAsDataURL(file)};
 const save=()=>{localStorage.setItem("roomly-v2",JSON.stringify({room,items,windows}));alert("이 브라우저에 저장했습니다.")};
 const pointer=(e:PointerEvent)=>{const r=planRef.current!.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*room.width,z:(e.clientY-r.top)/r.height*room.depth}};
 return <main>
  <header><div className="brand"><span><Home size={20}/></span><div><b>Roomly</b><small>사진 기반 3D 공간 플래너</small></div></div><button className="primary" onClick={save}><Save size={16}/>저장</button></header>
  <div className="workspace">
   <aside className="panel left"><h3>방 크기</h3><div className="grid3">{([['가로','width'],['세로','depth'],['높이','height']] as const).map(([l,k])=><label key={k}>{l}<input type="number" value={room[k]} onChange={e=>setRoom({...room,[k]:Math.max(50,+e.target.value)})}/></label>)}</div>
    <h3>창문</h3>{windows.map((w,i)=><div className="windowRow" key={w.id}><b>창문 {i+1}</b><label>시작<input type="number" value={w.offset} onChange={e=>setWindows(v=>v.map(x=>x.id===w.id?{...x,offset:+e.target.value}:x))}/></label><label>너비<input type="number" value={w.width} onChange={e=>setWindows(v=>v.map(x=>x.id===w.id?{...x,width:+e.target.value}:x))}/></label><label>높이<input type="number" value={w.height} onChange={e=>setWindows(v=>v.map(x=>x.id===w.id?{...x,height:+e.target.value}:x))}/></label><label>창턱<input type="number" value={w.sill} onChange={e=>setWindows(v=>v.map(x=>x.id===w.id?{...x,sill:+e.target.value}:x))}/></label></div>)}
    <button className="outline" onClick={()=>setWindows(v=>[...v,{id:uid(),offset:30,width:120,height:120,sill:90}])}><Plus size={15}/>창문 추가</button>
    <h3>가구</h3><button className="furnitureAdd" onClick={add}><Box/><span><b>사용자 가구</b><small>치수와 사진을 추가하세요</small></span><Plus/></button>
   </aside>
   <section className="stage"><div className="toolbar"><div><b>내 공간</b><small>사진은 가구 정면에 실제 비율로 적용됩니다.</small></div><div className="seg"><button className={mode==='2d'?'on':''} onClick={()=>setMode('2d')}>2D</button><button className={mode==='3d'?'on':''} onClick={()=>setMode('3d')}>3D</button></div></div>
    <div className="viewport">{mode==='3d'?<RoomScene room={room} items={items} windows={windows} selectedId={selectedId} onSelect={setSelectedId}/>:<div ref={planRef} className="plan" style={{aspectRatio:`${room.width}/${room.depth}`}} onPointerMove={e=>{if(!drag.current)return;const p=pointer(e);const it=items.find(x=>x.id===drag.current?.id)!;setItems(v=>v.map(x=>x.id===it.id?{...x,x:clamp(Math.round((p.x-drag.current!.dx)/5)*5,0,room.width-it.width),z:clamp(Math.round((p.z-drag.current!.dz)/5)*5,0,room.depth-it.depth)}:x))}} onPointerUp={()=>drag.current=null}>
      {windows.map(w=><div key={w.id} className="window2d" style={{left:`${w.offset/room.width*100}%`,width:`${w.width/room.width*100}%`}}/>)}
      {items.map(it=><div key={it.id} className={`item2d ${collisions.has(it.id)?'bad':''}`} style={{left:`${it.x/room.width*100}%`,top:`${it.z/room.depth*100}%`,width:`${it.width/room.width*100}%`,height:`${it.depth/room.depth*100}%`,backgroundImage:it.photo?`url(${it.photo})`:undefined,backgroundColor:it.color}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);const p=pointer(e);drag.current={id:it.id,dx:p.x-it.x,dz:p.z-it.z};setSelectedId(it.id)}}><b>{it.name}</b><small>{it.width}×{it.depth}×{it.height}</small></div>)}</div>}</div>
   </section>
   <aside className="panel right">{selected?<><div className="selectedTitle"><WandSparkles/><div><b>사진 가구 구현</b><small>치수는 배치 계산, 사진은 3D 외형에 사용</small></div></div><label>이름<input value={selected.name} onChange={e=>patch({name:e.target.value})}/></label><div className="grid3">{([['가로','width'],['깊이','depth'],['높이','height']] as const).map(([l,k])=><label key={k}>{l}<input type="number" value={selected[k]} onChange={e=>patch({[k]:Math.max(1,+e.target.value)})}/></label>)}</div><label>색상<input type="color" value={selected.color} onChange={e=>patch({color:e.target.value})}/></label><label className="upload"><ImagePlus/><b>{selected.photo?'사진 교체':'가구 사진 업로드'}</b><small>정면 사진, JPG/PNG, 최대 5MB</small><input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/></label>{selected.photo&&<img className="preview" src={selected.photo} alt="업로드된 가구"/>}<button className="outline" onClick={()=>patch({rotation:(selected.rotation+90)%360})}><RotateCw size={16}/>90도 회전</button><button className="danger" onClick={()=>{setItems(v=>v.filter(x=>x.id!==selected.id));setSelectedId(null)}}><Trash2 size={16}/>삭제</button><div className="notice"><b>현재 구현 수준</b><p>업로드 사진을 정면 텍스처로 입혀 실제 치수의 3D 가구를 만듭니다. 사진 한 장에서 보이지 않는 뒷면까지 복원하는 생성형 3D AI는 별도 API 연결이 필요합니다.</p></div></>:<div className="empty"><Upload/><b>가구를 선택하세요</b><p>왼쪽에서 가구를 추가한 뒤 치수와 사진을 입력하세요.</p></div>}</aside>
  </div>
 </main>
}
