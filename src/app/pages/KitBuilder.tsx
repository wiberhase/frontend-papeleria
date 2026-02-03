// src/pages/KitBuilder.tsx
import React, { useState, useRef, useEffect, Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { 
  OrbitControls, TransformControls, Grid, 
  Environment, ContactShadows, RoundedBox, 
  PerspectiveCamera, useCursor, Float
} from '@react-three/drei';
import * as THREE from 'three';
import { 
  Trash2, Monitor, Mouse, Keyboard, 
  Cpu, ShoppingBag, Armchair, LayoutTemplate, 
  Move, Rotate3d, Maximize, DollarSign, 
  Box, Coffee, Lamp, Mic, Speaker, Gamepad2, 
  Flower2, BookOpen, Image as ImageIcon,
  CheckCircle2, XCircle, Eye, EyeOff, ListFilter,
  Lock, Plus, Scissors, Calculator, PenTool, 
  Headphones, Camera, Tablet, Clock, Archive,
  Library, StickyNote, Ruler, Folder, File, Highlighter, Brush, Scroll
} from 'lucide-react';

// --- COLORES ---
const C_ACTIVE = "#06b6d4"; // Cyan
const C_INACTIVE = "#ef4444"; // Rojo
const C_DARK = "#0f172a";
const C_WOOD = "#451a03";
const WHITE = "#f8fafc";

// --- 1. MODELOS 3D BÁSICOS ---

const DeskModel = () => (
  <group>
     <RoundedBox args={[4, 0.15, 2]} radius={0.05} position={[0, 1.4, 0]}>
        <meshStandardMaterial color={C_WOOD} roughness={0.3} />
     </RoundedBox>
     <mesh position={[-1.8, 0.7, 0]}><boxGeometry args={[0.2, 1.4, 1.8]} /><meshStandardMaterial color="#111" /></mesh>
     <mesh position={[1.8, 0.7, 0]}><boxGeometry args={[0.2, 1.4, 1.8]} /><meshStandardMaterial color="#111" /></mesh>
     <mesh position={[0, 1.35, 1.01]}><boxGeometry args={[4, 0.05, 0.02]} /><meshBasicMaterial color={C_ACTIVE} toneMapped={false} /></mesh>
  </group>
);

const PCModel = () => (
  <group position={[0, 1.6, 0]}>
    <RoundedBox args={[1, 2, 2]} radius={0.05}><meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} /></RoundedBox>
    <mesh position={[0.51, 0, 0]}><boxGeometry args={[0.02, 1.8, 1.8]} /><meshPhysicalMaterial color="#fff" transmission={0.5} opacity={0.3} transparent /></mesh>
    {[0.5, 0, -0.5].map((y, i) => (
       <mesh key={i} position={[0.4, y, 0.8]} rotation={[0,0,0]}><circleGeometry args={[0.3, 32]} /><meshBasicMaterial color={C_ACTIVE} toneMapped={false} /></mesh>
    ))}
  </group>
);

const MonitorModel = () => (
  <group position={[0, 1.8, 0]}>
    <group rotation={[0, Math.PI, 0]}>
       <mesh><cylinderGeometry args={[2.2, 2.2, 1.2, 32, 1, true, 0, 1.2]} /><meshStandardMaterial color="#111" side={THREE.DoubleSide} /></mesh>
       <mesh scale={[0.98, 0.9, 0.98]}><cylinderGeometry args={[2.2, 2.2, 1.2, 32, 1, true, 0, 1.2]} /><meshBasicMaterial color="#000" side={THREE.DoubleSide} /></mesh>
    </group>
    <mesh position={[0.5, -0.7, 0.5]} rotation={[0.2, -0.6, 0]}><cylinderGeometry args={[0.08, 0.1, 0.8]} /><meshStandardMaterial color="#333" /></mesh>
  </group>
);

const ChairModel = () => (
  <group position={[0, 0.8, 0]}>
     <RoundedBox args={[1.2, 0.2, 1.2]} radius={0.1}><meshStandardMaterial color="#111" /></RoundedBox>
     <RoundedBox args={[1.1, 1.6, 0.2]} radius={0.1} position={[0, 0.9, -0.5]} rotation={[0.1, 0, 0]}><meshStandardMaterial color="#111" /></RoundedBox>
     <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[0.1, 0.1, 0.8]} /><meshStandardMaterial color="#555" /></mesh>
     <mesh position={[0, -0.9, 0]}><cylinderGeometry args={[0.6, 0.6, 0.1]} /><meshStandardMaterial color="#111" /></mesh>
  </group>
);

