import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useCallback, useEffect } from 'react';

const sampleResults = [
  '/images/design_modern_living.png',
  '/images/design_scandinavian.png',
  '/images/design_industrial.png',
  '/images/design_coastal.png',
  '/images/design_bohemian.png',
  '/images/design_luxury.png',
  '/images/interior_kitchen.png',
];

export default function DesignStudio() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [roomType, setRoomType] = useState('Living Room');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedDesign, setGeneratedDesign] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef(null);
  const resultRef = useRef(null);
  const topRef = useRef(null);

  const handleFile = useCallback((file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
        setUploadedFile(file);
        setGeneratedDesign(null);
        setIsSaved(false);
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

  const handleGenerate = () => {
    if (!uploadedImage || !prompt.trim()) return;
    
    setIsProcessing(true);
    setGeneratedDesign(null);
    setIsSaved(false);

    // Scroll to result slide immediately
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    // Simulate AI processing
    setTimeout(() => {
      // Pick a random sample result since we don't have a real backend
      const randomImage = sampleResults[Math.floor(Math.random() * sampleResults.length)];
      setGeneratedDesign(randomImage);
      setIsProcessing(false);
    }, 3000);
  };

  const handleSave = () => {
    if (!generatedDesign) return;
    const existing = JSON.parse(localStorage.getItem('visionspace_designs') || '[]');
    
    // Extract a style guess from prompt or use Custom
    const guessStyle = prompt.toLowerCase().includes('modern') ? 'Modern' 
      : prompt.toLowerCase().includes('scandi') ? 'Scandinavian'
      : prompt.toLowerCase().includes('industrial') ? 'Industrial'
      : prompt.toLowerCase().includes('coastal') ? 'Coastal'
      : prompt.toLowerCase().includes('luxury') ? 'Luxury'
      : 'Custom';

    const newDesign = {
      id: Date.now(),
      name: `${guessStyle} ${roomType}`,
      style: guessStyle,
      room: roomType,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      image: generatedDesign,
      originalImage: uploadedImage,
    };
    
    localStorage.setItem('visionspace_designs', JSON.stringify([newDesign, ...existing]));
    setIsSaved(true);
  };

  const handleReset = () => {
    setUploadedImage(null);
    setUploadedFile(null);
    setPrompt('');
    setRoomType('Living Room');
    setGeneratedDesign(null);
    setIsSaved(false);
    setIsProcessing(false);
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-gradient-to-b from-[#F7F7FB] to-white font-sans text-[#0F0F1A]">
      
      {/* SLIDE 1: Upload & Prompt */}
      <div 
        ref={topRef} 
        className="min-h-[calc(100vh-70px)] flex flex-col items-center justify-center px-6 py-12"
      >
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-2xl bg-white rounded-3xl shadow-xl shadow-[#7C5CFF]/[0.04] border border-gray-100 p-8 md:p-12"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Design Studio</h1>
            <p className="text-[#5A5A6A]">Upload your room photo to generate an image-to-image AI redesign.</p>
          </div>

          <div className="space-y-6">
            {/* Upload Area */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => !uploadedImage && fileInputRef.current?.click()}
              className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden cursor-pointer flex flex-col items-center justify-center
                ${dragActive
                  ? 'border-[#7C5CFF] bg-[#7C5CFF]/5'
                  : uploadedImage
                    ? 'border-gray-200 bg-white'
                    : 'border-gray-300 bg-gray-50 hover:border-[#7C5CFF]/50 hover:bg-[#7C5CFF]/[0.02]'
                }`}
              style={{ height: '240px' }}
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
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <button 
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      className="px-4 py-2 bg-white/90 text-[#0F0F1A] rounded-full text-sm font-semibold hover:scale-105 transition-transform"
                    >
                      Change Photo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center p-6 pointer-events-none">
                  <div className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center mx-auto mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7C5CFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  </div>
                  <p className="text-sm font-semibold">Click to upload or drag and drop</p>
                  <p className="text-xs text-[#5A5A6A] mt-1">PNG, JPG up to 10MB</p>
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="grid grid-cols-1 gap-5">
              {/* Room Type */}
              <div>
                <label className="block text-sm font-semibold mb-2">Room Type</label>
                <div className="relative">
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:border-[#7C5CFF] focus:ring-4 focus:ring-[#7C5CFF]/10 text-sm appearance-none cursor-pointer transition-all duration-200 font-medium"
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
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#5A5A6A]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </div>
              </div>

              {/* Prompt Input */}
              <div>
                <label className="block text-sm font-semibold mb-2">What changes do you want to make? (Image-to-Image)</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="E.g., Keep the layout but make it a modern space with warm wood tones and a large white sofa..."
                  className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:border-[#7C5CFF] focus:ring-4 focus:ring-[#7C5CFF]/10 text-sm resize-none transition-all duration-200"
                  rows={3}
                />
              </div>
            </div>

            {/* Generate Button */}
            <motion.button
              whileHover={{ scale: (uploadedImage && prompt.trim()) ? 1.02 : 1 }}
              whileTap={{ scale: (uploadedImage && prompt.trim()) ? 0.98 : 1 }}
              onClick={handleGenerate}
              disabled={!uploadedImage || !prompt.trim() || isProcessing}
              className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300
                ${(uploadedImage && prompt.trim() && !isProcessing)
                  ? 'bg-gradient-to-r from-[#7C5CFF] to-[#9F7AEA] text-white shadow-xl shadow-[#7C5CFF]/25 hover:shadow-2xl hover:shadow-[#7C5CFF]/30'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
            >
              Generate Redesign
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </motion.button>
          </div>
        </motion.div>
      </div>


      {/* SLIDE 2: Result (Only rendered if processing or generated) */}
      <AnimatePresence>
        {(isProcessing || generatedDesign) && (
          <motion.div 
            ref={resultRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-[#0F0F1A]"
          >
            <div className="w-full max-w-5xl">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold tracking-tight text-white mb-3">Your Redesigned Space</h2>
                <p className="text-white/60">Based on your prompt: "{prompt}"</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-4 md:p-6 backdrop-blur-md">
                <div className="relative w-full aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden bg-black/40 flex items-center justify-center">
                  
                  {isProcessing ? (
                    <motion.div 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex flex-col items-center"
                    >
                      <div className="relative w-16 h-16 mb-6">
                        <div className="absolute inset-0 rounded-full border-4 border-white/10" />
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#7C5CFF] animate-spin" />
                      </div>
                      <p className="text-white font-medium animate-pulse">AI is working its magic...</p>
                    </motion.div>
                  ) : (
                    <motion.img 
                      key="result-image"
                      initial={{ opacity: 0, scale: 1.05 }} 
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      src={generatedDesign} 
                      alt="AI Redesign"
                      className="w-full h-full object-cover"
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
                    <button
                      onClick={handleReset}
                      className="px-8 py-3.5 rounded-full border border-white/20 text-white font-semibold text-sm hover:bg-white/10 transition-colors w-full sm:w-auto"
                    >
                      Start Over
                    </button>
                    
                    <button
                      onClick={handleSave}
                      disabled={isSaved}
                      className={`px-8 py-3.5 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all w-full sm:w-auto
                        ${isSaved 
                          ? 'bg-green-500 text-white cursor-default' 
                          : 'bg-white text-[#0F0F1A] hover:scale-105 hover:shadow-xl hover:shadow-white/10'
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
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
