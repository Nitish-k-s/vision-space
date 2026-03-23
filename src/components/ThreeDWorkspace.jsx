import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox, TransformControls } from '@react-three/drei';
import { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

/* ─────────────────── Draggable wrapper ─────────────────── */
// Uses global pointermove/up on the canvas so dragging never "loses" the object

function Draggable({ children, objId, position, onDragEnd, isWallItem, orbitRef }) {
  const groupRef = useRef();
  const isDragging = useRef(false);
  const offset = useRef(new THREE.Vector3());
  const floorPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.5), []);
  const wallPlane  = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 6), []);
  const intersection = useMemo(() => new THREE.Vector3(), []);
  const { camera, gl, raycaster } = useThree();

  const getIntersection = useCallback((clientX, clientY) => {
    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(mouse, camera);
    const plane = isWallItem ? wallPlane : floorPlane;
    raycaster.ray.intersectPlane(plane, intersection);
    return intersection.clone();
  }, [camera, gl, raycaster, floorPlane, wallPlane, isWallItem]);

  const onPointerDown = useCallback((e) => {
    e.stopPropagation();
    if (orbitRef?.current) orbitRef.current.enabled = false;
    isDragging.current = true;
    gl.domElement.style.cursor = 'grabbing';

    const pt = getIntersection(e.clientX, e.clientY);
    const gp = groupRef.current.position;
    offset.current.set(pt.x - gp.x, 0, pt.z - gp.z);

    const onMove = (ev) => {
      if (!isDragging.current) return;
      const p = getIntersection(ev.clientX, ev.clientY);
      if (isWallItem) {
        groupRef.current.position.x = THREE.MathUtils.clamp(p.x - offset.current.x, -5.5, 5.5);
      } else {
        groupRef.current.position.x = THREE.MathUtils.clamp(p.x - offset.current.x, -5.5, 5.5);
        groupRef.current.position.z = THREE.MathUtils.clamp(p.z - offset.current.z, -5.8, 0.5);
      }
    };
    const onUp = () => {
      isDragging.current = false;
      gl.domElement.style.cursor = 'grab';
      if (orbitRef?.current) orbitRef.current.enabled = true;
      const gp2 = groupRef.current.position;
      onDragEnd(objId, [gp2.x, gp2.y, gp2.z]);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, [camera, gl, getIntersection, isWallItem, objId, onDragEnd, orbitRef]);

  return (
    <group ref={groupRef} position={position}
      onPointerDown={onPointerDown}
      onPointerOver={() => { if (!isDragging.current) gl.domElement.style.cursor = 'grab'; }}
      onPointerOut={() => { if (!isDragging.current) gl.domElement.style.cursor = 'auto'; }}
    >
      {children}
    </group>
  );
}

/* ─────────────────── Parametric Furniture ─────────────────── */

function SofaMesh({ color = '#A8A19A', scale = 1 }) {
  const s = scale;
  return (
    <group scale={[s, s, s]}>
      <RoundedBox args={[2.4, 0.4, 0.9]} radius={0.05} position={[0, 0.2, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[1.1, 0.15, 0.75]} radius={0.04} position={[-0.55, 0.47, 0.03]} castShadow>
        <meshStandardMaterial color={color} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[1.1, 0.15, 0.75]} radius={0.04} position={[0.55, 0.47, 0.03]} castShadow>
        <meshStandardMaterial color={color} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[2.4, 0.5, 0.15]} radius={0.04} position={[0, 0.65, -0.38]} castShadow>
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.15, 0.35, 0.8]} radius={0.04} position={[-1.2, 0.45, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.15, 0.35, 0.8]} radius={0.04} position={[1.2, 0.45, 0.02]} castShadow>
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      {[[-1.05,0,0.3],[1.05,0,0.3],[-1.05,0,-0.3],[1.05,0,-0.3]].map((p,i)=>(
        <mesh key={i} position={p} castShadow>
          <cylinderGeometry args={[0.03,0.03,0.08,8]}/>
          <meshStandardMaterial color="#7A746C" roughness={0.4} metalness={0.1}/>
        </mesh>
      ))}
      <mesh position={[-0.7,0.65,-0.15]} rotation={[0.15,0.1,-0.1]} castShadow>
        <boxGeometry args={[0.3,0.3,0.08]}/>
        <meshStandardMaterial color="#D4CFC6" roughness={0.95}/>
      </mesh>
      <mesh position={[0.7,0.65,-0.15]} rotation={[0.15,-0.1,0.1]} castShadow>
        <boxGeometry args={[0.3,0.3,0.08]}/>
        <meshStandardMaterial color="#D4CFC6" roughness={0.95}/>
      </mesh>
    </group>
  );
}

function TableMesh({ color = '#B5A89A', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <mesh position={[0,0.45,0]} castShadow>
        <cylinderGeometry args={[0.55,0.55,0.05,32]}/>
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.05}/>
      </mesh>
      <mesh position={[0,0.22,0]} castShadow>
        <cylinderGeometry args={[0.08,0.12,0.44,16]}/>
        <meshStandardMaterial color={color} roughness={0.5}/>
      </mesh>
      <mesh position={[0,0.02,0]} castShadow>
        <cylinderGeometry args={[0.3,0.35,0.04,24]}/>
        <meshStandardMaterial color={color} roughness={0.5}/>
      </mesh>
    </group>
  );
}

