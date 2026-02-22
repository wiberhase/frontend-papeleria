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
  Trash2, 
  ShoppingBag, 
  Move, Rotate3d, Maximize, DollarSign, 
  Box, Lamp, 
  Flower2, BookOpen, Image as ImageIcon,
  CheckCircle2, XCircle, Eye, EyeOff, ListFilter,
  Lock, Calculator, PenTool, 
  Clock, Archive,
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



// --- TECH & DECO ---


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



const BooksModel = () => (
   <group position={[0, 1.55, 0]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, -0.1, 0]}><boxGeometry args={[0.6, 0.1, 0.8]} /><meshStandardMaterial color="#ef4444" /></mesh>
      <mesh position={[0.05, 0, 0]}><boxGeometry args={[0.5, 0.1, 0.7]} /><meshStandardMaterial color="#3b82f6" /></mesh>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.55, 0.1, 0.75]} /><meshStandardMaterial color="#eab308" /></mesh>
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



// --- COLECCIÓN DE PAPELERÍA (NUEVOS MODELOS V16) ---

const NotebookModel = () => (
   <group position={[0, 1.48, 0]}>
      <RoundedBox args={[0.6, 0.05, 0.8]} radius={0.02}><meshStandardMaterial color="#2563eb" /></RoundedBox>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.55, 0.01, 0.75]} /><meshStandardMaterial color="#fff" /></mesh>
      <mesh position={[-0.28, 0.04, 0]}><cylinderGeometry args={[0.03, 0.03, 0.75]} rotation={[Math.PI/2,0,0]} /><meshStandardMaterial color="#333" /></mesh>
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

        case 'lamp': return <LampModel />;

        case 'mouse': return <MouseModel />;
        case 'plant': return <PlantModel />;
        case 'books': return <BooksModel />;

        case 'clock': return <ClockModel />;
        case 'box': return <StorageBoxModel />;
        
        // PAPELERÍA
        case 'notebook': return <NotebookModel />;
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
   // Se inicializa con precio 0 para que no sume al total
   setItems([{ 
      id: 1, 
      type: 'desk', 
      name: 'Mesa de Trabajo', 
      price: 0, 
      included: true, 
      pos: [0, 0, 0], 
      rot: [0, 0, 0], 
      scale: [1, 1, 1] 
   }]);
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
    <div className="relative w-full h-screen bg-[#020617] overflow-hidden font-sans select-none">
      
      {/* 1. CANVAS 3D (Fondo - Intacto) */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows dpr={[1, 2]} gl={{ toneMappingExposure: 1.2 }}>
           <color attach="background" args={['#020617']} />
           <Suspense fallback={null}>
              <Scene items={items} setItems={setItems} selectedId={selectedId} setSelectedId={setSelectedId} mode={mode} visibilityMode={visibilityMode} />
           </Suspense>
        </Canvas>
      </div>

      {/* 2. HEADER (Ajustado: Textos responsivos) */}
      <div className="absolute top-0 w-full p-4 md:p-6 flex justify-between items-start pointer-events-none z-20">
         <div className="pointer-events-auto">
            <h1 className="text-2xl md:text-4xl font-black text-white drop-shadow-md leading-tight">
              OROZCO <br className="md:hidden"/>
              <span style={{color: C_ACTIVE}}>COTIZADOR</span>
            </h1>
         </div>
         
         <div className="bg-slate-900/90 backdrop-blur-md border-b-2 md:border-b-4 border-cyan-500 p-2 md:p-4 rounded-xl shadow-2xl pointer-events-auto text-right min-w-[100px] md:min-w-[140px]">
            <p className="text-[8px] md:text-[10px] text-gray-400 uppercase font-bold tracking-widest">Total Aprobado</p>
            <div className="flex items-center justify-end text-xl md:text-4xl font-mono font-bold text-white gap-1">
               <DollarSign className="text-cyan-500 w-4 h-4 md:w-6 md:h-6"/>
               {totalPrice.toLocaleString()}
            </div>
         </div>
      </div>

      {/* 3. BARRA LATERAL IZQUIERDA (Ajustado: Más pequeña en móvil) */}
      <div className="absolute left-3 top-24 md:left-6 md:top-1/2 md:-translate-y-1/2 z-10 flex flex-col gap-3 pointer-events-auto">
         <div className="bg-slate-900/95 backdrop-blur p-2 md:p-3 rounded-xl md:rounded-2xl border border-white/10 shadow-xl flex flex-col gap-2">
            <p className="text-[7px] md:text-[9px] text-gray-500 font-bold text-center mb-1">GIZMOS</p>
            <GizmoBtn active={mode === 'translate'} onClick={() => setMode('translate')} icon={<Move size={18}/>} label="Mover" />
            <GizmoBtn active={mode === 'rotate'} onClick={() => setMode('rotate')} icon={<Rotate3d size={18}/>} label="Rotar" />
            <GizmoBtn active={mode === 'scale'} onClick={() => setMode('scale')} icon={<Maximize size={18}/>} label="Escalar" />
         </div>
         <div className="bg-slate-900/95 backdrop-blur p-2 md:p-3 rounded-xl md:rounded-2xl border border-white/10 shadow-xl flex flex-col gap-2">
            <p className="text-[7px] md:text-[9px] text-gray-500 font-bold text-center mb-1">VER</p>
            <GizmoBtn active={visibilityMode === 'all'} onClick={() => setVisibilityMode('all')} icon={<ListFilter size={18}/>} label="Todos" />
            <GizmoBtn active={visibilityMode === 'included'} onClick={() => setVisibilityMode('included')} icon={<Eye size={18}/>} label="Incluidos" color={C_ACTIVE} />
            <GizmoBtn active={visibilityMode === 'excluded'} onClick={() => setVisibilityMode('excluded')} icon={<EyeOff size={18}/>} label="Excluidos" color={C_INACTIVE} />
         </div>
      </div>

      {/* 4. PANEL DE EDICIÓN (Ajustado: Abajo en móvil, Derecha en PC) */}
      {selectedItem && selectedItem.type !== 'desk' && (
         <div className="absolute z-20 pointer-events-auto 
                         bottom-32 left-4 right-4 md:left-auto md:bottom-auto md:top-1/2 md:right-6 md:-translate-y-1/2 md:w-64
                         animate-in slide-in-from-bottom-10 md:slide-in-from-right-10 fade-in duration-300">
            
            <div className={`bg-slate-900/95 backdrop-blur p-4 md:p-5 rounded-2xl border shadow-2xl ${selectedItem.included ? 'border-cyan-500/50' : 'border-red-500/50'}`}>
               <div className="flex justify-between items-start mb-2 md:mb-4">
                  <div>
                     <p className="text-[10px] text-cyan-400 font-bold uppercase">Editando</p>
                     <h3 className="text-white font-bold text-lg md:text-xl leading-tight line-clamp-1">{selectedItem.name}</h3>
                  </div>
                  <button onClick={() => setSelectedId(null)} className="text-slate-500 hover:text-white p-1"><XCircle size={20}/></button>
               </div>
               
               <div className="space-y-3">
                  {/* Botón Incluir */}
                  <button onClick={() => updateItemData('included', !selectedItem.included)} 
                          className={`w-full flex items-center justify-between px-3 py-2 md:px-4 md:py-3 rounded-xl transition-all shadow-md active:scale-95 ${selectedItem.included ? 'bg-cyan-600 text-white' : 'bg-red-900/80 text-red-100'}`}>
                     <span className="text-xs md:text-sm font-bold tracking-wide">{selectedItem.included ? 'INCLUIDO' : 'EXCLUIDO'}</span>
                     <div className="bg-black/20 p-1 rounded-full">{selectedItem.included ? <CheckCircle2 size={16}/> : <XCircle size={16}/>}</div>
                  </button>

                  {/* Precio */}
                  <div className="flex items-center bg-black/40 rounded-xl border border-white/10 px-3 py-2 md:px-4 md:py-3">
                     <DollarSign size={14} className="text-gray-500 mr-2"/>
                     <span className="text-gray-300 font-mono font-bold text-sm md:text-lg">{selectedItem.price}</span>
                     <Lock size={12} className="text-gray-600 ml-auto" />
                  </div>

                  {/* Eliminar */}
                  <button onClick={deleteSelected} className="w-full flex items-center justify-center p-2 rounded-xl bg-slate-800/50 text-gray-400 hover:bg-red-600/90 hover:text-white transition-all text-xs font-bold gap-2 border border-white/5">
                     <Trash2 size={14}/> QUITAR
                  </button>
               </div>
            </div>
         </div>
      )}

{/* 5. DOCK DE CATÁLOGO (Elevado significativamente para máxima visibilidad en móvil) */}
<div className="absolute bottom-28 md:bottom-18 left-0 w-full px-2 md:px-4 z-20 pointer-events-none"> 
    
          <div className="max-w-5xl mx-auto pointer-events-auto">
            <div className="bg-slate-900/85 backdrop-blur-xl border border-white/10 p-2 rounded-2xl md:rounded-3xl shadow-2xl flex items-center gap-2 overflow-x-auto custom-scrollbar h-20 md:h-24 px-4">
                
                <div className="flex flex-col justify-center px-1 md:px-2 shrink-0">
                   <span className="text-[6px] md:text-[8px] font-bold text-gray-500 uppercase tracking-widest writing-vertical-lr hidden md:block">Catálogo</span>
                   <span className="text-[9px] md:text-[10px] font-bold text-cyan-400">ADD</span>
                </div>

                {/* Botones de Productos */}
                <CatalogBtn icon={<BookOpen size={18}/>} label="Libreta" onClick={() => addItem('notebook', 'Libreta', 150)} />
                <CatalogBtn icon={<PenTool size={18}/>} label="Pluma" onClick={() => addItem('pencil', 'Lapicera', 80)} />
                <CatalogBtn icon={<Calculator size={18}/>} label="Calc" onClick={() => addItem('calc', 'Calculadora', 200)} />
                <CatalogBtn icon={<Clock size={18}/>} label="Reloj" onClick={() => addItem('clock', 'Reloj', 250)} />
                <CatalogBtn icon={<StickyNote size={18}/>} label="Notas" onClick={() => addItem('sticky', 'Post-its', 50)} />
                <CatalogBtn icon={<Archive size={18}/>} label="Caja" onClick={() => addItem('box', 'Caja', 150)} />
                <CatalogBtn icon={<Folder size={18}/>} label="Carpeta" onClick={() => addItem('folder', 'Carpeta', 40)} />
                <CatalogBtn icon={<Library size={18}/>} label="Libros" onClick={() => addItem('books', 'Libros', 200)} />
                <CatalogBtn icon={<Lamp size={18}/>} label="Lámpara" onClick={() => addItem('lamp', 'Lámpara', 400)} />
                <CatalogBtn icon={<Flower2 size={18}/>} label="Planta" onClick={() => addItem('plant', 'Planta', 150)} />

                {/* Botón Final */}
                <div className="w-px h-8 bg-white/10 mx-1 shrink-0"></div>
                <button className="h-full px-4 md:px-5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold flex flex-col items-center justify-center shadow-lg transition-all active:scale-95 shrink-0 ml-auto">
                   <ShoppingBag size={18} className="mb-0.5" /> 
                   <span className="text-[8px] md:text-[9px]">COTIZAR</span>
                </button>
            </div>
          </div>
      </div>
    
    </div>
  );
}

