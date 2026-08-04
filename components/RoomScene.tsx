"use client";
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Grid, Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Furniture, Room, RoomWindow } from "./types";

function PhotoBox({item,selected,onSelect}:{item:Furniture;selected:boolean;onSelect:()=>void}){
  const texture=useTexture(item.photo || "/placeholder.svg");
  texture.colorSpace=THREE.SRGBColorSpace;
  const materials = [
    new THREE.MeshStandardMaterial({color:item.color}), new THREE.MeshStandardMaterial({color:item.color}),
    new THREE.MeshStandardMaterial({color:item.color}), new THREE.MeshStandardMaterial({color:item.color}),
    new THREE.MeshStandardMaterial({map:texture,color:"white"}), new THREE.MeshStandardMaterial({color:item.color})
  ];
  return <group position={[item.x+item.width/2,item.height/2,item.z+item.depth/2]} rotation={[0,-item.rotation*Math.PI/180,0]} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();onSelect()}}>
    <mesh castShadow receiveShadow material={materials}>
      <boxGeometry args={[item.width,item.height,item.depth]}/>
    </mesh>
    {selected && <lineSegments><edgesGeometry args={[new THREE.BoxGeometry(item.width+2,item.height+2,item.depth+2)]}/><lineBasicMaterial color="#ef4444"/></lineSegments>}
    <Text position={[0,item.height/2+12,0]} fontSize={12} color="#183b2f" anchorX="center">{item.name}</Text>
  </group>
}

function WindowMesh({win,room}:{win:RoomWindow;room:Room}){
  return <group position={[win.offset+win.width/2,win.sill+win.height/2,0]}>
    <mesh position={[0,0,1]}><boxGeometry args={[win.width,win.height,3]}/><meshStandardMaterial color="#9edcf3" transparent opacity={.55}/></mesh>
    <mesh><boxGeometry args={[win.width+8,win.height+8,4]}/><meshStandardMaterial color="#3a6470" wireframe/></mesh>
  </group>
}

export default function RoomScene({room,items,windows,selectedId,onSelect}:{room:Room;items:Furniture[];windows:RoomWindow[];selectedId:string|null;onSelect:(id:string)=>void}){
  return <Canvas shadows camera={{position:[room.width*.8,room.height*.9,room.depth*1.3],fov:45,near:1,far:5000}}>
    <color attach="background" args={["#e7e5df"]}/><ambientLight intensity={1.5}/><directionalLight castShadow position={[300,500,250]} intensity={2}/>
    <group position={[-room.width/2,0,-room.depth/2]}>
      <mesh receiveShadow rotation={[-Math.PI/2,0,0]} position={[room.width/2,0,room.depth/2]}><planeGeometry args={[room.width,room.depth]}/><meshStandardMaterial color="#e9dfcf"/></mesh>
      <mesh receiveShadow position={[room.width/2,room.height/2,0]}><boxGeometry args={[room.width,room.height,4]}/><meshStandardMaterial color="#f6f3ed" side={THREE.DoubleSide}/></mesh>
      <mesh receiveShadow position={[0,room.height/2,room.depth/2]}><boxGeometry args={[4,room.height,room.depth]}/><meshStandardMaterial color="#eeeae2" side={THREE.DoubleSide}/></mesh>
      {windows.map(w=><WindowMesh key={w.id} win={w} room={room}/>)}
      {items.map(item=><PhotoBox key={item.id} item={item} selected={item.id===selectedId} onSelect={()=>onSelect(item.id)}/>)}
      <Grid position={[room.width/2,.5,room.depth/2]} args={[room.width,room.depth]} cellSize={10} sectionSize={50} cellColor="#aec3bb" sectionColor="#6d8d80" fadeDistance={1200}/>
    </group>
    <OrbitControls makeDefault target={[0,room.height/3,0]} minDistance={120} maxDistance={1800}/>
  </Canvas>
}