function ChairMesh({ color = '#9A9188', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <RoundedBox args={[0.5,0.06,0.5]} radius={0.02} position={[0,0.42,0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85}/>
      </RoundedBox>
      <RoundedBox args={[0.5,0.55,0.06]} radius={0.02} position={[0,0.7,-0.22]} castShadow>
        <meshStandardMaterial color={color} roughness={0.85}/>
      </RoundedBox>
      {[[-0.2,0,0.18],[0.2,0,0.18],[-0.2,0,-0.18],[0.2,0,-0.18]].map((p,i)=>(
        <mesh key={i} position={[p[0],0.21,p[2]]} castShadow>
          <cylinderGeometry args={[0.02,0.02,0.42,8]}/>
          <meshStandardMaterial color="#6C665E" roughness={0.3} metalness={0.2}/>
        </mesh>
      ))}
    </group>
  );
}

function PlantMesh({ color = '#7A9A7A', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <mesh position={[0,0.15,0]} castShadow>
        <cylinderGeometry args={[0.15,0.12,0.3,16]}/>
        <meshStandardMaterial color="#C9B8A8" roughness={0.7}/>
      </mesh>
      {[[0,0.55,0,0.18],[-0.1,0.65,0.08,0.14],[0.12,0.6,-0.05,0.12],[-0.05,0.72,-0.08,0.1],[0.08,0.5,0.1,0.11]].map(([x,y,z,r],i)=>(
        <mesh key={i} position={[x,y,z]} castShadow>
          <sphereGeometry args={[r,8,8]}/>
          <meshStandardMaterial color={i%2===0?color:'#8AAB8A'} roughness={0.9}/>
        </mesh>
      ))}
    </group>
  );
}

function LampMesh({ color = '#E0D8D0', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <mesh position={[0,0.02,0]} castShadow>
        <cylinderGeometry args={[0.12,0.14,0.04,16]}/>
        <meshStandardMaterial color="#4A4A4A" roughness={0.3} metalness={0.6}/>
      </mesh>
      <mesh position={[0,0.55,0]} castShadow>
        <cylinderGeometry args={[0.015,0.015,1.06,8]}/>
        <meshStandardMaterial color="#5A5A5A" roughness={0.3} metalness={0.7}/>
      </mesh>
      <mesh position={[0,1.1,0]} castShadow>
        <cylinderGeometry args={[0.08,0.18,0.28,16,1,true]}/>
        <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide}/>
      </mesh>
      <pointLight position={[0,1.0,0]} intensity={0.5} color="#FFF8F0" distance={3}/>
    </group>
  );
}

function ShelfMesh({ color = '#C0A88A', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      {[0,0.4,0.8,1.2].map((y,i)=>(
        <mesh key={i} position={[0,y,0]} castShadow>
          <boxGeometry args={[0.9,0.04,0.3]}/>
          <meshStandardMaterial color={color} roughness={0.5}/>
        </mesh>
      ))}
      <mesh position={[-0.45,0.6,0]} castShadow><boxGeometry args={[0.03,1.24,0.3]}/><meshStandardMaterial color={color} roughness={0.5}/></mesh>
      <mesh position={[0.45,0.6,0]} castShadow><boxGeometry args={[0.03,1.24,0.3]}/><meshStandardMaterial color={color} roughness={0.5}/></mesh>
    </group>
  );
}

function OttomanMesh({ color = '#C9B8A8', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <mesh position={[0,0.2,0]} castShadow>
        <sphereGeometry args={[0.3,16,12,0,Math.PI*2,0,Math.PI*0.6]}/>
        <meshStandardMaterial color={color} roughness={0.95}/>
      </mesh>
      <mesh position={[0,0.02,0]} castShadow>
        <cylinderGeometry args={[0.28,0.3,0.04,16]}/>
        <meshStandardMaterial color={color} roughness={0.95}/>
      </mesh>
    </group>
  );
}

function CabinetMesh({ color = '#A89A88', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <RoundedBox args={[1.0,0.8,0.4]} radius={0.02} position={[0,0.42,0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.5}/>
      </RoundedBox>
      {[[-0.08,0.42,0.21],[0.08,0.42,0.21]].map((p,i)=>(
        <mesh key={i} position={p} castShadow>
          <cylinderGeometry args={[0.01,0.01,0.08,8]}/>
          <meshStandardMaterial color="#D4C0A8" roughness={0.3} metalness={0.6}/>
        </mesh>
      ))}
    </group>
  );
}

function ArtworkMesh({ color = '#E0D8D0', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <mesh castShadow>
        <boxGeometry args={[0.55,0.7,0.03]}/>
        <meshStandardMaterial color="#D4C0A8" roughness={0.4} metalness={0.1}/>
      </mesh>
      <mesh position={[0,0,0.016]}>
        <planeGeometry args={[0.48,0.63]}/>
        <meshStandardMaterial color={color} roughness={0.95}/>
      </mesh>
      <mesh position={[0,0.05,0.018]}>
        <circleGeometry args={[0.12,24]}/>
        <meshStandardMaterial color="#A8B5C4" roughness={0.8}/>
      </mesh>
    </group>
  );
}

function DecorMesh({ color = '#D4C0A8', scale = 1 }) {
  return (
    <group scale={[scale,scale,scale]}>
      <mesh position={[0,0.2,0]} castShadow>
        <latheGeometry args={[[
          new THREE.Vector2(0.06,0), new THREE.Vector2(0.1,0.08),
          new THREE.Vector2(0.12,0.18), new THREE.Vector2(0.08,0.28),
          new THREE.Vector2(0.06,0.34)
        ],16]}/>
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.05}/>
      </mesh>
    </group>
  );
}

