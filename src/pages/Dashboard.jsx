import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useCallback, useEffect } from 'react';
import ThreeDWorkspace from '../components/ThreeDWorkspace';
import MaskPainter from '../components/MaskPainter';

const ProcessingModal = ({ status, onCancel }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[200] flex items-center justify-center"
    style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)' }}
  >
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="w-[440px] bg-white border border-black/[0.06] shadow-xl shadow-black/[0.03] rounded-3xl p-10 text-center relative overflow-hidden"
    >
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#8C7D6B]/[0.05] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[#A9927D]/[0.04] rounded-full blur-3xl pointer-events-none" />
      <div className="mb-6 relative">
        <div className="relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 rounded-full border-[3px] border-black/[0.06]" />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#8C7D6B]" style={{ animation: 'spin 1.2s linear infinite' }} />
          <div className="absolute inset-2 rounded-full border-[3px] border-transparent border-t-[#A9927D]" style={{ animation: 'spin 1.8s linear infinite reverse' }} />
          <div className="absolute inset-4 rounded-full bg-[#8C7D6B]/10 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#8C7D6B] animate-pulse" />
          </div>
        </div>
      </div>
      <h3 className="text-[#3D342B] font-bold text-lg mb-2">
        {status?.stage === 'segmentation' ? '🔍 Analyzing Room' :
         status?.stage === 'meshing' ? '🧊 Creating 3D Objects' :
         status?.stage === 'starting' ? '🚀 Starting Pipeline' :
         '⚙️ Processing...'}
      </h3>
      <p className="text-[#A8A19A] text-sm mb-6">{status?.message || 'Initializing...'}</p>
      <div className="w-full h-1.5 bg-[#FAF8F5] rounded-full overflow-hidden mb-3 relative">
        <div 
          className="h-full rounded-full bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] transition-all duration-300 ease-out"
          style={{ width: `${status?.progress || 0}%` }}
        />
      </div>
      <p className="text-[#A8A19A] text-[11px] font-bold mb-6 font-mono tracking-widest uppercase">{status?.progress || 0}% · Time: ~3m</p>
      <button onClick={onCancel} className="px-6 py-2.5 rounded-full border border-black/[0.08] text-[#8A8175] text-[11px] uppercase tracking-widest font-extrabold hover:text-[#3D342B] hover:bg-[#FAF8F5] transition-all shadow-sm">
        Cancel Process
      </button>
    </motion.div>
  </motion.div>
);

