import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, Image as ImageIcon, Download, Palette, RefreshCw, Eraser, Paintbrush, Scissors, BoxSelect } from 'lucide-react';
import { removeBackground } from '@imgly/background-removal';
import './App.css';

function App() {
  const [appState, setAppState] = useState('upload'); // 'upload', 'loading', 'editor'
  const [originalImage, setOriginalImage] = useState(null); // URL
  const [processedImageBlob, setProcessedImageBlob] = useState(null); // Blob
  const [processedImageUrl, setProcessedImageUrl] = useState(null); // URL
  const [loadingProgress, setLoadingProgress] = useState(0);
  
  const handleUpload = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    
    const imageUrl = URL.createObjectURL(file);
    setOriginalImage(imageUrl);
    setAppState('loading');
    processImage(file);
  };

  const processImage = async (file) => {
    try {
      const config = {
        model: 'isnet', 
        progress: (key, current, total) => {
          if (key !== 'compute:inference') {
             const percentage = Math.round((current / total) * 100);
             if (percentage > 0) setLoadingProgress(percentage);
          }
        }
      };

      const blob = await removeBackground(file, config);
      setProcessedImageBlob(blob);
      setProcessedImageUrl(URL.createObjectURL(blob));
      setAppState('editor');
    } catch (error) {
      console.error("Error removing background:", error);
      alert("Arka plan kaldırılırken bir hata oluştu. Lütfen tekrar deneyin.");
      setAppState('upload');
    }
  };

  const resetApp = () => {
    setAppState('upload');
    setOriginalImage(null);
    setProcessedImageBlob(null);
    setProcessedImageUrl(null);
    setLoadingProgress(0);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>BGremover Pro</h1>
        <p>Yapay zeka ile saniyeler içinde arka planı kaldırın. Mükemmel kesim, %100 gizlilik (tarayıcıda çalışır).</p>
      </header>

      <main className="main-content">
        {appState === 'upload' && <Uploader onUpload={handleUpload} />}
        {appState === 'loading' && <LoadingScreen progress={loadingProgress} />}
        {appState === 'editor' && (
          <Editor 
            originalImage={originalImage} 
            processedImageUrl={processedImageUrl} 
            onReset={resetApp} 
          />
        )}
      </main>
    </div>
  );
}