/* ─────────────────── Furniture Router ─────────────────── */

const FURNITURE_COMPONENTS = {
  sofa: SofaMesh, table: TableMesh, chair: ChairMesh, plant: PlantMesh,
  lamp: LampMesh, shelf: ShelfMesh, ottoman: OttomanMesh, cabinet: CabinetMesh,
  artwork: ArtworkMesh, decor: DecorMesh,
};

const FURNITURE_LABELS = {
  sofa:'🛋️ Sofa', table:'☕ Table', chair:'🪑 Chair', plant:'🌿 Plant',
  lamp:'💡 Lamp', shelf:'📚 Shelf', ottoman:'🧶 Ottoman', cabinet:'🗄️ Cabinet',
  artwork:'🖼️ Artwork', decor:'🏺 Decor',
};

function FurnitureObject({ type, color, scale }) {
  const Component = FURNITURE_COMPONENTS[type] || DecorMesh;
  return <Component color={color} scale={scale} />;
}

/* ─────────────────── Room Shell ─────────────────── */

function Room({ wallColor, floorColor }) {
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.85 }), [floorColor]);
  const wallMat  = useMemo(() => new THREE.MeshStandardMaterial({ color: wallColor,  roughness: 0.6, side: THREE.FrontSide }), [wallColor]);
  const trimMat  = useMemo(() => new THREE.MeshStandardMaterial({ color: '#E8E4DE', roughness: 0.4 }), []);

  return (
    <group>
      {/* Floor Island */}
      <group position={[0, -1.5, -0.5]}>
        <mesh rotation={[-Math.PI/2,0,0]} receiveShadow material={floorMat}>
          <planeGeometry args={[14, 11]}/>
        </mesh>
        {/* Foundation Block */}
        <mesh position={[0, -0.201, 0]} receiveShadow>
          <boxGeometry args={[14, 0.4, 11]}/>
          <meshStandardMaterial color="#D4CFC6" roughness={0.9} />
        </mesh>
      </group>

      {/* Back Wall */}
      <group position={[0, 2.25, -6]}>
        <mesh receiveShadow material={wallMat}>
          <boxGeometry args={[14, 7.5, 0.2]}/>
        </mesh>
        {/* Baseboard */}
        <mesh position={[0, -3.65, 0.15]} material={trimMat}>
          <boxGeometry args={[14, 0.2, 0.1]}/>
        </mesh>
      </group>

      {/* Left Wall */}
      <group position={[-7, 2.25, -0.5]} rotation={[0, Math.PI/2, 0]}>
        <mesh receiveShadow material={wallMat}>
          <boxGeometry args={[11, 7.5, 0.2]}/>
        </mesh>
        {/* Baseboard */}
        <mesh position={[0, -3.65, 0.15]} material={trimMat}>
          <boxGeometry args={[11, 0.2, 0.1]}/>
        </mesh>
      </group>
    </group>
  );
}

/* ─────────────────── Scene ─────────────────── */

