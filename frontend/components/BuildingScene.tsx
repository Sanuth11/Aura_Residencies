'use client';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import styles from './WebGLFallback.module.css';
import { useWebGLAvailability } from './useWebGLAvailability';

function Tower({ position, floors, selectedFloor, onSelect }: {
  position: [number, number, number]; floors: number; selectedFloor: number | null;
  onSelect: (floor: number) => void;
}) {
  const floorHeight = 0.22;
  return <group position={position}>
    <mesh position={[0, floors * floorHeight / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.55, floors * floorHeight, 1.25]} />
      <meshStandardMaterial color="#d8d2c6" roughness={0.38} metalness={0.08} />
    </mesh>
    {Array.from({ length: floors }, (_, i) => {
      const level = i + 1;
      const active = selectedFloor === level;
      return <group key={level} position={[0, (i + .5) * floorHeight, 0]}>
        <mesh onClick={(e) => { e.stopPropagation(); onSelect(level); }} position={[0, 0, .632]}>
          <boxGeometry args={[1.57, floorHeight * .92, .018]} />
          <meshStandardMaterial color={active ? '#d5ad70' : '#7e9a9a'} emissive={active ? '#c58a3c' : '#182e32'} emissiveIntensity={active ? 1.25 : .18} metalness={.25} roughness={.3} />
        </mesh>
        <mesh position={[0, 0, -.632]}>
          <boxGeometry args={[1.57, floorHeight * .92, .018]} />
          <meshStandardMaterial color="#668080" />
        </mesh>
        <mesh position={[.79, 0, 0]}>
          <boxGeometry args={[.018, floorHeight * .92, 1.25]} />
          <meshStandardMaterial color="#789092" />
        </mesh>
        <mesh position={[-.79, 0, 0]}>
          <boxGeometry args={[.018, floorHeight * .92, 1.25]} />
          <meshStandardMaterial color="#789092" />
        </mesh>
      </group>;
    })}
    <mesh position={[0, floors * floorHeight + .12, 0]} castShadow>
      <boxGeometry args={[1.72, .24, 1.4]} />
      <meshStandardMaterial color="#b8aa95" />
    </mesh>
    <mesh position={[0, .16, 0]}>
      <boxGeometry args={[1.7, .32, 1.4]} />
      <meshStandardMaterial color="#aa9c88" />
    </mesh>
  </group>;
}
function Landscape() {
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.08,0]} receiveShadow>
      <planeGeometry args={[12,8]} /><meshStandardMaterial color="#9aab8c" />
    </mesh>
    {Array.from({length:18},(_,i)=><group key={i} position={[(i%6-2.5)*1.65,-.02,(Math.floor(i/6)-1)*1.8]}>
      <mesh position={[0,.18,0]}><cylinderGeometry args={[.035,.05,.36,7]}/><meshStandardMaterial color="#705b46"/></mesh>
      <mesh position={[0,.53,0]}><icosahedronGeometry args={[.27,1]}/><meshStandardMaterial color={i%2?'#496b55':'#668064'}/></mesh>
    </group>)}
    <mesh position={[0,.02,1.55]}><boxGeometry args={[5,.08,.62]}/><meshStandardMaterial color="#d3c7b2"/></mesh>
    <mesh position={[-2.7,.02,0]}><boxGeometry args={[.7,.08,4.5]}/><meshStandardMaterial color="#d3c7b2"/></mesh>
  </group>;
}
export default function BuildingScene({ selectedFloor, onSelect }: { selectedFloor: number | null; onSelect: (floor:number)=>void }) {
  const webGLAvailable = useWebGLAvailability();

  if (webGLAvailable === null) return <div className="scene-loading">Preparing the 3D residence…</div>;
  if (!webGLAvailable) {
    return <div className={styles.buildingFallback} role="group" aria-label="Select a floor in the building model">
      {[16, 13].map((floors, towerIndex) => (
        <div className={styles.tower} key={towerIndex}>
          {Array.from({ length: floors }, (_, index) => {
            const level = index + 1;
            return <button
              aria-label={`Select level ${level}`}
              aria-pressed={selectedFloor === level}
              className={`${styles.floor} ${selectedFloor === level ? styles.floorSelected : ''}`}
              key={level}
              onClick={() => onSelect(level)}
              type="button"
            >
              {level}
            </button>;
          })}
        </div>
      ))}
    </div>;
  }

  return <Canvas shadows camera={{ position:[7,5.2,8], fov:34 }} dpr={[1,1.7]}>
    <color attach="background" args={['#e9e6de']} />
    <ambientLight intensity={1.15} />
    <directionalLight position={[6,9,5]} intensity={2.1} castShadow shadow-mapSize={[2048,2048]} />
    <Environment preset="city" />
    <Landscape />
    <Float speed={.6} rotationIntensity={0} floatIntensity={.08}>
      <Tower position={[-1.05,0,-.25]} floors={16} selectedFloor={selectedFloor} onSelect={onSelect}/>
      <Tower position={[1.05,0,.3]} floors={13} selectedFloor={selectedFloor} onSelect={onSelect}/>
    </Float>
    <ContactShadows position={[0,-.06,0]} opacity={.28} scale={14} blur={2.8} far={5}/>
    <OrbitControls makeDefault enablePan={false} minDistance={6} maxDistance={16} minPolarAngle={.35} maxPolarAngle={1.48} />
  </Canvas>;
}