const ConsoleModel = () => (
   <group position={[0, 1.6, 0]} rotation={[0,0,Math.PI/2]}>
      <RoundedBox args={[0.8, 2, 0.2]} radius={0.1}><meshStandardMaterial color={WHITE} /></RoundedBox>
      <mesh position={[0,0,0]}><boxGeometry args={[0.7, 1.9, 0.21]} /><meshStandardMaterial color="#000" /></mesh>
   </group>
);

// --- TECH & DECO ---

const KeyboardModel = () => (
   <group position={[0, 1.48, 0]}>
      <RoundedBox args={[1.4, 0.05, 0.5]} radius={0.02}><meshStandardMaterial color="#222" /></RoundedBox>
      <mesh position={[0, 0.04, 0]}><boxGeometry args={[1.3, 0.02, 0.4]} /><meshStandardMaterial color="#333" /></mesh>
   </group>
);

const MouseModel = () => (
   <group position={[0, 1.48, 0]}>
      <RoundedBox args={[0.25, 0.1, 0.4]} radius={0.08}><meshStandardMaterial color="#222" /></RoundedBox>
   </group>
);

const PlantModel = () => (
   <group position={[0, 1.6, 0]}>
      <mesh><cylinderGeometry args={[0.15, 0.1, 0.25]} /><meshStandardMaterial color="#a87954" /></mesh>
      <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.15, 16, 16]} /><meshStandardMaterial color="#22c55e" roughness={0.8} /></mesh>
   </group>
);

const SpeakerModel = () => (
   <group position={[0, 1.6, 0]}>
      <RoundedBox args={[0.25, 0.4, 0.25]} radius={0.02}><meshStandardMaterial color="#222" /></RoundedBox>
      <mesh position={[0, 0.05, 0.13]} rotation={[Math.PI/2,0,0]}><ringGeometry args={[0.08, 0.1]} /><meshStandardMaterial color="#C_ACTIVE" /></mesh>
      <mesh position={[0, 0.05, 0.11]}><sphereGeometry args={[0.08, 16, 6]} /><meshStandardMaterial color="#111" /></mesh>
   </group>
);

const BooksModel = () => (
   <group position={[0, 1.55, 0]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, -0.1, 0]}><boxGeometry args={[0.6, 0.1, 0.8]} /><meshStandardMaterial color="#ef4444" /></mesh>
      <mesh position={[0.05, 0, 0]}><boxGeometry args={[0.5, 0.1, 0.7]} /><meshStandardMaterial color="#3b82f6" /></mesh>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.55, 0.1, 0.75]} /><meshStandardMaterial color="#eab308" /></mesh>
   </group>
);

const HeadsetModel = () => (
   <group position={[0, 1.7, 0]}>
      <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.05, 0.1, 0.1]} /><meshStandardMaterial color="#333" /></mesh>
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.02, 0.02, 0.8]} /><meshStandardMaterial color="#222" /></mesh>
      <group position={[0, 0.7, 0]} rotation={[0,0,Math.PI/2]}>
         <mesh><torusGeometry args={[0.2, 0.02, 16, 32, Math.PI]} /><meshStandardMaterial color={C_ACTIVE} /></mesh>
         <mesh position={[0.2, 0, 0]} rotation={[0,Math.PI/2,0]}><cylinderGeometry args={[0.1, 0.1, 0.1]} /><meshStandardMaterial color="#111" /></mesh>
         <mesh position={[-0.2, 0, 0]} rotation={[0,Math.PI/2,0]}><cylinderGeometry args={[0.1, 0.1, 0.1]} /><meshStandardMaterial color="#111" /></mesh>
      </group>
   </group>
);

const WebcamModel = () => (
   <group position={[0, 2.3, 0]}>
      <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.02, 0.05, 0.3]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0, 0, 0]} rotation={[0,Math.PI/2,0]}><capsuleGeometry args={[0.08, 0.3, 4, 8]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0, 0, 0.08]}><circleGeometry args={[0.05]} /><meshBasicMaterial color="#000" /></mesh>
      <mesh position={[0.12, 0, 0.07]}><circleGeometry args={[0.01]} /><meshBasicMaterial color="lime" /></mesh>
   </group>
);