export default function DesignStudio() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [roomType, setRoomType] = useState('Living Room');
  const [changeType, setChangeType] = useState(null);
  const [objectImage, setObjectImage] = useState(null);
  const [objectFile, setObjectFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedDesign, setGeneratedDesign] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [intensity, setIntensity] = useState(50);

  // Fullscreen lightbox
  const [lightbox, setLightbox] = useState(false);
  const [is3DProcessing, setIs3DProcessing] = useState(false);
  const [process3DStatus, setProcess3DStatus] = useState(null);
  const [objects3D, setObjects3D] = useState(null);
  const [camera3D, setCamera3D] = useState(null);
  const [colors3D, setColors3D] = useState(null);
  const [show3D, setShow3D] = useState(false);
  const [showMaskPainter, setShowMaskPainter] = useState(false);
  const [maskBlob, setMaskBlob] = useState(null);
  
  const fileInputRef = useRef(null);
  const resultRef = useRef(null);
  const topRef = useRef(null);
  const pollIntervalRef = useRef(null);

  // ──────────────── File handling ────────────────

  const handleFile = useCallback((file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
        setUploadedFile(file);
        setGeneratedDesign(null);
        setIsSaved(false);
        setObjects3D(null);
        setMaskBlob(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragActive(false);
  }, []);

  // ──────────────── 2D Generation ────────────────

  const handleGenerate = async () => {
    if (!uploadedImage || !prompt.trim() || !uploadedFile) return;

    setIsProcessing(true);
    setGeneratedDesign(null);
    setIsSaved(false);

    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

    try {
      const formData = new FormData();
      formData.append('image', uploadedFile);
      formData.append('prompt', prompt);
      formData.append('roomType', roomType);
      formData.append('mode', 'depth');
      if (changeType) formData.append('changeType', changeType);
      formData.append('intensity', intensity);
      if (objectFile) formData.append('objectImage', objectFile);
      if (maskBlob) formData.append('mask', maskBlob, 'input_mask.png');

      const res = await fetch('http://localhost:3001/generate', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.images?.length > 0) {
        setGeneratedDesign(data.images[0]);
        setAnalysisResult(data.analysis);
      } else {
        throw new Error(data.error || 'Generation failed');
      }
    } catch (err) {
      console.error(err);
      alert('Generation failed: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // ──────────────── 3D Processing ────────────────

  const handleLaunch3D = async () => {
    if (!uploadedFile) return;

    setIs3DProcessing(true);
    setProcess3DStatus({ stage: 'starting', message: 'Starting 3D pipeline...', progress: 0 });

    try {
      const formData = new FormData();
      formData.append('image', uploadedFile);
      formData.append('maxObjects', '8');

      const res = await fetch('http://localhost:3001/process3d', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to start processing');

      pollIntervalRef.current = setInterval(async () => {
        try {
          const statusRes = await fetch('http://localhost:3001/process3d/status');
          const status = await statusRes.json();
          setProcess3DStatus(status);

          if (status.stage === 'complete' && status.result) {
            clearInterval(pollIntervalRef.current);
            setObjects3D(status.result.objects);
            setCamera3D(status.result.camera || null);
            setColors3D({ floor: status.result.floorColor, wall: status.result.wallColor });
            setIs3DProcessing(false);
            setShow3D(true);
          } else if (status.stage === 'error') {
            clearInterval(pollIntervalRef.current);
            setIs3DProcessing(false);
            alert('3D processing failed: ' + (status.error || status.message));
          }
        } catch (err) {
          console.error('Poll error:', err);
        }
      }, 2000);
    } catch (err) {
      console.error(err);
      setIs3DProcessing(false);
      alert('3D processing failed: ' + err.message);
    }
  };

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, []);

  // ──────────────── Save & Reset ────────────────

  const handleSave = async () => {
    if (!generatedDesign) return;

    const guessStyle = prompt.toLowerCase().includes('modern') ? 'Modern'
      : prompt.toLowerCase().includes('scandi') ? 'Scandinavian'
      : prompt.toLowerCase().includes('industrial') ? 'Industrial'
      : prompt.toLowerCase().includes('coastal') ? 'Coastal'
      : prompt.toLowerCase().includes('luxury') ? 'Luxury'
      : prompt.toLowerCase().includes('boho') || prompt.toLowerCase().includes('bohemian') ? 'Bohemian'
      : prompt.toLowerCase().includes('minimalist') ? 'Minimalist'
      : roomType;

    try {
      const res = await fetch('http://localhost:3001/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${guessStyle} ${roomType}`,
          style: guessStyle,
          room: roomType,
          image: generatedDesign,
          originalImage: uploadedImage,
          prompt,
        }),
      });
      const data = await res.json();
      if (data.success) setIsSaved(true);
    } catch (err) {
      console.error('Save failed:', err);
      alert('Failed to save design');
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setUploadedFile(null);
    setPrompt('');
    setRoomType('Living Room');
    setChangeType(null);
    setObjectImage(null);
    setObjectFile(null);
    setGeneratedDesign(null);
    setAnalysisResult(null);
    setIsSaved(false);
    setIsProcessing(false);
    setObjects3D(null);
    setCamera3D(null);
    setColors3D(null);
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // ──────────────── Change Type Config ────────────────
  const changeTypes = [
    { id: 'lighting', label: 'Lighting', desc: 'Mood & atmosphere', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v1M12 21v1M4.22 4.22l.71.71M18.36 18.36l.71.71M1 12h1M21 12h1M4.22 19.78l.71-.71M18.36 5.64l.71-.71"/><circle cx="12" cy="12" r="5"/></svg>
    )},
    { id: 'style', label: 'Style', desc: 'Theme & decor', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r="2.5"/><path d="M17.5 10.5l3 3-7.5 7.5-7-7 3-3"/><path d="M3 21l4.5-4.5"/></svg>
    )},
    { id: 'object', label: 'Object', desc: 'Add / remove items', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
    )},
    { id: 'full', label: 'Full Redesign', desc: 'Transform everything', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
    )},
  ];

  // ──────────────── Render ────────────────

  return (
    <div className="font-sans text-white relative">
      
      {/* SLIDE 1: Upload & Prompt */}
      <div 
        ref={topRef} 
        className="min-h-[calc(100vh-70px)] flex flex-col items-center justify-center px-6 py-12"
      >
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          className="w-full max-w-5xl bg-white border border-black/[0.06] shadow-xl shadow-black/[0.03] rounded-3xl p-8 md:p-14 relative overflow-hidden"
        >
          {/* Card corner glows */}
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-[#8C7D6B]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-[#A9927D]/8 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center mb-8 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#8C7D6B] to-[#A9927D] flex items-center justify-center shadow-lg shadow-[#8C7D6B]/30"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            </motion.div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-[#3D342B]">Design Studio</h1>
            <p className="text-[#A8A19A]">Upload your room photo to generate an AI redesign or create a 3D workspace.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 relative text-left">
            {/* Left Column: Upload & Prompt */}
            <div className="lg:col-span-5 flex flex-col gap-8">
            {/* Upload Area */}
            <motion.div
              whileHover={{ scale: uploadedImage ? 1 : 1.01 }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => !uploadedImage && fileInputRef.current?.click()}
              className={`relative rounded-3xl border-2 border-dashed transition-all duration-400 overflow-hidden cursor-pointer flex flex-col items-center justify-center
                ${dragActive
                  ? 'border-[#8C7D6B] bg-[#FAF8F5] shadow-[inset_0_0_20px_rgba(140,125,107,0.1)]'
                  : uploadedImage
                    ? 'border-black/[0.06] bg-[#FAF8F5]'
                    : 'border-black/[0.08] bg-[#FAF8F5] hover:border-[#8C7D6B]/40 hover:bg-[#F2EFE9] hover:shadow-sm'
                }`}
              style={{ minHeight: '320px', flex: uploadedImage ? 1 : 'none' }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="hidden"
              />

              {uploadedImage ? (
                <div className="absolute inset-0 w-full h-full group">
                  <img
                    src={uploadedImage}
                    alt="Uploaded room"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-sm">
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      className="px-5 py-2.5 bg-white/90 text-[#0F0F1A] rounded-full text-sm font-bold hover:bg-white transition-colors"
                    >
                      Change Photo
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="text-center p-8 pointer-events-none">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-16 h-16 rounded-full bg-white shadow-sm border border-black/[0.04] flex items-center justify-center mx-auto mb-4"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8C7D6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  </motion.div>
                  <p className="text-[15px] font-bold text-[#3D342B]">Click to upload or drag and drop</p>
                  <p className="text-[13px] text-[#A8A19A] mt-2">PNG, JPG up to 10MB</p>
                </div>
              )}
            </motion.div>

              {/* Prompt Input moved to left column */}
              <div className="flex flex-col flex-1">
                <label className="block text-[11px] uppercase tracking-[0.1em] font-extrabold mb-3 text-[#A8A19A]">What changes do you want to make?</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    changeType === 'object'
                      ? 'E.g., Replace the round wooden coffee table with a rectangular light oak table...'
                      : changeType === 'lighting'
                      ? 'E.g., Warm orange candlelight glow, moody evening atmosphere...'
                      : changeType === 'style'
                      ? 'E.g., Transform to a modern minimalist style with white walls...'
                      : changeType === 'full'
                      ? 'E.g., Completely redesign as a luxury Japandi space...'
                      : 'E.g., Keep the layout but make it a modern space with warm wood tones...'
                  }
                  className="w-full flex-1 p-5 rounded-2xl bg-[#FAF8F5] border border-black/[0.04] text-[#3D342B] text-[15px] resize-none transition-all duration-300 placeholder:text-[#A8A19A] focus:outline-none focus:ring-2 focus:ring-[#8C7D6B]/40 focus:bg-white focus:shadow-[0_4px_20px_rgba(140,125,107,0.08)]"
                  rows={4}
                />
              </div>
            </div>

            {/* Right Column: Settings */}
            <div className="lg:col-span-7 flex flex-col justify-between">
            <div className="grid grid-cols-1 gap-8 mb-8">
              {/* Room Type */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.1em] font-extrabold mb-3 text-[#A8A19A]">Room Type</label>
                <div className="relative">
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="w-full p-4 rounded-xl bg-[#FAF8F5] border border-black/[0.04] text-[#3D342B] text-[15px] appearance-none cursor-pointer transition-all duration-300 font-bold focus:outline-none focus:ring-2 focus:ring-[#8C7D6B]/40 focus:bg-white focus:shadow-[0_4px_20px_rgba(140,125,107,0.08)]"
                  >
                    <option value="Living Room">Living Room</option>
                    <option value="Bedroom">Bedroom</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Bathroom">Bathroom</option>
                    <option value="Dining Room">Dining Room</option>
                    <option value="Home Office">Home Office</option>
                    <option value="Exterior">Home Exterior</option>
                    <option value="Other">Other</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#A8A19A]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </div>
              </div>

              {/* Change Type Selector */}
              <div>
                <label className="block text-sm font-bold mb-3 text-[#8A8175]">Type of Change</label>
                <div className="grid grid-cols-2 gap-3">
                  {changeTypes.map(({ id, label, desc, icon }) => (
                    <motion.button
                      key={id}
                      onClick={() => setChangeType(changeType === id ? null : id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-4 rounded-xl text-left transition-all duration-300 relative overflow-hidden group
                        ${changeType === id
                          ? 'bg-[#8C7D6B]/15 border-[#8C7D6B]/40 text-white'
                          : 'glass text-[#8A8175] hover:text-[#3D342B]'
                        }`}
                      style={{ border: `1px solid ${changeType === id ? 'rgba(124,92,255,0.4)' : 'rgba(255,255,255,0.06)'}` }}
                    >
                      {/* Active glow */}
                      {changeType === id && (
                        <motion.div
                          layoutId="activeChangeGlow"
                          className="absolute inset-0 bg-gradient-to-br from-[#8C7D6B]/10 to-transparent rounded-xl"
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                      )}
                      <div className="relative flex items-center gap-3">
                        <div className={`p-2 rounded-lg transition-colors duration-300 ${changeType === id ? 'bg-[#8C7D6B]/20 text-[#8C7D6B]' : 'bg-[#FAF8F5] text-[#A8A19A] group-hover:text-[#8A8175]'}`}>
                          {icon}
                        </div>
                        <div>
                          <div className="text-sm font-bold">{label}</div>
                          <div className="text-xs opacity-50 mt-0.5">{desc}</div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
                {!changeType && <p className="text-xs text-[#A8A19A] mt-2">Optional — AI will auto-detect from your prompt</p>}
              </div>

              {/* Intensity Slider */}
              <div>
                <label className="block text-sm font-bold mb-3 text-[#8A8175]">
                  Change Intensity
                  <span className="ml-2 text-[#8C7D6B] font-extrabold">{intensity}%</span>
                </label>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={intensity}
                  onChange={e => setIntensity(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-xs text-[#A8A19A] mt-2">
                  <span>Subtle</span>
                  <span>Moderate</span>
                  <span>Dramatic</span>
                </div>
                {changeType === 'full' && intensity > 60 && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-amber-400/80 mt-3 flex items-center gap-1.5 glass px-3 py-2 rounded-lg"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    High intensity can produce unpredictable results
                  </motion.p>
                )}
              </div>

              {/* Object image upload — only shown when Object is selected */}
              <AnimatePresence>
                {changeType === 'object' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <label className="block text-sm font-bold mb-2 text-[#8A8175]">Object Reference <span className="text-[#A8A19A] font-normal">(optional)</span></label>
                    <div
                      onClick={() => document.getElementById('objectInput').click()}
                      className="rounded-xl border border-dashed border-black/[0.08] bg-white/[0.02] hover:border-[#8C7D6B]/30 cursor-pointer flex items-center gap-4 p-4 transition-all"
                    >
                      <input
                        id="objectInput"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setObjectFile(f);
                            const reader = new FileReader();
                            reader.onload = ev => setObjectImage(ev.target.result);
                            reader.readAsDataURL(f);
                          }
                        }}
                      />
                      {objectImage ? (
                        <>
                          <img src={objectImage} className="w-16 h-16 object-cover rounded-lg border border-black/[0.06]" />
                          <div>
                            <p className="text-sm font-bold text-[#3D342B]">Object selected</p>
                            <p className="text-xs text-[#A8A19A]">Click to change</p>
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-[#A8A19A]">Upload a photo of the object you want to place in the room</div>
                      )}
                    </div>

                    {/* Paint mask button */}
                    {uploadedImage && (
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setShowMaskPainter(true)}
                        className={`mt-3 w-full py-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all
                          ${maskBlob
                            ? 'border-[#8C7D6B]/40 bg-[#8C7D6B]/10 text-[#8C7D6B]'
                            : 'border-dashed border-black/[0.08] text-[#A8A19A] hover:border-[#8C7D6B]/30 hover:text-[#8A8175]'
                          }`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                        {maskBlob ? '✓ Mask painted — click to repaint' : 'Paint area to change'}
                      </motion.button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 pt-6 border-t border-black/[0.04]">
              <motion.button
                whileHover={{ scale: (uploadedImage && prompt.trim()) ? 1.02 : 1, boxShadow: (uploadedImage && prompt.trim()) ? '0 0 40px rgba(124,92,255,0.4)' : 'none' }}
                whileTap={{ scale: (uploadedImage && prompt.trim()) ? 0.98 : 1 }}
                onClick={handleGenerate}
                disabled={!uploadedImage || !prompt.trim() || isProcessing}
                className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300
                  ${(uploadedImage && prompt.trim() && !isProcessing)
                    ? 'shimmer-btn bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] text-white shadow-xl shadow-[#8C7D6B]/30'
                    : 'bg-[#FAF8F5] text-[#A8A19A] cursor-not-allowed border border-white/[0.04]'
                  }`}
              >
                Generate 2D Redesign
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </motion.button>

              <AnimatePresence>
                {uploadedImage && (
                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLaunch3D}
                    disabled={is3DProcessing}
                    className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300
                      ${is3DProcessing
                        ? 'glass text-[#A8A19A] cursor-wait'
                        : 'glass text-[#8A8175] hover:text-white hover:bg-[#FAF8F5]'
                      }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5"/><path d="M12 12v9"/><path d="M12 12L4 7.5"/></svg>
                    {is3DProcessing ? 'Processing 3D...' : 'Launch 3D Workspace'}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
          </div>
        </motion.div>
      </div>


      {/* SLIDE 2: Result */}
      <AnimatePresence>
        {(isProcessing || generatedDesign) && (
          <motion.div 
            ref={resultRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen flex flex-col items-center justify-center px-6 py-12 relative"
          >
            {/* Background glow */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[#8C7D6B]/[0.04] rounded-full blur-[150px]" />
            </div>

            <div className="w-full max-w-5xl relative">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-extrabold tracking-tight text-[#3D342B] mb-3">Your Redesigned Space</h2>
                <p className="text-[#A8A19A]">Based on your prompt: "{prompt}"</p>
                {analysisResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full glass text-[#8A8175] text-xs"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#8C7D6B] animate-pulse" />
                    {analysisResult.label} · denoise {analysisResult.denoise} · {analysisResult.workflow} workflow
                  </motion.div>
                )}
              </div>

              <div className="bg-white border border-black/[0.06] shadow-xl shadow-black/[0.03] rounded-3xl p-4 md:p-6">
                <div className="relative w-full aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden bg-[#FAF8F5] border border-black/[0.04] flex items-center justify-center">
                  
                  {isProcessing ? (
                    <motion.div 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex flex-col items-center"
                    >
                      <div className="relative w-16 h-16 mb-6">
                        <div className="absolute inset-0 rounded-full border-4 border-black/[0.06]" />
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#8C7D6B]" style={{ animation: 'spin 1s linear infinite' }} />
                      </div>
                      <p className="text-[#3D342B] font-bold animate-pulse">AI is working its magic...</p>
                      <p className="text-[#A8A19A] text-sm mt-2">This usually takes 15-20 seconds</p>
                    </motion.div>
                  ) : (
                    <motion.img 
                      key="result-image"
                      initial={{ opacity: 0, scale: 1.05 }} 
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      src={generatedDesign} 
                      alt="AI Redesign"
                      className="w-full h-full object-cover cursor-zoom-in"
                      onClick={() => setLightbox(true)}
                    />
                  )}
                </div>
              </div>

              {/* Actions below result */}
              <AnimatePresence>
                {generatedDesign && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8"
                  >
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleReset}
                      className="px-8 py-3.5 rounded-full glass text-[#8A8175] font-bold text-sm hover:text-white hover:bg-[#FAF8F5] transition-all w-full sm:w-auto"
                    >
                      Start Over
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.03, boxShadow: isSaved ? 'none' : '0 0 30px rgba(124,92,255,0.3)' }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSave}
                      disabled={isSaved}
                      className={`px-8 py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition-all w-full sm:w-auto
                        ${isSaved 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : 'shimmer-btn bg-gradient-to-r from-[#8C7D6B] to-[#A9927D] text-white shadow-xl shadow-[#8C7D6B]/25'
                        }`}
                    >
                      {isSaved ? (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                          Saved to Gallery
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                          Save to My Designs
                        </>
                      )}
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Processing Modal */}
      <AnimatePresence>
        {is3DProcessing && (
          <ProcessingModal 
            status={process3DStatus} 
            onCancel={() => {
              if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
              setIs3DProcessing(false);
            }} 
          />
        )}
      </AnimatePresence>

      {/* 3D Workspace Overlay */}
      <AnimatePresence>
        {show3D && objects3D && (
          <ThreeDWorkspace objects={objects3D} camera={camera3D} roomColors={colors3D} onClose={() => setShow3D(false)} />
        )}
      </AnimatePresence>

      {/* Mask Painter */}
      <AnimatePresence>
        {showMaskPainter && uploadedImage && (
          <MaskPainter
            imageUrl={uploadedImage}
            onMaskReady={(blob) => {
              setMaskBlob(blob);
              setShowMaskPainter(false);
            }}
            onClose={() => setShowMaskPainter(false)}
          />
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            className="fixed inset-0 z-[300] flex items-center justify-center cursor-zoom-out"
            style={{ background: 'rgba(7,6,14,0.95)', backdropFilter: 'blur(12px)' }}
          >
            <motion.img
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              src={generatedDesign}
              alt="Full screen"
              className="max-w-[95vw] max-h-[95vh] object-contain rounded-xl"
            />
            <button
              onClick={() => setLightbox(false)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full glass flex items-center justify-center text-[#8A8175] hover:text-[#3D342B] text-lg transition-colors"
            >✕</button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
