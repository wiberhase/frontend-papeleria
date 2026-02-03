import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Facebook, Instagram, Phone, ArrowLeft, Zap, Cpu, Activity } from 'lucide-react';

const socialConfig = {
  facebook: { name: 'Facebook', color: '#1877F2', icon: <Facebook size={32} />, url: 'https://facebook.com/OrozcoPrintNet' },
  instagram: { name: 'Instagram', color: '#E4405F', icon: <Instagram size={32} />, url: 'https://instagram.com/OrozcoPrintNet' },
  whatsapp: { name: 'WhatsApp', color: '#25D366', icon: <Phone size={32} />, url: 'https://wa.me/521234567890' }
};

export default function SocialQRPage() {
  const { platform } = useParams(); 
  const navigate = useNavigate();
  const config = socialConfig[platform as keyof typeof socialConfig];
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  if (!config) return <div className="bg-[#020408] min-h-screen" />;

  const qrBaseUrl = "https://api.qrserver.com/v1/create-qr-code/";
  const qrParams = `?size=250x250&data=${encodeURIComponent(config.url)}&color=${config.color.replace('#', '')}&bgcolor=FFFFFF`;
  const dynamicQr = qrBaseUrl + qrParams;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Solo activamos la rotación en pantallas medianas o grandes para evitar lag en móvil
    if (window.innerWidth < 768) return;
    
    const card = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - card.left;
    const y = e.clientY - card.top;
    const centerX = card.width / 2;
    const centerY = card.height / 2;
    setRotate({ x: (y - centerY) / 8, y: (centerX - x) / 8 });
  };

  return (
    <div className="min-h-screen bg-[#02050a] text-white flex flex-col items-center justify-center p-4 overflow-x-hidden font-mono selection:bg-white/20">
      
      {/* HUD SUPERIOR RESPONSIVO */}
      <div className="absolute top-0 w-full p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-center sm:items-start gap-4 z-50">
        <button 
          onClick={() => navigate(-1)} 
          className="group flex items-center gap-3 bg-black/40 backdrop-blur-md border border-white/10 px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:border-[#66c0f4]/50 transition-all w-full sm:w-auto justify-center sm:justify-start"
        >
          <span className="text-[#66c0f4] font-mono text-lg group-hover:animate-pulse">{'<'}</span>
          <span className="text-xs sm:text-sm font-bold tracking-[0.3em] uppercase text-gray-400 group-hover:text-white">
            Regresar
          </span>
          <span className="text-[#66c0f4] font-mono text-lg group-hover:animate-pulse">{'>'}</span>
        </button>

        <div className="flex flex-col items-center sm:items-end gap-1 font-mono w-full sm:w-auto">
          <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md border border-white/10 px-4 py-2 rounded-lg">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#66c0f4] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#66c0f4]"></span>
            </div>
            <span className="text-[8px] sm:text-[9px] font-bold tracking-widest text-white/80 uppercase">
              Signal_Link: Stable
            </span>
            <Activity size={12} className="text-[#66c0f4] animate-pulse" />
          </div>
          <span className="text-[7px] text-white/20 sm:mr-2 tracking-tighter">ORZ_SERVER_NODE: 2026.01.29</span>
        </div>
      </div>

      {/* ESCENA 3D CON AJUSTE DE TAMAÑO MÓVIL */}
      <div 
        className="relative perspective-2500 group mt-20 sm:mt-0 scale-90 sm:scale-100"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => { setRotate({ x: 0, y: 0 }); setIsHovered(false); }}
      >
        {/* GLOW DINÁMICO */}
        <div 
          className="absolute -inset-10 sm:-inset-20 rounded-full blur-[80px] sm:blur-[120px] transition-all duration-500 pointer-events-none z-0"
          style={{ 
            backgroundColor: config.color,
            opacity: isHovered ? 0.5 : 0,
            transform: `translate(${rotate.y * -4}px, ${rotate.x * -4}px) scale(${isHovered ? 1.3 : 1})`
          }}
        />

        {/* TARJETA RESPONSIVA */}
        <div 
          className="w-[280px] xs:w-[320px] sm:w-[360px] p-[1px] rounded-[2.5rem] sm:rounded-[3.5rem] bg-gradient-to-br from-white/20 to-transparent transition-all duration-150 ease-out shadow-2xl"
          style={{ 
            transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
            transformStyle: 'preserve-3d',
            willChange: 'transform'
          }}
        >
          <div className="bg-[#0b121e]/90 backdrop-blur-3xl rounded-[2.4rem] sm:rounded-[3.4rem] p-6 sm:p-10 relative overflow-hidden border border-white/10">
            
            <div className="relative mb-6 sm:mb-8 flex flex-col items-center" style={{ transform: 'translateZ(30px)' }}>
              <div 
                className="mb-4 p-3 sm:p-4 rounded-2xl bg-black/50 transition-all duration-500"
                style={{ 
                    color: config.color, 
                    boxShadow: isHovered ? `0 0 30px ${config.color}` : `0 0 10px ${config.color}40` 
                }}
              >
                {config.icon}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black italic tracking-tighter uppercase">{config.name}</h1>
              <div className="h-0.5 w-10 mt-2 rounded-full" style={{ backgroundColor: config.color }} />
            </div>

            <div className="relative flex justify-center py-2" style={{ transform: 'translateZ(60px)' }}>
               <div className={`absolute inset-0 bg-black/90 blur-3xl rounded-full scale-75 translate-y-8 transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
               
               <div className="bg-white p-4 sm:p-5 rounded-[2rem] sm:rounded-[2.5rem] relative border-[6px] sm:border-[10px] border-white shadow-2xl overflow-hidden transition-transform duration-500 hover:scale-105">
                 <img 
                    src={dynamicQr} 
                    alt="Generated QR" 
                    className="w-[140px] sm:w-[160px] h-[140px] sm:h-[160px] rounded-lg sm:rounded-xl"
                 />
               </div>
            </div>

            <div className="mt-8 sm:mt-12 space-y-4 text-center" style={{ transform: 'translateZ(40px)' }}>
              <a 
                href={config.url} target="_blank" rel="noreferrer"
                className="relative w-full py-3 sm:py-4 rounded-xl sm:rounded-2xl font-black text-white text-[9px] sm:text-[10px] uppercase tracking-[0.4em] overflow-hidden block transition-all hover:scale-[1.02]"
                style={{ backgroundColor: config.color, boxShadow: isHovered ? `0 10px 20px ${config.color}60` : 'none' }}
              >
                <span className="relative z-10">Execute_Link</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-shine transition-transform duration-1000" />
              </a>
              <div className="flex justify-center gap-2 text-white/20 text-[6px] sm:text-[7px] font-bold tracking-widest uppercase">
                 <Cpu size={10} />
                 <span>Stable_Connection</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}