const TabletModel = () => (
   <group position={[0, 1.48, 0]}>
      <RoundedBox args={[1.2, 0.05, 0.9]} radius={0.03}><meshStandardMaterial color="#1e293b" /></RoundedBox>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[1.1, 0.8]} /><meshStandardMaterial color="#000" roughness={0.1} /></mesh>
      <mesh position={[0.7, 0, 0]} rotation={[0,0,0.1]}><cylinderGeometry args={[0.02, 0.02, 0.6]} rotation={[Math.PI/2,0,0]} /><meshStandardMaterial color="white" /></mesh>
   </group>
);

const TrashBinModel = () => (
   <group position={[0, 0.6, 0]}>
      <mesh><cylinderGeometry args={[0.4, 0.3, 1.2, 32]} /><meshStandardMaterial color="#334155" metalness={0.6} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.55, 0]}><cylinderGeometry args={[0.3, 0.3, 0.1]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI/2,0,0]}><ringGeometry args={[0.38, 0.4]} /><meshStandardMaterial color="#ccc" /></mesh>
   </group>
);

const ClockModel = () => (
   <group position={[0, 1.55, 0]} rotation={[-0.2, 0, 0]}>
      <RoundedBox args={[0.6, 0.3, 0.1]} radius={0.05}><meshStandardMaterial color="#111" /></RoundedBox>
      <mesh position={[0, 0, 0.06]}><planeGeometry args={[0.5, 0.2]} /><meshBasicMaterial color="#000" /></mesh>
   </group>
);

const StorageBoxModel = () => (
   <group position={[0, 1.6, 0]}>
      <RoundedBox args={[0.6, 0.4, 0.6]} radius={0.02}><meshStandardMaterial color="#d97706" /></RoundedBox>
      <mesh position={[0, 0.15, 0.31]}><planeGeometry args={[0.2, 0.1]} /><meshBasicMaterial color="white" /></mesh>
   </group>
);

const MicModel = () => (
   <group position={[0, 1.7, 0]}>
      <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.12, 0.15, 0.05]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.02, 0.02, 0.6]} /><meshStandardMaterial color="#333" /></mesh>
      <mesh position={[0, 0.6, 0]}><capsuleGeometry args={[0.08, 0.25, 4, 8]} /><meshStandardMaterial color="#222" metalness={0.8} /></mesh>
      <mesh position={[0, 0.65, 0.08]}><circleGeometry args={[0.015]} /><meshBasicMaterial color="red" /></mesh>
   </group>
);

const LampModel = () => (
   <group position={[0, 1.5, 0]}>
      <mesh><cylinderGeometry args={[0.12, 0.15, 0.05]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.02, 0.02, 0.6]} /><meshStandardMaterial color="#222" /></mesh>
      <group position={[0.2, 0.6, 0]} rotation={[0,0,-0.5]}>
         <mesh rotation={[0,0,1.5]}><coneGeometry args={[0.15, 0.4, 32, 1, true]} /><meshStandardMaterial color="#111" side={THREE.DoubleSide} /></mesh>
         <pointLight color="#fcd34d" distance={3} intensity={3} position={[0.2, -0.1, 0]} />
      </group>
   </group>
);

const CoffeeModel = () => (
   <group position={[0, 1.55, 0]}>
      <mesh><cylinderGeometry args={[0.1, 0.08, 0.2]} /><meshStandardMaterial color={WHITE} /></mesh>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.09]} /><meshStandardMaterial color="#3f2e18" /></mesh>
      <Float speed={2} rotationIntensity={0} floatIntensity={0.5}>
         <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.03]} /><meshBasicMaterial color="#fff" transparent opacity={0.3} /></mesh>
      </Float>
   </group>
);

// --- COLECCIÓN DE PAPELERÍA (NUEVOS MODELOS V16) ---

const NotebookModel = () => (
   <group position={[0, 1.48, 0]}>
      <RoundedBox args={[0.6, 0.05, 0.8]} radius={0.02}><meshStandardMaterial color="#2563eb" /></RoundedBox>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.55, 0.01, 0.75]} /><meshStandardMaterial color="#fff" /></mesh>
      <mesh position={[-0.28, 0.04, 0]}><cylinderGeometry args={[0.03, 0.03, 0.75]} rotation={[Math.PI/2,0,0]} /><meshStandardMaterial color="#333" /></mesh>
   </group>
);

const StaplerModel = () => (
   <group position={[0, 1.55, 0]}>
      <RoundedBox args={[0.15, 0.1, 0.4]} radius={0.02}><meshStandardMaterial color="#dc2626" /></RoundedBox>
      <mesh position={[0, -0.05, 0]}><boxGeometry args={[0.15, 0.02, 0.4]} /><meshStandardMaterial color="#999" /></mesh>
   </group>
);

