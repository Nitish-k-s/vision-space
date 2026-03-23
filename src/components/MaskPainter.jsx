import { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

export default function MaskPainter({ imageUrl, onMaskReady, onClose }) {
  const canvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const [rect, setRect] = useState(null);       // confirmed rect {x,y,w,h} in canvas coords
  const [drawing, setDrawing] = useState(false);
  const startPos = useRef(null);
  const imgRef = useRef(null);

  // Load image and size canvases
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      const canvas = canvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!canvas || !maskCanvas) return;

      const maxW = Math.min(window.innerWidth - 48, 900);
      const maxH = window.innerHeight - 200;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      canvas.width = img.width;
      canvas.height = img.height;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      maskCanvas.width = img.width;
      maskCanvas.height = img.height;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
    };
    img.src = imageUrl;
  }, [imageUrl]);

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.round((clientX - rect.left) * scaleX),
      y: Math.round((clientY - rect.top) * scaleY),
    };
  };

  const redraw = useCallback((currentRect) => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    if (currentRect) {
      // Dim outside
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Clear inside rect (show original)
      ctx.clearRect(currentRect.x, currentRect.y, currentRect.w, currentRect.h);
      ctx.drawImage(img,
        currentRect.x, currentRect.y, currentRect.w, currentRect.h,
        currentRect.x, currentRect.y, currentRect.w, currentRect.h
      );
      // Red border
      ctx.strokeStyle = '#ff4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(currentRect.x, currentRect.y, currentRect.w, currentRect.h);
    }
  }, []);

  const onMouseDown = useCallback((e) => {
    e.preventDefault();
    const pos = getPos(e, canvasRef.current);
    startPos.current = pos;
    setDrawing(true);
    setRect(null);
  }, []);

  const onMouseMove = useCallback((e) => {
    if (!drawing || !startPos.current) return;
    e.preventDefault();
    const pos = getPos(e, canvasRef.current);
    const r = {
      x: Math.min(startPos.current.x, pos.x),
      y: Math.min(startPos.current.y, pos.y),
      w: Math.abs(pos.x - startPos.current.x),
      h: Math.abs(pos.y - startPos.current.y),
    };
    redraw(r);
  }, [drawing, redraw]);

  const onMouseUp = useCallback((e) => {
    if (!drawing || !startPos.current) return;
    e.preventDefault();
    const pos = getPos(e, canvasRef.current);
    const r = {
      x: Math.min(startPos.current.x, pos.x),
      y: Math.min(startPos.current.y, pos.y),
      w: Math.abs(pos.x - startPos.current.x),
      h: Math.abs(pos.y - startPos.current.y),
    };
    if (r.w > 10 && r.h > 10) {
      setRect(r);
      redraw(r);
    } else {
      redraw(null);
    }
    setDrawing(false);
    startPos.current = null;
  }, [drawing, redraw]);

  const clearRect = () => {
    setRect(null);
    redraw(null);
  };

  const confirmMask = () => {
    if (!rect) return;
    const maskCanvas = maskCanvasRef.current;
    const mCtx = maskCanvas.getContext('2d');
    // Black background
    mCtx.fillStyle = 'black';
    mCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    // White rectangle = area to change
    mCtx.fillStyle = 'white';
    mCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
    maskCanvas.toBlob((blob) => onMaskReady(blob), 'image/png');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 250,
        background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(8px)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'flex-start', padding: '16px 24px 24px',
        gap: '12px', overflowY: 'auto',
      }}
    >
      <div style={{ color: 'white', textAlign: 'center' }}>
        <p style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>Draw a box around the object to replace</p>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>Click and drag to select the area</p>
      </div>

      <div style={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 0 0 2px rgba(124,92,255,0.5)', cursor: 'crosshair' }}>
        <canvas
          ref={canvasRef}
          style={{ display: 'block', maxWidth: '100%', touchAction: 'none', userSelect: 'none' }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onTouchStart={onMouseDown}
          onTouchMove={onMouseMove}
          onTouchEnd={onMouseUp}
        />
        <canvas ref={maskCanvasRef} style={{ display: 'none' }} />
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={onClose} style={{
          padding: '10px 20px', borderRadius: '999px',
          background: 'rgba(255,255,255,0.1)', color: 'white',
          border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer', fontSize: '13px',
        }}>Cancel</button>

        <button onClick={clearRect} style={{
          padding: '10px 20px', borderRadius: '999px',
          background: 'rgba(255,255,255,0.1)', color: 'white',
          border: '1px solid rgba(255,255,255,0.15)', cursor: 'pointer', fontSize: '13px',
        }}>Clear</button>

        <button
          onClick={confirmMask}
          disabled={!rect}
          style={{
            padding: '10px 24px', borderRadius: '999px',
            background: rect ? 'linear-gradient(135deg, #8C7D6B, #A9927D)' : 'rgba(255,255,255,0.1)',
            color: 'white', border: 'none', cursor: rect ? 'pointer' : 'not-allowed',
            fontSize: '13px', fontWeight: 600,
          }}
        >
          Apply & Generate
        </button>
      </div>
    </motion.div>
  );
}