// --- UI HELPERS (Ajustados para móvil) ---

const GizmoBtn = ({ active, onClick, icon, label, color }: any) => (
  <button 
    onClick={(e) => { e.stopPropagation(); onClick(); }} 
    style={{ color: active ? (color || '#fff') : '#64748b' }} 
    className={`p-2 md:p-3 rounded-lg transition-all active:scale-90 flex items-center justify-center ${active ? 'bg-white/10 shadow-inner' : 'hover:bg-white/5'}`}
    title={label}
  >
    {icon}
  </button>
);

const CategoryLabel = ({ label }: { label: string }) => (
    <span className="text-[8px] font-bold text-gray-500 uppercase writing-vertical-lr rotate-180 hidden md:block mx-1 tracking-widest">{label}</span>
);

const CatalogBtn = ({ icon, label, price, onClick, highlight }: any) => (
  <button 
    onClick={(e) => { e.stopPropagation(); onClick(); }} 
    className="flex flex-col items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-xl hover:bg-white/10 transition-all flex-shrink-0 group active:scale-95 bg-white/5 border border-transparent hover:border-white/20"
  >
     <div className="text-gray-300 group-hover:text-cyan-400 group-hover:scale-110 transition-transform duration-300 mb-0.5 md:mb-1">
        {React.cloneElement(icon, { size: window.innerWidth < 768 ? 16 : 20 })} 
     </div>
     <span className="text-[8px] md:text-[9px] font-bold text-gray-500 group-hover:text-white uppercase tracking-tight leading-none text-center px-1 truncate w-full">
        {label}
     </span>
  </button>
);