const PencilHolderModel = () => (
   <group position={[0, 1.6, 0]}>
      <mesh><cylinderGeometry args={[0.12, 0.1, 0.3]} /><meshStandardMaterial color="#334155" /></mesh>
      <mesh position={[0.03, 0.15, 0.03]} rotation={[0.1,0,0]}><cylinderGeometry args={[0.015, 0.015, 0.4]} /><meshStandardMaterial color="#facc15" /></mesh>
      <mesh position={[-0.03, 0.15, -0.03]} rotation={[-0.1,0,0]}><cylinderGeometry args={[0.015, 0.015, 0.4]} /><meshStandardMaterial color="#ef4444" /></mesh>
   </group>
);

const CalculatorModel = () => (
   <group position={[0, 1.48, 0]}>
      <RoundedBox args={[0.35, 0.04, 0.5]} radius={0.02}><meshStandardMaterial color="#1e293b" /></RoundedBox>
      <mesh position={[0, 0.021, -0.15]}><boxGeometry args={[0.28, 0.01, 0.1]} /><meshStandardMaterial color="#84cc16" /></mesh>
      <mesh position={[0, 0.021, 0.1]}><boxGeometry args={[0.28, 0.01, 0.25]} /><meshStandardMaterial color="#475569" /></mesh>
   </group>
);

const StickyNotesModel = () => (
   <group position={[0, 1.48, 0]}>
      <RoundedBox args={[0.3, 0.05, 0.3]} radius={0.01}><meshStandardMaterial color="#facc15" /></RoundedBox>
   </group>
);

const RulerModel = () => (
   <group position={[0, 1.48, 0]}>
      <boxGeometry args={[1, 0.01, 0.1]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
   </group>
);

const FolderModel = () => (
   <group position={[0, 1.48, 0]}>
      <boxGeometry args={[0.8, 0.02, 0.6]} />
      <meshStandardMaterial color="#f59e0b" />
      <mesh position={[-0.3, 0.01, 0]}><boxGeometry args={[0.1, 0.01, 0.6]} /><meshStandardMaterial color="#d97706" /></mesh>
   </group>
);

const PaperStackModel = () => (
   <group position={[0, 1.5, 0]}>
      <boxGeometry args={[0.7, 0.1, 0.9]} />
      <meshStandardMaterial color="#fff" />
   </group>
);

const TapeDispenserModel = () => (
   <group position={[0, 1.55, 0]}>
      <RoundedBox args={[0.2, 0.15, 0.4]} radius={0.05}><meshStandardMaterial color="#111" /></RoundedBox>
      <mesh position={[0, 0.1, 0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.1, 0.1, 0.1]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.5}/></mesh>
   </group>
);

const HighlighterModel = () => (
   <group position={[0, 1.48, 0]}>
      <capsuleGeometry args={[0.03, 0.3, 4, 8]} />
      <meshStandardMaterial color="#a3e635" />
   </group>
);

const BrushModel = () => (
   <group position={[0, 1.48, 0]}>
      <cylinderGeometry args={[0.01, 0.02, 0.6]} />
      <meshStandardMaterial color="#854d0e" />
      <mesh position={[0, 0.3, 0]}><coneGeometry args={[0.03, 0.1]} /><meshStandardMaterial color="#111" /></mesh>
   </group>
);

// --- 2. SELECTOR ---

function SelectableItem({ item, isSelected, onSelect }: any) {
  const [hovered, setHover] = useState(false);
  useCursor(hovered);
  const statusColor = item.included ? C_ACTIVE : C_INACTIVE;

  const getModel = () => {
     switch(item.type) {
        case 'desk': return <DeskModel />;
        case 'chair': return <ChairModel />;
        case 'pc': return <PCModel />;
        case 'monitor': return <MonitorModel />;
        case 'console': return <ConsoleModel />;
        case 'mic': return <MicModel />;
        case 'lamp': return <LampModel />;
        case 'coffee': return <CoffeeModel />;
        case 'keyboard': return <KeyboardModel />;
        case 'mouse': return <MouseModel />;
        case 'plant': return <PlantModel />;
        case 'speaker': return <SpeakerModel />;
        case 'books': return <BooksModel />;
        case 'headset': return <HeadsetModel />;
        case 'webcam': return <WebcamModel />;
        case 'tablet': return <TabletModel />;
        case 'trash': return <TrashBinModel />;
        case 'clock': return <ClockModel />;
        case 'box': return <StorageBoxModel />;
        
        // PAPELERÍA
        case 'notebook': return <NotebookModel />;
        case 'stapler': return <StaplerModel />;
        case 'pencil': return <PencilHolderModel />;
        case 'calc': return <CalculatorModel />;
        case 'sticky': return <StickyNotesModel />;
        case 'ruler': return <RulerModel />;
        case 'folder': return <FolderModel />;
        case 'paper': return <PaperStackModel />;
        case 'tape': return <TapeDispenserModel />;
        case 'marker': return <HighlighterModel />;
        case 'brush': return <BrushModel />;
        
        default: return <group position={[0,1,0]}><Box color="white" /></group>;
     }
  };

  return (
    <group
      onClick={(e) => { e.stopPropagation(); onSelect(item.id); }}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      {getModel()}
      
      {item.included && <pointLight position={[0, 2, 0]} distance={4} intensity={2} color={C_ACTIVE} />}
      
      {isSelected && (
         <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[2.5, 3, 2.5]} />
            <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={2} wireframe transparent opacity={0.8} toneMapped={false} />
         </mesh>
      )}
    </group>
  );
}