function Scene({ objects, wallColor, floorColor, selectedId, onSelectObject, onDragEnd, sceneRef }) {
  const orbitRef = useRef();
  const { scene } = useThree();

  useEffect(() => {
    if (sceneRef) sceneRef.current = scene;
  }, [scene, sceneRef]);

  return (
    <>
      <ambientLight intensity={0.5}/>
      <hemisphereLight args={['#FFF8F0','#C0C8D0',0.4]}/>
      <directionalLight position={[4,8,4]} intensity={1.4} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-near={0.5} shadow-camera-far={30}
        shadow-camera-left={-10} shadow-camera-right={10}
        shadow-camera-top={10} shadow-camera-bottom={-10}
      />
      <directionalLight position={[-4,6,-2]} intensity={0.4}/>
      <directionalLight position={[0,3,8]} intensity={0.3}/>

      <Room wallColor={wallColor} floorColor={floorColor}/>

      {objects.map((obj) => {
        const pos = obj.position || { x:0, y:0, z:0 };
        const rot = obj.rotation || { x:0, y:0, z:0 };
        const isWall = obj.type === 'artwork' || obj.type === 'shelf';

        // Floor items: y = -1.5 (floor level). Wall items: y = 1.2, z = -5.85 (flush against back wall)
        const worldY = isWall ? 1.2 : -1.5;
        const worldZ = isWall ? -5.85 : pos.z;

        return (
          <Draggable
            key={obj.id}
            objId={obj.id}
            position={[pos.x, worldY, worldZ]}
            isWallItem={isWall}
            onDragEnd={onDragEnd}
            orbitRef={orbitRef}
          >
            <group
              onClick={(e) => { e.stopPropagation(); onSelectObject(obj.id); }}
              rotation={[rot.x||0, rot.y||0, rot.z||0]}
            >
              <FurnitureObject
                type={obj.type}
                color={(() => {
                  // If detected color is near-white (likely a detection artifact), use type defaults
                  const hex = obj.colors?.[0]?.hex || '#B5A89A';
                  const r = parseInt(hex.slice(1,3),16);
                  const g = parseInt(hex.slice(3,5),16);
                  const b = parseInt(hex.slice(5,7),16);
                  const brightness = (r+g+b)/3;
                  // If too bright (>220) or too dark (<30), use a sensible default per type
                  if (brightness > 220 || brightness < 30) {
                    const defaults = { sofa:'#A8A19A', table:'#B5A89A', chair:'#9A9188', cabinet:'#8A7A6C', lamp:'#E0D8C8', plant:'#7A9A7A', ottoman:'#C9B8A8', shelf:'#C0A88A', artwork:'#E0D8D0', decor:'#D4C0A8' };
                    return defaults[obj.type] || '#B5A89A';
                  }
                  return hex;
                })()}
                scale={obj.scale || 1}
              />
              {selectedId === obj.id && (
                <mesh position={[0, isWall ? 0 : 0.01, isWall ? 0 : 0]} rotation={isWall ? [0,0,0] : [-Math.PI/2,0,0]}>
                  <ringGeometry args={[0.8,0.95,32]}/>
                  <meshBasicMaterial color="#A8A19A" transparent opacity={0.5}/>
                </mesh>
              )}
            </group>
          </Draggable>
        );
      })}

      <OrbitControls
        ref={orbitRef}
        makeDefault
        target={[0, -0.5, -3]}
        minPolarAngle={Math.PI/8}
        maxPolarAngle={Math.PI/2.1}
        minZoom={20}
        maxZoom={120}
        enablePan={true}
        panSpeed={0.8}
        rotateSpeed={0.6}
        zoomSpeed={0.8}
      />
    </>
  );
}

/* ─────────────────── Color Presets ─────────────────── */

const colorPresets = {
  walls: [
    {label:'White',value:'#f5f5f0'},{label:'Warm Gray',value:'#d4cfc6'},
    {label:'Sage',value:'#b5c4b1'},{label:'Blush',value:'#e8d5d0'},
    {label:'Navy',value:'#2c3e50'},{label:'Charcoal',value:'#3a3a3a'},
  ],
  floor: [
    {label:'Oak',value:'#c9a96e'},{label:'Walnut',value:'#5c4033'},
    {label:'Ash',value:'#d4c9b0'},{label:'Ebony',value:'#2c2416'},
    {label:'Marble',value:'#e8e4de'},{label:'Concrete',value:'#999'},
  ],
};