// Uploader Component
function Uploader({ onUpload }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`uploader-container ${isDragActive ? 'drag-active' : ''}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current.click()}
    >
      <input 
        ref={fileInputRef}
        type="file" 
        className="file-input" 
        accept="image/*" 
        onChange={handleChange} 
      />
      
      <div className="upload-icon-wrapper">
        <Upload size={40} />
      </div>
      <h3 className="upload-text">Görseli Sürükleyin veya Seçin</h3>
      <p className="upload-subtext">Yüksek çözünürlüklü JPG veya PNG dosyaları desteklenir</p>
      
      <button className="btn-primary" style={{ marginTop: '2rem' }}>
        <ImageIcon size={20} />
        Dosya Seç
      </button>
    </div>
  );
}

// Loading Screen Component
function LoadingScreen({ progress }) {
  return (
    <div className="glass-panel loading-container">
      <div className="spinner"></div>
      <h3 className="loading-text">Yapay Zeka Çalışıyor</h3>
      <p className="loading-subtext">Arka plan sihirli bir şekilde kaldırılıyor...</p>
      
      {progress > 0 && progress < 100 && (
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
          <p style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Model yükleniyor: %{progress}
          </p>
        </div>
      )}
    </div>
  );
}

// Editor Component
function Editor({ originalImage, processedImageUrl, onReset }) {
  const [bgColor, setBgColor] = useState('transparent');
  const [viewMode, setViewMode] = useState('result'); 
  
  const [brushMode, setBrushMode] = useState('none'); 
  const [brushSize, setBrushSize] = useState(40);
  const [edgeThreshold, setEdgeThreshold] = useState(0); 
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Shadow State
  const [shadowEnabled, setShadowEnabled] = useState(false);
  const [shadowColor, setShadowColor] = useState('#000000');
  const [shadowOpacity, setShadowOpacity] = useState(50);
  const [shadowBlur, setShadowBlur] = useState(20);
  const [shadowOffsetX, setShadowOffsetX] = useState(0);
  const [shadowOffsetY, setShadowOffsetY] = useState(15);
  
  const canvasRef = useRef(null);
  const cursorRef = useRef(null);
  const originalImgRef = useRef(null);
  const processedImgRef = useRef(null);
  const lastPosRef = useRef(null);

  const colors = [
    { name: 'Şeffaf', value: 'transparent' },
    { name: 'Beyaz', value: '#ffffff' },
    { name: 'Siyah', value: '#000000' },
    { name: 'Mavi', value: '#3b82f6' },
    { name: 'Mor', value: '#8b5cf6' },
    { name: 'Pembe', value: '#ec4899' },
    { name: 'Yeşil', value: '#10b981' },
    { name: 'Sarı', value: '#f59e0b' }
  ];

  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const redrawBaseImage = useCallback(() => {
    const canvas = canvasRef.current;
    const procImg = processedImgRef.current;
    if (canvas && procImg) {
      canvas.width = procImg.width;
      canvas.height = procImg.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(procImg, 0, 0);

      if (edgeThreshold > 0) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > 0) {
            data[i] = data[i] >= edgeThreshold ? 255 : 0;
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }
    }
  }, [edgeThreshold]);

  useEffect(() => {
    const origImg = new Image();
    origImg.crossOrigin = "Anonymous";
    origImg.src = originalImage;
    origImg.onload = () => {
      originalImgRef.current = origImg;
      
      const procImg = new Image();
      procImg.crossOrigin = "Anonymous";
      procImg.src = processedImageUrl;
      procImg.onload = () => {
        processedImgRef.current = procImg;
        redrawBaseImage();
      };
    };
  }, [originalImage, processedImageUrl, redrawBaseImage]);

  useEffect(() => {
    if (processedImgRef.current) redrawBaseImage();
  }, [edgeThreshold, redrawBaseImage]);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    // Use offsetWidth instead of getBoundingClientRect() because CSS drop-shadow 
    // expands the bounding rect, causing massive coordinate offsets.
    const scaleX = canvas.width / canvas.offsetWidth;
    const scaleY = canvas.height / canvas.offsetHeight;
    
    return {
      x: e.nativeEvent.offsetX * scaleX,
      y: e.nativeEvent.offsetY * scaleY
    };
  };

  const drawBrushStroke = (startX, startY, endX, endY) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    if (brushMode === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    } else if (brushMode === 'restore') {
      ctx.globalCompositeOperation = 'source-over';
      const dist = Math.hypot(endX - startX, endY - startY);
      const steps = Math.max(1, Math.ceil(dist / (brushSize / 4)));
      
      for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        const cx = startX + (endX - startX) * t;
        const cy = startY + (endY - startY) * t;
        
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, brushSize / 2, 0, Math.PI * 2);
        ctx.clip();
        if (originalImgRef.current) {
          ctx.drawImage(originalImgRef.current, 0, 0, canvas.width, canvas.height);
        }
        ctx.restore();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  const updateCursorVisual = (e) => {
    if (brushMode === 'none' || viewMode === 'original') return;
    const canvas = canvasRef.current;
    const cursor = cursorRef.current;
    if (canvas && cursor) {
      const scaleX = canvas.width / canvas.offsetWidth;
      const displaySize = brushSize / scaleX;
      
      cursor.style.display = 'block';
      cursor.style.width = `${displaySize}px`;
      cursor.style.height = `${displaySize}px`;
      // Use translate3d for GPU acceleration and smooth 60fps tracking
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    }
  };

  const handleMouseEnter = (e) => {
    updateCursorVisual(e);
  };

  const handleMouseDown = (e) => {
    if (brushMode === 'none' || viewMode === 'original') return;
    setIsDrawing(true);
    const pos = getCoordinates(e);
    if (pos) {
      lastPosRef.current = pos;
      drawBrushStroke(pos.x, pos.y, pos.x, pos.y);
    }
  };

  const handleMouseMove = (e) => {
    updateCursorVisual(e);

    if (!isDrawing || brushMode === 'none' || viewMode === 'original') return;
    const currentPos = getCoordinates(e);
    if (currentPos && lastPosRef.current) {
      drawBrushStroke(lastPosRef.current.x, lastPosRef.current.y, currentPos.x, currentPos.y);
      lastPosRef.current = currentPos;
    }
  };

  const handleMouseLeave = () => {
    if (cursorRef.current) {
      cursorRef.current.style.display = 'none';
    }
    setIsDrawing(false);
    lastPosRef.current = null;
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    lastPosRef.current = null;
  };

  const handleDownload = () => {
    const mainCanvas = canvasRef.current;
    if (!mainCanvas) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = mainCanvas.width;
    tempCanvas.height = mainCanvas.height;
    const ctx = tempCanvas.getContext('2d');

    if (bgColor !== 'transparent') {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    }
    
    if (shadowEnabled) {
      ctx.shadowColor = hexToRgba(shadowColor, shadowOpacity / 100);
      ctx.shadowBlur = shadowBlur;
      ctx.shadowOffsetX = shadowOffsetX;
      ctx.shadowOffsetY = shadowOffsetY;
    }

    ctx.drawImage(mainCanvas, 0, 0);

    const link = document.createElement('a');
    link.download = 'bg-removed-pro.png';
    link.href = tempCanvas.toDataURL('image/png', 1.0);
    link.click();
  };

  return (
    <div className="glass-panel editor-container">
      {/* High-Performance Floating Brush Cursor */}
      <div 
        ref={cursorRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          borderRadius: '50%',
          border: '1.5px solid white',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(0,0,0,0.6)',
          pointerEvents: 'none',
          zIndex: 9999,
          mixBlendMode: 'difference',
          display: 'none',
          willChange: 'transform'
        }}
      />

      {/* Preview Section */}
      <div 
        className={`preview-section ${bgColor === 'transparent' ? 'checkerboard' : ''} ${brushMode !== 'none' ? 'brush-active' : ''}`} 
        style={{ backgroundColor: bgColor !== 'transparent' ? bgColor : 'transparent', position: 'relative' }}
      >
        {viewMode === 'original' ? (
          <img 
            src={originalImage} 
            alt="Original" 
            className="preview-image" 
          />
        ) : (
          <canvas 
            ref={canvasRef} 
            className="preview-canvas"
            onMouseEnter={handleMouseEnter}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            style={{ 
              cursor: brushMode !== 'none' ? 'none' : 'default',
              maxWidth: '100%',
              maxHeight: '600px',
              objectFit: 'contain',
              display: 'block',
              filter: shadowEnabled ? `drop-shadow(${shadowOffsetX}px ${shadowOffsetY}px ${shadowBlur}px ${hexToRgba(shadowColor, shadowOpacity/100)})` : 'none',
              transition: 'filter 0.3s ease'
            }}
          />
        )}
      </div>

      {/* Controls Section */}
      <div className="controls-section">
        <div className="view-toggle">
          <button 
            className={`toggle-btn ${viewMode === 'original' ? 'active' : ''}`}
            onClick={() => {
              setViewMode('original');
              setBrushMode('none');
            }}
          >
            Orijinal
          </button>
          <button 
            className={`toggle-btn ${viewMode === 'result' ? 'active' : ''}`}
            onClick={() => setViewMode('result')}
          >
            Sonuç
          </button>
        </div>

        {/* Brush Tools */}
        {viewMode === 'result' && (
          <div className="control-group brush-controls">
            <label className="control-label">
              <Paintbrush size={18} />
              Manuel Düzenleme (Fırça)
            </label>
            <div className="view-toggle" style={{ marginBottom: '12px' }}>
              <button 
                className={`toggle-btn ${brushMode === 'none' ? 'active' : ''}`}
                onClick={() => {
                  setBrushMode('none');
                  if (cursorRef.current) cursorRef.current.style.display = 'none';
                }}
              >
                Kapalı
              </button>
              <button 
                className={`toggle-btn ${brushMode === 'erase' ? 'active' : ''}`}
                onClick={() => setBrushMode('erase')}
              >
                <Eraser size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }}/>
                Silgi
              </button>
              <button 
                className={`toggle-btn ${brushMode === 'restore' ? 'active' : ''}`}
                onClick={() => setBrushMode('restore')}
              >
                <Paintbrush size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }}/>
                Geri Getir
              </button>
            </div>
            
            {brushMode !== 'none' && (
              <div className="brush-size-slider">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Fırça Boyutu</span>
                  <span>{brushSize}px</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="300" 
                  value={brushSize} 
                  onChange={(e) => setBrushSize(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent)', marginTop: '8px' }}
                />
              </div>
            )}
          </div>
        )}

        {/* Edge Hardness */}
        {viewMode === 'result' && (
          <div className="control-group">
            <label className="control-label" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scissors size={18} />
                Keskinlik (Transparanlık)
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {edgeThreshold === 0 ? 'Kapalı' : `%${Math.round((edgeThreshold/255)*100)}`}
              </span>
            </label>
            <input 
              type="range" 
              min="0" 
              max="255" 
              value={edgeThreshold} 
              onChange={(e) => setEdgeThreshold(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>
        )}

        {/* Drop Shadow Controls */}
        {viewMode === 'result' && (
          <div className="control-group shadow-controls" style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '16px' }}>
            <label className="control-label" style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BoxSelect size={18} />
                Dış Gölge (Drop Shadow)
              </span>
              <div className="toggle-switch">
                <input 
                  type="checkbox" 
                  id="shadow-toggle" 
                  checked={shadowEnabled} 
                  onChange={(e) => setShadowEnabled(e.target.checked)} 
                  style={{ accentColor: 'var(--accent)', transform: 'scale(1.2)' }}
                />
              </div>
            </label>
            
            {shadowEnabled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input type="color" value={shadowColor} onChange={(e) => setShadowColor(e.target.value)} style={{ width: '32px', height: '32px', border: 'none', borderRadius: '8px', cursor: 'pointer', padding: 0 }} />
                  <span style={{ fontSize: '0.9rem' }}>Gölge Rengi</span>
                </div>
                
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>Saydamlık</span><span>%{shadowOpacity}</span>
                  </div>
                  <input type="range" min="0" max="100" value={shadowOpacity} onChange={(e) => setShadowOpacity(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent)' }} />
                </div>
                
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>Bulanıklık</span><span>{shadowBlur}px</span>
                  </div>
                  <input type="range" min="0" max="100" value={shadowBlur} onChange={(e) => setShadowBlur(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent)' }} />
                </div>
                
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>Aşağı Kaydırma (Y)</span><span>{shadowOffsetY}px</span>
                  </div>
                  <input type="range" min="-50" max="50" value={shadowOffsetY} onChange={(e) => setShadowOffsetY(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent)' }} />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="control-group">
          <label className="control-label">
            <Palette size={18} />
            Arka Plan Rengi
          </label>
          <div className="color-options">
            {colors.map((c) => (
              <button
                key={c.value}
                className={`color-btn ${c.value === 'transparent' ? 'transparent' : ''} ${bgColor === c.value ? 'active' : ''}`}
                style={{ backgroundColor: c.value !== 'transparent' ? c.value : 'transparent' }}
                title={c.name}
                onClick={() => setBgColor(c.value)}
              />
            ))}
          </div>
        </div>

        <div className="action-buttons" style={{ marginTop: '1rem' }}>
          <button className="btn-primary" onClick={handleDownload}>
            <Download size={20} />
            Yüksek Kalitede İndir
          </button>
          <button className="btn-secondary" onClick={onReset}>
            <RefreshCw size={18} />
            Yeni Görsel Yükle
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