// --- 3. ESCENA ---

function Scene({ items, setItems, selectedId, setSelectedId, mode, visibilityMode }: any) {
  const orbitRef = useRef<any>(null);
  const transformRef = useRef<any>(null);

  const handleMouseDown = () => { if(orbitRef.current) orbitRef.current.enabled = false; };
  const handleMouseUp = () => {
     if(orbitRef.current) orbitRef.current.enabled = true;
     if(transformRef.current && transformRef.current.object && selectedId) {
        const obj = transformRef.current.object;
        if(obj.position.y < 0) obj.position.y = 0;
        setItems((prev: any[]) => prev.map(item => item.id === selectedId ? {
              ...item,
              pos: [obj.position.x, obj.position.y, obj.position.z],
              rot: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
              scale: [obj.scale.x, obj.scale.y, obj.scale.z]
           } : item
        ));
     }
  };

  const visibleItems = items.filter((item: any) => {
      if (visibilityMode === 'all') return true;
      if (visibilityMode === 'included') return item.included;
      if (visibilityMode === 'excluded') return !item.included;
      return true;
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[8, 10, 12]} fov={45} />
      <OrbitControls ref={orbitRef} makeDefault maxPolarAngle={Math.PI / 2.1} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} />
      <pointLight position={[-10, 5, -5]} intensity={2} color={C_ACTIVE} />
      <Environment preset="city" />
      <Grid args={[30, 30]} cellSize={1} cellThickness={1} cellColor="#334155" sectionSize={5} sectionColor={C_ACTIVE} fadeDistance={20} position={[0, -0.01, 0]} />
      <ContactShadows opacity={0.5} scale={40} blur={2} color="#000" />

      {visibleItems.map((item: any) => (
         <group key={item.id}>
            {selectedId === item.id ? (
               <TransformControls 
                  ref={transformRef}
                  object={undefined}
                  position={item.pos} rotation={item.rot} scale={item.scale}
                  mode={mode}
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                  size={1}
               >
                  <SelectableItem item={item} isSelected={true} onSelect={setSelectedId} />
               </TransformControls>
            ) : (
               <group position={item.pos} rotation={item.rot} scale={item.scale}>
                  <SelectableItem item={item} isSelected={false} onSelect={setSelectedId} />
               </group>
            )}
         </group>
      ))}
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, -0.02, 0]} onClick={() => setSelectedId(null)}>
         <planeGeometry args={[100, 100]} />
         <meshBasicMaterial visible={false} />
      </mesh>
    </>
  );
}

// --- 4. UI PRINCIPAL ---