function ColorPicker({ label, colors, active, onChange }) {
  return (
    <div style={{ marginBottom:'16px' }}>
      <p style={{ fontSize:'11px', fontWeight:600, color:'rgba(255,255,255,0.6)', marginBottom:'8px', textTransform:'uppercase', letterSpacing:'0.05em' }}>{label}</p>
      <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
        {colors.map((c) => (
          <button key={c.value} onClick={() => onChange(c.value)} title={c.label}
            style={{
              width:'28px', height:'28px', borderRadius:'50%',
              border: active===c.value ? '2px solid white' : '2px solid rgba(255,255,255,0.15)',
              backgroundColor: c.value, cursor:'pointer', transition:'all 0.2s',
              transform: active===c.value ? 'scale(1.15)' : 'scale(1)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ─────────────────── Export ─────────────────── */

function useExport(canvasRef, sceneRef) {
  const exportScreenshot = useCallback(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'visionspace_3d_room.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [canvasRef]);

  const exportGLB = useCallback(() => {
    if (!sceneRef.current) return;
    const exporter = new GLTFExporter();
    exporter.parse(
      sceneRef.current,
      (glb) => {
        const blob = new Blob([glb], { type: 'model/gltf-binary' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'visionspace_room.glb';
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      },
      (err) => console.error('GLB export error:', err),
      { binary: true }
    );
  }, [sceneRef]);

  const getCanvasBlob = useCallback(() => new Promise((resolve, reject) => {
    if (!canvasRef.current) return reject('No canvas container');
    const canvas = canvasRef.current.querySelector('canvas');
    if (!canvas) return reject('No canvas element');
    canvas.toBlob(blob => blob ? resolve(blob) : reject('toBlob failed'), 'image/png');
  }), [canvasRef]);

  return { exportScreenshot, exportGLB, getCanvasBlob };
}

/* ─────────────────── Main Component ─────────────────── */

export default function ThreeDWorkspace({ objects: initialObjects, camera: cameraParams, roomColors, onClose }) {
  const [wallColor, setWallColor] = useState(roomColors?.wall || '#f5f5f0');
  const [floorColor, setFloorColor] = useState(roomColors?.floor || '#c9a96e');
  const [panelOpen, setPanelOpen] = useState(true);
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [objects, setObjects] = useState(() => initialObjects || []);
  const canvasContainerRef = useRef(null);
  const sceneRef = useRef(null);
  const { exportScreenshot, exportGLB, getCanvasBlob } = useExport(canvasContainerRef, sceneRef);

  // Fixed isometric-style camera
  const camPos = [12, 10, 12];
  const camFov = 35;

  const [renderResult, setRenderResult] = useState(null);
  const [isRendering, setIsRendering] = useState(false);
  const [renderPrompt, setRenderPrompt] = useState('photorealistic interior, cozy living room, natural lighting, warm atmosphere');
  const [renderFidelity, setRenderFidelity] = useState(60); // 0=creative, 100=faithful

  const handleDragEnd = useCallback((id, newPos) => {
    setObjects(prev => prev.map(o =>
      o.id === id ? { ...o, position: { ...o.position, x: newPos[0], z: newPos[2] } } : o
    ));
  }, []);

  const addObject = useCallback((type) => {
    const newId = Date.now();
    const isWall = type === 'artwork' || type === 'shelf';
    setObjects(prev => [...prev, {
      id: newId,
      type,
      confidence: 1.0,
      crop: null,
      cropUrl: null,
      position: { x: 0, y: isWall ? 1.5 : 0, z: isWall ? -5.85 : -2.5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: 1.0,
      colors: [{ hex: '#a08060' }],
      colorCategory: 'neutral',
    }]);
    setAddPanelOpen(false);
  }, []);

  const removeSelected = useCallback(() => {
    if (selectedId == null) return;
    setObjects(prev => prev.filter(o => o.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  const handleRotate = useCallback((degree) => {
    if (selectedId == null) return;
    setObjects(prev => prev.map(o => {
      if (o.id !== selectedId) return o;
      const currentY = o.rotation?.y || 0;
      return { ...o, rotation: { ...o.rotation, y: currentY + (degree * Math.PI / 180) } };
    }));
  }, [selectedId]);

  const handleScale = useCallback((factor) => {
    if (selectedId == null) return;
    setObjects(prev => prev.map(o => {
      if (o.id !== selectedId) return o;
      const currentScale = o.scale || 1.0;
      return { ...o, scale: Math.max(0.3, Math.min(3.5, currentScale * factor)) };
    }));
  }, [selectedId]);

  const handleObjectColor = useCallback((color) => {
    if (selectedId == null) return;
    setObjects(prev => prev.map(o => {
      if (o.id !== selectedId) return o;
      return { ...o, colors: [{ hex: color }] };
    }));
  }, [selectedId]);

  const handleScaleAbsolute = useCallback((scaleVal) => {
    if (selectedId == null) return;
    setObjects(prev => prev.map(o => {
      if (o.id !== selectedId) return o;
      return { ...o, scale: scaleVal };
    }));
  }, [selectedId]);

  const handleRotateAbsolute = useCallback((deg) => {
    if (selectedId == null) return;
    setObjects(prev => prev.map(o => {
      if (o.id !== selectedId) return o;
      return { ...o, rotation: { ...o.rotation, y: deg * Math.PI / 180 } };
    }));
  }, [selectedId]);

  const handleRenderRealistic = useCallback(async () => {
    setIsRendering(true);
    try {
      const blob = await getCanvasBlob();
      const formData = new FormData();
      formData.append('image', blob, 'room_3d.png');
      formData.append('prompt', renderPrompt);
      formData.append('wallColor', wallColor);
      formData.append('floorColor', floorColor);
      // fidelity 0→100 maps: denoise 0.95→0.60, controlnet 0.50→0.98
      // At 100%: denoise=0.60 (layout locked), controlnet=0.98 (max structure)
      // At 0%:   denoise=0.95 (full creative), controlnet=0.50 (loose)
      const t = renderFidelity / 100;
      formData.append('denoise',            String(parseFloat((0.95 - t * 0.35).toFixed(2))));
      formData.append('controlnetStrength', String(parseFloat((0.50 + t * 0.48).toFixed(2))));

      const res = await fetch('http://localhost:3001/render3d', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success && data.images?.length > 0) {
        setRenderResult(data.images[0]);
      } else {
        throw new Error(data.error || 'Render failed');
      }
    } catch (err) {
      alert('Render failed: ' + err.message);
    } finally {
      setIsRendering(false);
    }
  }, [getCanvasBlob, renderPrompt, renderFidelity, wallColor, floorColor]);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#FAF8F5' }}
    >
      <div ref={canvasContainerRef} style={{ width: '100%', height: '100%' }}>
        <Canvas
          shadows
          orthographic
          camera={{ position: [20, 20, 20], zoom: 55, near: -100, far: 500 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, preserveDrawingBuffer: true, alpha: false }}
          onPointerMissed={() => setSelectedId(null)}
        >
          <color attach="background" args={['#FAF8F5']} />
          <Scene
            objects={objects}
            wallColor={wallColor}
            floorColor={floorColor}
            selectedId={selectedId}
            onSelectObject={setSelectedId}
            onDragEnd={handleDragEnd}
            sceneRef={sceneRef}
          />
        </Canvas>
      </div>

      {/* Top bar */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, height:'56px',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'0 20px',
        background:'linear-gradient(to bottom, rgba(0,0,0,0.65), transparent)',
        pointerEvents:'none',
      }}>
        <div style={{ pointerEvents:'auto' }}>
          <button onClick={onClose} style={{
            display:'flex', alignItems:'center', gap:'8px',
            padding:'8px 16px', borderRadius:'999px',
            background:'rgba(255,255,255,0.1)', backdropFilter:'blur(12px)',
            color:'white', fontSize:'13px', fontWeight:600,
            border:'1px solid rgba(255,255,255,0.15)', cursor:'pointer',
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            Back to Studio
          </button>
        </div>

        <div style={{ pointerEvents:'auto', display:'flex', gap:'8px' }}>
          <button onClick={handleRenderRealistic} disabled={isRendering} style={{
            display:'flex', alignItems:'center', gap:'6px',
            padding:'8px 16px', borderRadius:'999px',
            background: isRendering
              ? 'rgba(255,180,0,0.3)'
              : 'linear-gradient(135deg,#e8a020,#f5c842)',
            color: isRendering ? 'rgba(255,255,255,0.6)' : '#1a1000',
            fontSize:'12px', fontWeight:700,
            border:'none', cursor: isRendering ? 'not-allowed' : 'pointer',
            transition:'all 0.2s',
          }}>
            {isRendering ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{animation:'spin 1s linear infinite'}}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Rendering...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                Render Realistic
              </>
            )}
          </button>
          <button onClick={exportScreenshot} style={{
            display:'flex', alignItems:'center', gap:'6px',
            padding:'8px 14px', borderRadius:'999px',
            background:'linear-gradient(135deg,#7C5CFF,#A9927D)',
            color:'white', fontSize:'12px', fontWeight:600,
            border:'none', cursor:'pointer',
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            Export PNG
          </button>
          <button onClick={exportGLB} style={{
            display:'flex', alignItems:'center', gap:'6px',
            padding:'8px 14px', borderRadius:'999px',
            background:'linear-gradient(135deg,#2d8a4e,#3aaf66)',
            color:'white', fontSize:'12px', fontWeight:600,
            border:'none', cursor:'pointer',
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export GLB
          </button>
          <button onClick={() => { setAddPanelOpen(p => !p); setPanelOpen(false); }} style={{
            display:'flex', alignItems:'center', gap:'6px',
            padding:'8px 14px', borderRadius:'999px',
            background:'rgba(255,255,255,0.1)', backdropFilter:'blur(12px)',
            color:'white', fontSize:'12px', fontWeight:600,
            border:'1px solid rgba(255,255,255,0.15)', cursor:'pointer',
          }}>
            + Add Object
          </button>
          <button onClick={() => { setPanelOpen(p => !p); setAddPanelOpen(false); }} style={{
            display:'flex', alignItems:'center', gap:'6px',
            padding:'8px 14px', borderRadius:'999px',
            background:'rgba(255,255,255,0.1)', backdropFilter:'blur(12px)',
            color:'white', fontSize:'12px', fontWeight:600,
            border:'1px solid rgba(255,255,255,0.15)', cursor:'pointer',
          }}>
            ⚙ Customize
          </button>
        </div>
      </div>

      {/* Render prompt bar */}
      <div style={{
        position:'absolute', top:'64px', left:'50%', transform:'translateX(-50%)',
        display:'flex', flexDirection:'column', gap:'6px', alignItems:'stretch',
        background:'rgba(10,10,20,0.82)', backdropFilter:'blur(16px)',
        border:'1px solid rgba(255,255,255,0.1)', borderRadius:'16px',
        padding:'10px 14px',
        pointerEvents:'auto', zIndex:10, minWidth:'420px',
      }}
        onPointerDown={e => e.stopPropagation()}
      >
        <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
          <input
            value={renderPrompt}
            onChange={e => setRenderPrompt(e.target.value)}
            placeholder="Describe the style to render..."
            style={{
              background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)',
              borderRadius:'8px', padding:'6px 10px',
              outline:'none', color:'white', fontSize:'12px', flex:1,
            }}
          />
          <button onClick={handleRenderRealistic} disabled={isRendering} style={{
            display:'flex', alignItems:'center', gap:'6px',
            padding:'7px 14px', borderRadius:'999px',
            background: isRendering ? 'rgba(255,180,0,0.3)' : 'linear-gradient(135deg,#e8a020,#f5c842)',
            color: isRendering ? 'rgba(255,255,255,0.5)' : '#1a1000',
            fontSize:'12px', fontWeight:700,
            border:'none', cursor: isRendering ? 'not-allowed' : 'pointer',
            whiteSpace:'nowrap', flexShrink:0,
          }}>
            {isRendering ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{animation:'spin 1s linear infinite'}}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Rendering...
              </>
            ) : <>✨ Render Realistic</>}
          </button>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <span style={{ color:'rgba(255,255,255,0.4)', fontSize:'10px', whiteSpace:'nowrap' }}>Creative</span>
          <input type="range" min={0} max={100} value={renderFidelity}
            onChange={e => setRenderFidelity(Number(e.target.value))}
            style={{ flex:1, accentColor:'#f5c842', cursor:'pointer' }}
          />
          <span style={{ color:'rgba(255,255,255,0.4)', fontSize:'10px', whiteSpace:'nowrap' }}>Faithful</span>
          <span style={{ color:'#f5c842', fontSize:'10px', fontWeight:700, minWidth:'28px', textAlign:'right' }}>
            {renderFidelity}%
          </span>
        </div>
      </div>

      {/* Right panel */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ x:300, opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:300, opacity:0 }}
            transition={{ type:'spring', stiffness:300, damping:30 }}
            style={{
              position:'absolute', top:'64px', right:'16px', bottom:'16px', width:'272px',
              background:'rgba(10,10,20,0.75)', backdropFilter:'blur(20px)',
              borderRadius:'16px', border:'1px solid rgba(255,255,255,0.1)',
              padding:'20px', overflowY:'auto',
              // Prevent panel clicks from reaching the canvas
              pointerEvents:'auto',
            }}
            onPointerDown={e => e.stopPropagation()}
          >
            <h3 style={{ color:'white', fontWeight:700, fontSize:'13px', marginBottom:'16px' }}>
              Detected Furniture ({objects.length})
            </h3>

            <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginBottom:'24px' }}>
              {objects.map((obj) => (
                <button key={obj.id}
                  onClick={() => setSelectedId(selectedId === obj.id ? null : obj.id)}
                  style={{
                    display:'flex', alignItems:'center', gap:'10px',
                    padding:'10px 12px', borderRadius:'12px',
                    background: selectedId===obj.id ? 'rgba(124,92,255,0.2)' : 'rgba(255,255,255,0.05)',
                    border: selectedId===obj.id ? '1px solid rgba(124,92,255,0.5)' : '1px solid rgba(255,255,255,0.08)',
                    cursor:'pointer', transition:'all 0.2s', textAlign:'left', width:'100%',
                  }}
                >
                  <img src={obj.cropUrl} alt={obj.type}
                    style={{ width:'44px', height:'44px', borderRadius:'8px', objectFit:'cover', border:'1px solid rgba(255,255,255,0.1)', flexShrink:0 }}
                  />
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ color:'white', fontSize:'13px', fontWeight:600, margin:0 }}>
                      {FURNITURE_LABELS[obj.type] || obj.type}
                    </p>
                    <p style={{ color:'rgba(255,255,255,0.4)', fontSize:'10px', margin:'2px 0 0' }}>
                      {Math.round((obj.confidence||0)*100)}% confidence
                    </p>
                  </div>
                  <div style={{
                    width:'18px', height:'18px', borderRadius:'50%', flexShrink:0,
                    backgroundColor: obj.colors?.[0]?.hex || '#888',
                    border:'2px solid rgba(255,255,255,0.2)',
                  }}/>
                </button>
              ))}
            </div>

            <div style={{ height:'1px', background:'rgba(255,255,255,0.08)', margin:'8px 0 16px' }}/>

            <h3 style={{ color:'white', fontWeight:700, fontSize:'13px', marginBottom:'16px' }}>Room Colors</h3>
            <ColorPicker label="Walls" colors={colorPresets.walls} active={wallColor} onChange={setWallColor}/>
            <ColorPicker label="Floor" colors={colorPresets.floor} active={floorColor} onChange={setFloorColor}/>

            <div style={{ marginTop:'16px', paddingTop:'16px', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ opacity: selectedId ? 1 : 0.3, pointerEvents: selectedId ? 'auto' : 'none', transition: 'opacity 0.2s' }}>
                <p style={{ color:'white', fontSize:'11px', fontWeight:600, marginBottom:'8px', textTransform:'uppercase', letterSpacing:'0.05em' }}>Transform Controls</p>
                <div style={{ marginBottom:'12px', background:'rgba(255,255,255,0.02)', padding:'10px', borderRadius:'8px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                    <span style={{ color:'rgba(255,255,255,0.6)', fontSize:'10px', textTransform:'uppercase', letterSpacing:'0.05em' }}>Scale</span>
                    <span style={{ color:'white', fontSize:'10px', fontWeight:600 }}>{selectedId ? ((objects.find(o => o.id === selectedId)?.scale || 1) * 100).toFixed(0) : 100}%</span>
                  </div>
                  <input type="range" min="0.3" max="3.5" step="0.05" 
                    value={selectedId ? (objects.find(o => o.id === selectedId)?.scale || 1) : 1}
                    onChange={e => handleScaleAbsolute(parseFloat(e.target.value))}
                    style={{ width:'100%', accentColor:'#A9927D', cursor:'pointer' }}
                  />
                </div>
                <div style={{ marginBottom:'16px', background:'rgba(255,255,255,0.02)', padding:'10px', borderRadius:'8px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                    <span style={{ color:'rgba(255,255,255,0.6)', fontSize:'10px', textTransform:'uppercase', letterSpacing:'0.05em' }}>Rotation</span>
                    <span style={{ color:'white', fontSize:'10px', fontWeight:600 }}>{selectedId ? Math.round(((objects.find(o => o.id === selectedId)?.rotation?.y || 0) * 180 / Math.PI)) % 360 : 0}°</span>
                  </div>
                  <input type="range" min="0" max="360" step="1" 
                    value={selectedId ? Math.round(((objects.find(o => o.id === selectedId)?.rotation?.y || 0) * 180 / Math.PI)) % 360 : 0}
                    onChange={e => handleRotateAbsolute(parseFloat(e.target.value))}
                    style={{ width:'100%', accentColor:'#A9927D', cursor:'pointer' }}
                  />
                </div>
                <div style={{ marginBottom:'16px', display:'flex', alignItems:'center', gap:'10px', background:'rgba(255,255,255,0.05)', padding:'8px 12px', borderRadius:'8px' }}>
                  <p style={{ color:'white', fontSize:'11px', fontWeight:600, margin:0, textTransform:'uppercase', letterSpacing:'0.05em', flex:1 }}>Object Tint</p>
                  <input 
                    type="color" 
                    value={selectedId ? (objects.find(o => o.id === selectedId)?.colors?.[0]?.hex || '#FFFFFF') : '#FFFFFF'}
                    onChange={(e) => handleObjectColor(e.target.value)}
                    style={{ width:'24px', height:'24px', padding:0, border:'2px solid rgba(255,255,255,0.2)', borderRadius:'50%', cursor:'pointer' }}
                  />
                </div>
                {selectedId != null && (
                  <button onClick={removeSelected} style={{
                    width:'100%', padding:'8px', borderRadius:'8px',
                    background:'rgba(220,60,60,0.15)', border:'1px solid rgba(220,60,60,0.3)',
                    color:'#ff7070', fontSize:'12px', fontWeight:600, cursor:'pointer', marginBottom:'12px',
                  }}>
                    🗑 Remove Selected
                  </button>
                )}
              </div>
              <p style={{ color:'rgba(255,255,255,0.3)', fontSize:'10px', lineHeight:'1.7' }}>
                Click object to select · Drag to move<br/>
                Scroll to zoom · Left-drag to orbit<br/>
                Right-drag to pan
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Object Panel */}
      <AnimatePresence>
        {addPanelOpen && (
          <motion.div
            initial={{ x:300, opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:300, opacity:0 }}
            transition={{ type:'spring', stiffness:300, damping:30 }}
            style={{
              position:'absolute', top:'64px', right:'16px', width:'272px',
              background:'rgba(10,10,20,0.85)', backdropFilter:'blur(20px)',
              borderRadius:'16px', border:'1px solid rgba(255,255,255,0.1)',
              padding:'20px', pointerEvents:'auto',
            }}
            onPointerDown={e => e.stopPropagation()}
          >
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px' }}>
              <h3 style={{ color:'white', fontWeight:700, fontSize:'13px', margin:0 }}>Add Furniture</h3>
              <button onClick={() => setAddPanelOpen(false)} style={{
                background:'none', border:'none', color:'rgba(255,255,255,0.4)',
                cursor:'pointer', fontSize:'18px', lineHeight:1, padding:0,
              }}>×</button>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px' }}>
              {Object.entries(FURNITURE_LABELS).map(([type, label]) => (
                <button key={type} onClick={() => addObject(type)} style={{
                  padding:'12px 8px', borderRadius:'12px',
                  background:'rgba(255,255,255,0.05)',
                  border:'1px solid rgba(255,255,255,0.1)',
                  color:'white', fontSize:'12px', fontWeight:500,
                  cursor:'pointer', transition:'all 0.15s', textAlign:'center',
                }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(124,92,255,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.05)'}
                >
                  {label}
                </button>
              ))}
            </div>
            <p style={{ color:'rgba(255,255,255,0.3)', fontSize:'10px', marginTop:'12px', lineHeight:'1.6' }}>
              Click to add to scene center.<br/>Drag to reposition.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spin keyframe */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* Render Result Lightbox */}
      <AnimatePresence>
        {renderResult && (
          <motion.div
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={() => setRenderResult(null)}
            style={{
              position:'fixed', inset:0, zIndex:200,
              background:'rgba(0,0,0,0.85)', backdropFilter:'blur(8px)',
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
              cursor:'zoom-out',
            }}
          >
            <motion.div
              initial={{ scale:0.85, opacity:0 }} animate={{ scale:1, opacity:1 }}
              exit={{ scale:0.85, opacity:0 }}
              onClick={e => e.stopPropagation()}
              style={{ position:'relative', maxWidth:'90vw', maxHeight:'85vh' }}
            >
              <img src={renderResult} alt="Realistic render"
                style={{ maxWidth:'100%', maxHeight:'80vh', borderRadius:'16px', display:'block',
                  boxShadow:'0 32px 80px rgba(0,0,0,0.6)' }}
              />
              <div style={{ display:'flex', gap:'10px', justifyContent:'center', marginTop:'16px' }}>
                <a href={renderResult} download="visionspace_render.png" onClick={e => e.stopPropagation()}
                  style={{
                    padding:'10px 20px', borderRadius:'999px',
                    background:'linear-gradient(135deg,#7C5CFF,#A9927D)',
                    color:'white', fontSize:'13px', fontWeight:600,
                    textDecoration:'none', display:'flex', alignItems:'center', gap:'6px',
                  }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Download
                </a>
                <button onClick={() => setRenderResult(null)} style={{
                  padding:'10px 20px', borderRadius:'999px',
                  background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.2)',
                  color:'white', fontSize:'13px', fontWeight:600, cursor:'pointer',
                }}>
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom hint */}
      <div style={{
        position:'absolute', bottom:'16px', left:'50%', transform:'translateX(-50%)',
        padding:'8px 16px', borderRadius:'999px',
        background:'rgba(255,255,255,0.07)', backdropFilter:'blur(12px)',
        color:'rgba(255,255,255,0.4)', fontSize:'11px', whiteSpace:'nowrap',
        pointerEvents:'none',
      }}>
        {objects.length} items detected · Drag to rearrange · Scroll to zoom
      </div>
    </motion.div>
  );
}
