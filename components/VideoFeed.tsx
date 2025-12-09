import React, { useRef, useEffect, useState } from 'react';
import { Camera, Upload, AlertCircle, Scan, Activity } from 'lucide-react';

interface VideoFeedProps {
  onFrameCapture: (imageData: string) => void;
  isAnalyzing: boolean;
}

const VideoFeed: React.FC<VideoFeedProps> = ({ onFrameCapture, isAnalyzing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [useCamera, setUseCamera] = useState(true);

  // Initialize Camera
  useEffect(() => {
    const startCamera = async () => {
      if (useCamera) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setStreamActive(true);
          }
        } catch (err) {
          console.error("Error accessing camera:", err);
          setStreamActive(false);
        }
      } else {
         if (videoRef.current && videoRef.current.srcObject) {
            const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
         }
         setStreamActive(false);
      }
    };

    startCamera();

    return () => {
       // Cleanup tracks on unmount
       if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
       }
    };
  }, [useCamera]);

  // Simulated Overlay Animation loop
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    const drawOverlay = () => {
      if (!ctx || !canvas) return;
      
      // Clear previous frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (!streamActive) return;

      const time = Date.now();

      // Draw Center Reticle
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)'; // Emerald 500
      ctx.lineWidth = 2;
      ctx.beginPath();
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const size = 40;
      
      // Crosshair
      ctx.moveTo(cx - size, cy);
      ctx.lineTo(cx + size, cy);
      ctx.moveTo(cx, cy - size);
      ctx.lineTo(cx, cy + size);
      ctx.stroke();

      // Simulated Bounding Boxes (Randomly appearing to look like 'scanning')
      if (Math.random() > 0.95) {
         // Create a temporary 'detection'
      }

      // Scanning line
      const scanY = (time / 10) % canvas.height;
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(canvas.width, scanY);
      ctx.stroke();

      // Analyzing Indicator
      if (isAnalyzing) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.1)'; // Red background tint
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '20px JetBrains Mono';
        ctx.fillStyle = '#ef4444';
        ctx.fillText("ANALYZING HOSTILES...", 20, 40);
      }

      animationFrameId = requestAnimationFrame(drawOverlay);
    };

    if (streamActive) {
      drawOverlay();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [streamActive, isAnalyzing]);

  // Resize canvas to match video
  const handleVideoLoad = () => {
    if (videoRef.current && canvasRef.current) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
    }
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        onFrameCapture(dataUrl);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && videoRef.current) {
      setUseCamera(false);
      const url = URL.createObjectURL(file);
      videoRef.current.src = url;
      videoRef.current.play();
      setStreamActive(true);
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden border border-slate-700 rounded-lg shadow-2xl flex flex-col group">
      {/* Video Layer */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        onLoadedMetadata={handleVideoLoad}
        className="absolute inset-0 w-full h-full object-cover opacity-80"
      />
      
      {/* Canvas Layer for Overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      
      {/* CRT Scanline CSS Overlay */}
      <div className="absolute inset-0 scanline pointer-events-none"></div>

      {/* No Signal State */}
      {!streamActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 z-20">
          <Activity className="w-16 h-16 mb-4 animate-pulse" />
          <p className="text-xl font-bold tracking-widest">NO SIGNAL_</p>
          <p className="text-sm mt-2 opacity-50">INITIALIZE FEED SOURCE</p>
        </div>
      )}

      {/* Controls Overlay (Always visible on hover or bottom) */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent flex justify-between items-end z-30 transition-opacity opacity-100">
        <div className="flex gap-2">
            <button 
                onClick={() => setUseCamera(true)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded border ${useCamera ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500' : 'bg-slate-800 text-slate-400 border-slate-600 hover:bg-slate-700'}`}
            >
                <Camera size={14} /> Live Cam
            </button>
            <label className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded border bg-slate-800 text-slate-400 border-slate-600 hover:bg-slate-700 cursor-pointer">
                <Upload size={14} /> Upload Feed
                <input type="file" accept="video/*" onChange={handleFileUpload} className="hidden" />
            </label>
        </div>
        
        <button 
            onClick={captureFrame}
            disabled={!streamActive || isAnalyzing}
            className={`flex items-center gap-2 px-6 py-2 text-sm font-bold uppercase tracking-widest rounded shadow-lg transition-all
            ${isAnalyzing 
                ? 'bg-amber-500/20 border-amber-500 text-amber-500 cursor-wait' 
                : 'bg-red-600 hover:bg-red-500 text-white border border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.5)]'
            }`}
        >
            {isAnalyzing ? (
                <>
                  <Scan className="animate-spin" size={18} /> PROCESSING
                </>
            ) : (
                <>
                  <AlertCircle size={18} /> ANALYZE THREATS
                </>
            )}
        </button>
      </div>
      
      {/* Corner Brackets UI */}
      <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-emerald-500/50 pointer-events-none"></div>
      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-emerald-500/50 pointer-events-none"></div>
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-emerald-500/50 pointer-events-none"></div>
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-emerald-500/50 pointer-events-none"></div>
      
      {/* Status Badge */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 bg-black/60 backdrop-blur-sm border border-slate-700 rounded-full text-xs font-mono z-20">
        <div className={`w-2 h-2 rounded-full ${streamActive ? 'bg-red-500 animate-pulse' : 'bg-slate-500'}`}></div>
        <span className={streamActive ? 'text-red-400' : 'text-slate-500'}>{streamActive ? 'LIVE FEED // REC' : 'OFFLINE'}</span>
      </div>

    </div>
  );
};

export default VideoFeed;