export default function KitBuilder() {
  const [items, setItems] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [mode, setMode] = useState<'translate' | 'rotate' | 'scale'>('translate');
  const [visibilityMode, setVisibilityMode] = useState<'all' | 'included' | 'excluded'>('all');
  const [showStationery, setShowStationery] = useState(false);

  useEffect(() => {
     setItems([{ id: 1, type: 'desk', name: 'Escritorio', price: 3500, included: true, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1,1,1] }]);
  }, []);

  const selectedItem = useMemo(() => items.find(i => i.id === selectedId), [selectedId, items]);
  const totalPrice = useMemo(() => items.reduce((acc, i) => i.included ? acc + (i.price || 0) : acc, 0), [items]);

  const addItem = (type: string, name: string, price: number) => {
    const id = Date.now();
    const pos = [(Math.random()-0.5)*4, 0, (Math.random()-0.5)*4];
    setItems(prev => [...prev, { id, type, name, price, included: true, pos, rot: [0,0,0], scale: [1,1,1] }]);
    setSelectedId(id);
    setShowStationery(false); 
  };

  const updateItemData = (key: string, value: any) => {
     if(selectedId) {
        setItems(prev => prev.map(i => i.id === selectedId ? { ...i, [key]: value } : i));
     }
  };

  const deleteSelected = () => {
    if (selectedId) {
       setItems(prev => prev.filter(i => i.id !== selectedId));
       setSelectedId(null);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#020617', overflow: 'hidden', position: 'relative' }}>
      
      <div style={{ position: 'absolute', inset: 0 }}>
        <Canvas shadows dpr={[1, 1.5]} gl={{ toneMappingExposure: 1.2 }}>
           <color attach="background" args={['#020617']} />
           <Suspense fallback={null}>
              <Scene items={items} setItems={setItems} selectedId={selectedId} setSelectedId={setSelectedId} mode={mode} visibilityMode={visibilityMode} />
           </Suspense>
        </Canvas>
      </div>

      {/* Header */}
      <div className="absolute top-0 w-full p-6 flex justify-between pointer-events-none z-10">
         <div className="pointer-events-auto">
            <h1 className="text-4xl font-black text-white drop-shadow-md">OROZCO <span style={{color: C_ACTIVE}}>COTIZADOR</span></h1>
         </div>
         <div className="bg-slate-900/90 backdrop-blur border-b-4 border-cyan-500 p-4 rounded-xl shadow-2xl pointer-events-auto">
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest text-right">Total Aprobado</p>
            <div className="flex items-center text-4xl font-mono font-bold text-white justify-end">
               <DollarSign size={24} className="text-cyan-500"/>
               {totalPrice.toLocaleString()}
            </div>
         </div>
      </div>

      {/* Paneles Laterales */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-4 pointer-events-auto">
         <div className="bg-slate-900/95 backdrop-blur p-3 rounded-2xl border border-white/10 shadow-xl flex flex-col gap-2">
            <p className="text-[9px] text-gray-500 font-bold text-center mb-1">GIZMOS</p>
            <GizmoBtn active={mode === 'translate'} onClick={() => setMode('translate')} icon={<Move size={20}/>} label="Mover" />
            <GizmoBtn active={mode === 'rotate'} onClick={() => setMode('rotate')} icon={<Rotate3d size={20}/>} label="Rotar" />
            <GizmoBtn active={mode === 'scale'} onClick={() => setMode('scale')} icon={<Maximize size={20}/>} label="Escalar" />
         </div>
         <div className="bg-slate-900/95 backdrop-blur p-3 rounded-2xl border border-white/10 shadow-xl flex flex-col gap-2">
            <p className="text-[9px] text-gray-500 font-bold text-center mb-1">VISIBILIDAD</p>
            <GizmoBtn active={visibilityMode === 'all'} onClick={() => setVisibilityMode('all')} icon={<ListFilter size={20}/>} label="Todos" />
            <GizmoBtn active={visibilityMode === 'included'} onClick={() => setVisibilityMode('included')} icon={<Eye size={20}/>} label="Incluidos" color={C_ACTIVE} />
            <GizmoBtn active={visibilityMode === 'excluded'} onClick={() => setVisibilityMode('excluded')} icon={<EyeOff size={20}/>} label="Excluidos" color={C_INACTIVE} />
         </div>
      </div>

      {/* Panel Edición */}
      {selectedItem && (
         <div className="absolute right-6 top-1/2 -translate-y-1/2 z-10 w-64 pointer-events-auto animate-in slide-in-from-right-10 fade-in duration-300">
            <div className={`bg-slate-900/95 backdrop-blur p-5 rounded-2xl border shadow-2xl ${selectedItem.included ? 'border-cyan-500/50' : 'border-red-500/50'}`}>
               <p className="text-xs text-cyan-400 font-bold uppercase mb-2">Editar Producto</p>
               <h3 className="text-white font-bold text-xl mb-6 leading-tight break-words">{selectedItem.name}</h3>
               <div className="mb-6">
                  <p className="text-[10px] text-gray-400 uppercase mb-2 font-bold tracking-wider">Incluir o no</p>
                  <button onClick={() => updateItemData('included', !selectedItem.included)} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all shadow-md group ${selectedItem.included ? 'bg-cyan-600 hover:bg-cyan-500 text-white' : 'bg-red-900/80 hover:bg-red-800 text-red-100'}`}>
                     <span className="text-sm font-bold tracking-wide">{selectedItem.included ? 'SI, INCLUIR' : 'NO, EXCLUIR'}</span>
                     <div className="bg-black/20 p-1 rounded-full">{selectedItem.included ? <CheckCircle2 size={18}/> : <XCircle size={18}/>}</div>
                  </button>
               </div>
               <div className="mb-6">
                  <p className="text-[10px] text-gray-400 uppercase mb-2 font-bold tracking-wider">Precio Unitario</p>
                  <div className="flex items-center bg-black/40 rounded-xl border border-white/10 px-4 py-3 opacity-80">
                     <DollarSign size={16} className="text-gray-500 mr-2"/>
                     <input type="number" value={selectedItem.price} readOnly className="bg-transparent text-gray-300 font-mono font-bold w-full text-lg focus:outline-none cursor-default" />
                     <Lock size={14} className="text-gray-600 ml-2" />
                  </div>
               </div>
               <button onClick={deleteSelected} className="w-full flex items-center justify-center p-3 rounded-xl bg-slate-800 text-gray-400 hover:bg-red-600 hover:text-white transition-all text-xs font-bold gap-2 group border border-white/5">
                  <Trash2 size={16} className="group-hover:animate-bounce"/> ELIMINAR
               </button>
            </div>
         </div>
      )}

      {/* MENÚ FLOTANTE "EXTRAS & PAPELERÍA" */}
      {showStationery && (
         <div className="absolute bottom-36 right-8 z-50 bg-slate-900/95 backdrop-blur border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl animate-in slide-in-from-bottom-5 fade-in max-h-[60vh] overflow-y-auto scrollbar-hide w-72">
            <p className="text-[9px] text-gray-500 font-bold uppercase text-center mb-1 tracking-widest">EXTRAS & PAPELERÍA</p>
            <div className="grid grid-cols-3 gap-2">
               <CatalogBtn icon={<Tablet size={14}/>} label="Tablet" price={4000} onClick={() => addItem('tablet', 'Tableta', 4000)} />
               <CatalogBtn icon={<Clock size={14}/>} label="Reloj" price={250} onClick={() => addItem('clock', 'Reloj', 250)} />
               <CatalogBtn icon={<Trash2 size={14}/>} label="Bote" price={100} onClick={() => addItem('trash', 'Papelera', 100)} />
               <CatalogBtn icon={<Camera size={14}/>} label="Webcam" price={1200} onClick={() => addItem('webcam', 'Webcam', 1200)} />
               <CatalogBtn icon={<Archive size={14}/>} label="Caja" price={150} onClick={() => addItem('box', 'Caja Org.', 150)} />
               <CatalogBtn icon={<Library size={14}/>} label="Libros" price={200} onClick={() => addItem('books', 'Pack Libros', 200)} />
               <CatalogBtn icon={<StickyNote size={14}/>} label="Post-its" price={50} onClick={() => addItem('sticky', 'Notas Adhesivas', 50)} />
               <CatalogBtn icon={<Ruler size={14}/>} label="Regla" price={40} onClick={() => addItem('folder', 'Carpeta', 40)} />
               <CatalogBtn icon={<CheckCircle2 size={14}/>} label="Cinta" price={45} onClick={() => addItem('tape', 'Cinta Adhesiva', 45)} />
               <CatalogBtn icon={<BookOpen size={14}/>} label="Libreta" price={150} onClick={() => addItem('notebook', 'Libreta', 150)} />
               <CatalogBtn icon={<Scissors size={14}/>} label="Grapadora" price={120} onClick={() => addItem('stapler', 'Grapadora', 120)} />
               <CatalogBtn icon={<PenTool size={14}/>} label="Lapicera" price={80} onClick={() => addItem('pencil', 'Lapicera', 80)} />
               <CatalogBtn icon={<Calculator size={14}/>} label="Calc" price={200} onClick={() => addItem('calc', 'Calculadora', 200)} />
            </div>
         </div>
      )}

      {/* DOCK INFERIOR (Subido a bottom-24) */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 w-full max-w-5xl px-4 pointer-events-none">
         <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex items-center gap-2 shadow-2xl pointer-events-auto overflow-x-auto scrollbar-hide">
            <CategoryLabel label="SETUP" />
            <CatalogBtn icon={<LayoutTemplate size={16}/>} label="Mesa" price={3500} onClick={() => addItem('desk', 'Escritorio Pro', 3500)} />
            <CatalogBtn icon={<Armchair size={16}/>} label="Silla" price={2800} onClick={() => addItem('chair', 'Silla Ergo', 2800)} />
            
            <div className="w-px h-6 bg-white/20 mx-1"></div>
            
            <CategoryLabel label="TECH" />
            <CatalogBtn icon={<Cpu size={16}/>} label="PC" price={15000} onClick={() => addItem('pc', 'PC Master', 15000)} highlight />
            <CatalogBtn icon={<Monitor size={16}/>} label="Monitor" price={5500} onClick={() => addItem('monitor', 'Monitor Ultra', 5500)} />
            <CatalogBtn icon={<Keyboard size={16}/>} label="Teclado" price={1500} onClick={() => addItem('keyboard', 'Teclado Mecánico', 1500)} />
            <CatalogBtn icon={<Mouse size={16}/>} label="Mouse" price={800} onClick={() => addItem('mouse', 'Mouse Gamer', 800)} />
            <CatalogBtn icon={<Gamepad2 size={16}/>} label="Consola" price={12000} onClick={() => addItem('console', 'PS5 Pro', 12000)} />
            
            <div className="w-px h-6 bg-white/20 mx-1"></div>
            
            <CategoryLabel label="AUDIO" />
            <CatalogBtn icon={<Headphones size={16}/>} label="Headset" price={1800} onClick={() => addItem('headset', 'Audífonos Pro', 1800)} />
            <CatalogBtn icon={<Mic size={16}/>} label="Mic" price={1800} onClick={() => addItem('mic', 'Micrófono', 1800)} />
            <CatalogBtn icon={<Speaker size={16}/>} label="Speaker" price={1200} onClick={() => addItem('speaker', 'Altavoz Desk', 1200)} />
            
            <div className="w-px h-6 bg-white/20 mx-1"></div>
            
            <CategoryLabel label="DECO" />
            <CatalogBtn icon={<Lamp size={16}/>} label="Luz" price={400} onClick={() => addItem('lamp', 'Lámpara', 400)} />
            <CatalogBtn icon={<Flower2 size={16}/>} label="Planta" price={150} onClick={() => addItem('plant', 'Suculenta', 150)} />
            <CatalogBtn icon={<Coffee size={16}/>} label="Café" price={50} onClick={() => addItem('coffee', 'Café', 50)} />

            {/* BOTONES ACCIÓN */}
            <div className="ml-auto pl-4 border-l border-white/10 flex gap-2 relative">
               <button onClick={() => setShowStationery(!showStationery)} className={`h-9 w-9 flex items-center justify-center rounded-xl transition-all ${showStationery ? 'bg-cyan-600 text-white' : 'bg-white/10 text-gray-400 hover:text-white'}`}>
                  <Plus size={18} />
               </button>
               <button className="h-9 px-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95 whitespace-nowrap text-xs">
                  <ShoppingBag size={14} /> <span>Pagar</span>
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}

// UI HELPERS
const GizmoBtn = ({ active, onClick, icon, label, color }: any) => (
  <button onClick={onClick} title={label} style={{ color: active ? (color || '#fff') : '#94a3b8' }} className={`p-3 rounded-lg transition-all ${active ? 'bg-white/10' : 'bg-white/5 hover:bg-white/10'}`}>{icon}</button>
);
const CategoryLabel = ({ label }: { label: string }) => (<span className="text-[8px] font-bold text-gray-500 uppercase writing-vertical-lr rotate-0 hidden md:block mx-1 tracking-widest">{label}</span>);
const CatalogBtn = ({ icon, label, price, onClick, highlight }: any) => (
  <button onClick={onClick} className="flex flex-col items-center justify-center w-14 h-14 rounded-xl hover:bg-white/5 transition-all flex-shrink-0 group relative">
     <div className={`w-8 h-8 ${highlight ? 'bg-cyan-900/50 border-cyan-500' : 'bg-slate-800 border-white/10'} border rounded-lg flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>{icon}</div>
     <span className="mt-1 text-[7px] font-bold text-gray-400 group-hover:text-cyan-400 uppercase">{label}</span>
  </button>
);