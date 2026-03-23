import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef, useCallback } from 'react';

/* ─── Before/After Slider ─── */
function BeforeAfterSlider({ before, after, onClose }) {
  const [pos, setPos] = useState(50);
  const containerRef = useRef(null);
  const dragging = useRef(false);

  const updatePos = useCallback((clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPos((x / rect.width) * 100);
  }, []);

  const onPointerDown = (e) => { dragging.current = true; containerRef.current?.setPointerCapture(e.pointerId); updatePos(e.clientX); };
  const onPointerMove = (e) => { if (dragging.current) updatePos(e.clientX); };
  const onPointerUp   = () => { dragging.current = false; };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center p-6"
      style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)' }}
    >
      <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }} onClick={e => e.stopPropagation()} className="w-full max-w-[900px]">
        <div ref={containerRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
          className="relative w-full rounded-2xl overflow-hidden border border-black/[0.08] shadow-2xl"
          style={{ aspectRatio: '16/9', cursor: 'col-resize', userSelect: 'none', touchAction: 'none' }}>
          <img src={after} alt="After" className="absolute inset-0 w-full h-full object-cover" />
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <img src={before} alt="Before" className="w-full h-full object-cover" />
          </div>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, transform: 'translateX(-50%)', width: '2px', background: 'white', boxShadow: '0 0 12px rgba(124,92,255,0.4)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: '50%', left: `${pos}%`, transform: 'translate(-50%, -50%)', width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, #8C7D6B, #A9927D)', boxShadow: '0 4px 20px rgba(124,92,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /><polyline points="9 18 15 12 9 6" transform="translate(6,0)" /></svg>
          </div>
          <div className="absolute top-3 left-4 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[11px] font-bold pointer-events-none" style={{ opacity: pos > 15 ? 1 : 0, transition: 'opacity 0.2s' }}>Before</div>
          <div className="absolute top-3 right-4 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[11px] font-bold pointer-events-none" style={{ opacity: pos < 85 ? 1 : 0, transition: 'opacity 0.2s' }}>After</div>
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <a href={after} download className="px-5 py-2.5 rounded-full bg-[#FAF8F5] border border-black/[0.06] text-[#8A8175] text-xs font-bold hover:text-[#3D342B] hover:border-[#8C7D6B]/20 transition-all">Download</a>
          <button onClick={onClose} className="px-5 py-2.5 rounded-full bg-[#FAF8F5] border border-black/[0.06] text-[#8A8175] text-xs font-bold hover:text-[#3D342B] hover:border-[#8C7D6B]/20 transition-all">Close</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Main Page ─── */
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const cardAnim = { hidden: { opacity: 0, scale: 0.95, y: 20 }, show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } } };

export default function MyDesigns() {
  const [activeRoom, setActiveRoom] = useState('All');
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slider, setSlider] = useState(null);

  const fetchDesigns = async () => {
    try {
      const res = await fetch('http://localhost:3001/designs');
      setDesigns(await res.json());
    } catch (err) { console.error('Failed to load designs:', err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDesigns(); }, []);

  const rooms = ['All', ...Array.from(new Set(designs.map(d => d.room).filter(Boolean)))];
  const filtered = activeRoom === 'All' ? designs : designs.filter(d => d.room === activeRoom);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await fetch(`http://localhost:3001/designs/${id}`, { method: 'DELETE' });
    setDesigns(prev => prev.filter(d => d.id !== id));
  };

  const handleClearAll = async () => {
    if (!confirm('Delete all saved designs?')) return;
    await fetch('http://localhost:3001/designs', { method: 'DELETE' });
    setDesigns([]);
  };

  const openSlider = (design) => {
    if (!design.originalImage) return;
    setSlider({ before: design.originalImage, after: design.image, name: design.name });
  };

  return (
    <div className="min-h-screen relative">
      {/* Subtle background accents */}
      <div className="absolute top-20 -left-40 w-[500px] h-[500px] bg-[#8C7D6B]/[0.02] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-20 -right-40 w-[400px] h-[400px] bg-[#A9927D]/[0.02] rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 relative">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#3D342B] tracking-tight">My Designs</h1>
            <p className="mt-2 text-[#A8A19A]">Your saved AI-generated interior designs.</p>
          </div>
          {designs.length > 0 && (
            <button onClick={handleClearAll} className="text-xs text-red-400 hover:text-red-500 transition-colors self-start sm:self-auto">Clear all</button>
          )}
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="w-8 h-8 rounded-full border-2 border-[#8C7D6B]/20 border-t-[#8C7D6B]" style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : designs.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 rounded-3xl bg-[#FAF8F5] border border-black/[0.06] flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#A8A19A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <h2 className="text-xl font-bold text-[#3D342B] mb-2">No designs yet</h2>
            <p className="text-[#A8A19A] text-sm max-w-xs">Generate a redesign in the Design Studio and hit "Save" to see it here.</p>
            <a href="/dashboard" className="mt-6 shimmer-btn px-6 py-3 rounded-full bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] text-white text-sm font-bold shadow-lg shadow-[#8C7D6B]/20 hover:shadow-xl transition-all">Go to Studio</a>
          </motion.div>
        ) : (
          <>
            {rooms.length > 1 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-2 mb-6">
                {rooms.map(r => (
                  <button key={r} onClick={() => setActiveRoom(r)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${
                      activeRoom === r
                        ? 'bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] text-white shadow-md shadow-[#8C7D6B]/15'
                        : 'bg-[#FAF8F5] border border-black/[0.06] text-[#8A8175] hover:text-[#3D342B] hover:border-[#8C7D6B]/15'
                    }`}>{r}</button>
                ))}
              </motion.div>
            )}

            <p className="text-sm text-[#A8A19A] mb-6">
              Showing <span className="font-bold text-[#3D342B]">{filtered.length}</span> design{filtered.length !== 1 ? 's' : ''}
            </p>

            <motion.div key={activeRoom} variants={container} initial="hidden" animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(design => (
                <motion.div key={design.id} variants={cardAnim} layout
                  whileHover={{ y: -6, transition: { duration: 0.25 } }}
                  onClick={() => openSlider(design)}
                  className="group bg-white rounded-2xl overflow-hidden cursor-pointer border border-black/[0.06] shadow-sm hover:shadow-xl hover:shadow-[#8C7D6B]/[0.05] transition-all duration-300">
                  <div className="relative h-52 overflow-hidden">
                    <img src={design.image} alt={design.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    {design.originalImage && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 backdrop-blur-sm">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 text-[#3D342B] text-xs font-bold shadow-sm">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/><polyline points="9 18 15 12 9 6" transform="translate(6,0)"/></svg>
                          Compare Before / After
                        </div>
                      </div>
                    )}
                    <button onClick={(e) => handleDelete(e, design.id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-[#A8A19A] hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 z-10 shadow-sm">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-[#3D342B] text-[15px]">{design.name}</h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs text-[#8C7D6B] font-bold bg-[#8C7D6B]/[0.06] px-2.5 py-1 rounded-full">{design.room}</span>
                      {design.style && design.style !== design.room && design.style !== 'Custom' && (
                        <span className="text-xs text-[#A8A19A]">{design.style}</span>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs text-[#A8A19A]">{design.date}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {filtered.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                <p className="text-[#9CA3AF]">No designs for this room type.</p>
              </motion.div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {slider && <BeforeAfterSlider before={slider.before} after={slider.after} onClose={() => setSlider(null)} />}
      </AnimatePresence>
    </div>
  );
}
