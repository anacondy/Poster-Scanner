import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Upload, Scan, Zap, X, AlertCircle, Loader2, Sparkles } from 'lucide-react';

/**
 * CINEMATIC ARCHIVES - MULTI-ARTIFACT ANALYZER
 * Updated for:
 * - Multiple file drag & drop
 * - Transparent UI (No boxes)
 * - Custom Scrollbars
 * - 60FPS Particles
 * - Genre Identification
 */

// --- UTILS ---
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- COMPONENT: ARTIFACT CARD ---
const ArtifactCard = ({ file, onRemove }) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [status, setStatus] = useState('IDLE'); // IDLE, SCANNING, RESULT, ERROR
  const [result, setResult] = useState(null);
  const [scanColor, setScanColor] = useState('purple');

  useEffect(() => {
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  const analyzeArtifact = async () => {
    if (!imagePreview) return;

    setStatus('SCANNING');
    setScanColor('green');
    
    // Aesthetic shift during scan
    setTimeout(() => setScanColor('purple'), 1500);

    try {
      const apiKey = ""; // Runtime provided key
      const base64Data = imagePreview.split(',')[1];

      const prompt = `
        Analyze this image (Movie Poster/Game Cover).
        1. Identify Title.
        2. Identify Release Year.
        3. Identify Genre (e.g., Sci-Fi, Psychological Horror).
        4. Write a short, mysterious, atmospheric description. NO SPOILERS. Describe the vibe/mood. < 50 words.
        
        Return JSON:
        {
          "title": "String",
          "year": "String",
          "genre": "String",
          "description": "String"
        }
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [
                { text: prompt },
                { inlineData: { mimeType: file.type, data: base64Data } }
              ]
            }],
            generationConfig: { responseMimeType: "application/json" }
          })
        }
      );

      if (!response.ok) throw new Error('API Error');

      const data = await response.json();
      const textResponse = data.candidates[0].content.parts[0].text;
      const jsonResult = JSON.parse(textResponse);

      setTimeout(() => {
        setResult(jsonResult);
        setStatus('RESULT');
      }, 800);

    } catch (error) {
      console.error(error);
      setStatus('ERROR');
    }
  };

  return (
    <div className="relative w-full flex flex-col items-center gap-6 mb-16 animate-fade-in-up">
      
      {/* IMAGE CONTAINER */}
      <div className={`
        relative w-full max-w-sm aspect-[2/3] rounded-sm overflow-hidden 
        transition-all duration-700 ease-out group
        ${status === 'SCANNING' ? 'shadow-[0_0_50px_rgba(139,92,246,0.4)] scale-105 z-20' : 'hover:scale-105 hover:shadow-[0_0_30px_rgba(88,28,135,0.3)]'}
        ${status === 'RESULT' ? 'shadow-[0_0_20px_rgba(255,255,255,0.1)]' : ''}
      `}>
        
        {imagePreview && (
          <>
            <img 
              src={imagePreview} 
              alt="Artifact" 
              className={`w-full h-full object-cover transition-all duration-700 
                ${status === 'SCANNING' ? 'opacity-60 grayscale-[50%] contrast-125' : 'opacity-100'}
              `} 
            />

            {/* Remove Button (Only when not scanning) */}
            {status !== 'SCANNING' && (
              <button 
                onClick={() => onRemove(file)}
                className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-red-900/80 text-white/50 hover:text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
              >
                <X size={14} />
              </button>
            )}

            {/* SCANNING VFX */}
            {status === 'SCANNING' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="absolute w-full h-[2px] bg-white/80 shadow-[0_0_20px_white] animate-scan-y top-0 left-0 z-20"></div>
                <div className={`
                  w-40 h-40 rounded-full blur-2xl mix-blend-screen animate-pulse-fast transition-colors duration-1000
                  ${scanColor === 'green' ? 'bg-emerald-500/40 shadow-[0_0_60px_#10b981]' : 'bg-purple-600/40 shadow-[0_0_80px_#9333ea]'}
                `}></div>
                <div className="absolute bottom-4 left-0 w-full text-center">
                   <span className="font-mono text-xs tracking-[0.3em] text-white/90 animate-pulse bg-black/50 px-2 py-1">
                     ANALYZING_DATA...
                   </span>
                </div>
              </div>
            )}

            {/* IDLE STATE OVERLAY */}
            {status === 'IDLE' && (
               <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <button 
                    onClick={analyzeArtifact}
                    className="bg-purple-600/80 hover:bg-purple-500 backdrop-blur-md text-white px-6 py-2 rounded-sm font-mono tracking-widest text-sm flex items-center gap-2 transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(147,51,234,0.5)]"
                  >
                    <Scan size={16} /> SCAN_ARTIFACT
                  </button>
               </div>
            )}
          </>
        )}
      </div>

      {/* RESULT TEXT (NO BOX) */}
      {status === 'RESULT' && result && (
        <div className="w-full max-w-lg text-center relative z-10 animate-slide-up">
           {/* Decorative Line */}
           <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent mb-6"></div>

           <h2 className="text-4xl md:text-5xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-b from-white to-purple-200 uppercase tracking-tighter drop-shadow-[0_0_15px_rgba(168,85,247,0.5)] mb-2">
             {result.title}
           </h2>
           
           <div className="flex justify-center items-center gap-4 text-sm font-mono text-purple-300/80 tracking-widest mb-6">
             <span className="border border-purple-500/30 px-2 py-0.5 rounded">{result.year}</span>
             <span>//</span>
             <span className="text-amber-400/90 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]">{result.genre}</span>
           </div>

           <p className="font-serif italic text-xl text-gray-200 leading-relaxed drop-shadow-md max-w-prose mx-auto opacity-90">
             "{result.description}"
           </p>
        </div>
      )}

      {status === 'ERROR' && (
        <div className="text-red-400 font-mono text-xs tracking-widest flex items-center gap-2">
          <AlertCircle size={14} /> SCAN_FAILED // RETRY
        </div>
      )}

    </div>
  );
};

const App = () => {
  const [artifacts, setArtifacts] = useState([]);
  const canvasRef = useRef(null);
  const requestRef = useRef(null);

  // --- PARTICLE SYSTEM (Optimized for 60fps+) ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particleCount = width < 768 ? 50 : 100;
    const particles = [];

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.15; 
        this.vy = (Math.random() - 0.5) * 0.15;
        this.size = Math.random() * 2 + 0.2;
        this.alpha = Math.random() * 0.5 + 0.05;
        this.fadeDir = Math.random() > 0.5 ? 0.003 : -0.003;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha += this.fadeDir;
        if (this.alpha <= 0 || this.alpha >= 0.5) this.fadeDir *= -1;
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 170, 0, ${this.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "rgba(255, 170, 0, 0.4)";
        ctx.fill();
      }
    }

    for (let i = 0; i < particleCount; i++) particles.push(new Particle());

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      // Subtle background gradient redrawing
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, 'rgba(10, 10, 26, 0.2)');
      gradient.addColorStop(1, 'rgba(5, 5, 10, 0.4)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      particles.forEach(p => { p.update(); p.draw(); });
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // --- FILE HANDLING ---
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
      setArtifacts(prev => [...prev, ...newFiles]);
    }
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleManualUpload = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setArtifacts(prev => [...prev, ...newFiles]);
    }
  };

  const removeArtifact = (fileToRemove) => {
    setArtifacts(prev => prev.filter(f => f !== fileToRemove));
  };

  return (
    <div 
      className="relative min-h-screen w-full overflow-y-auto overflow-x-hidden bg-[#0a0a1a] text-white font-sans selection:bg-purple-500 selection:text-white"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      
      {/* GLOBAL STYLES (Fixed console error) */}
      <style>{`
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #050510; 
        }
        ::-webkit-scrollbar-thumb {
          background: #3b0764; 
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #581c87; 
        }
        @keyframes scan-y {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-y { animation: scan-y 2.5s linear infinite; }
        .animate-pulse-fast { animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        .animate-fade-in-up { animation: fadeInUp 0.8s ease-out forwards; }
        .animate-slide-up { animation: slideUp 0.6s ease-out forwards; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); filter: blur(5px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      {/* BACKGROUNDS */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.06] mix-blend-overlay" 
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
      </div>
      <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />

      {/* MAIN CONTAINER */}
      <div className="relative z-10 w-full min-h-screen flex flex-col items-center">
        
        {/* HEADER - Properly Spaced */}
        <header className="w-full flex justify-between items-start px-8 pt-12 pb-8 max-w-7xl mx-auto z-20">
          <div className="flex flex-col">
             <h1 className="text-4xl md:text-5xl font-bold tracking-[0.15em] font-mono text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-400 uppercase drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]">
              ARCHIVE_
            </h1>
            <span className="text-xs text-purple-400/50 font-mono tracking-[0.2em] mt-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              SYSTEM ONLINE // {artifacts.length} ARTIFACTS LOADED
            </span>
          </div>
          <div className="hidden sm:block text-right">
             <div className="flex gap-4 text-amber-500/60 text-xs font-mono tracking-widest border-r-2 border-amber-500/30 pr-4">
               <span>GENRE_RECOGNITION: ENABLED</span>
               <span>//</span>
               <span>VISUAL_DB: CONNECTED</span>
             </div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <main className="w-full max-w-7xl px-6 pb-24 flex flex-col items-center">

          {/* DRAG & DROP ZONE (Collapses when files exist but stays accessible) */}
          <div className={`
             w-full transition-all duration-500 ease-in-out flex flex-col items-center
             ${artifacts.length === 0 ? 'min-h-[60vh] justify-center' : 'h-auto py-8'}
          `}>
            <label className={`
               relative group cursor-pointer flex flex-col items-center justify-center
               ${artifacts.length === 0 ? 'p-16 border-2 border-dashed border-white/10 rounded-2xl bg-white/5 hover:bg-white/10 hover:border-purple-500/50' : 'p-6 border border-dashed border-white/10 rounded-lg hover:bg-white/5'}
               transition-all duration-300 backdrop-blur-sm
            `}>
              <div className="absolute inset-0 bg-purple-600/20 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity rounded-full"></div>
              
              {artifacts.length === 0 ? (
                <>
                  <Upload className="w-20 h-20 text-purple-300/40 group-hover:text-purple-200 group-hover:scale-110 transition-transform duration-300 mb-6" />
                  <span className="font-mono text-lg tracking-[0.2em] text-purple-200/60 group-hover:text-purple-100">
                    DRAG & DROP ARTIFACTS
                  </span>
                  <span className="mt-2 text-xs font-mono text-white/30 tracking-wider">
                    [ SUPPORTING MULTIPLE FILES ]
                  </span>
                </>
              ) : (
                <div className="flex items-center gap-3 text-purple-300/50 group-hover:text-purple-200">
                   <Upload size={20} />
                   <span className="font-mono text-xs tracking-widest">ADD MORE ARTIFACTS</span>
                </div>
              )}
              
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleManualUpload} />
            </label>
          </div>

          {/* ARTIFACT GRID */}
          {artifacts.length > 0 && (
            <div className="w-full grid grid-cols-1 gap-12 sm:gap-24 mt-8">
              {artifacts.map((file) => (
                <ArtifactCard 
                  key={file.name + file.lastModified} 
                  file={file} 
                  onRemove={removeArtifact} 
                />
              ))}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default App;
