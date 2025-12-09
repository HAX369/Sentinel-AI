import React, { useState, useEffect } from 'react';
import VideoFeed from './VideoFeed';
import IntelligencePanel from './IntelligencePanel';
import ThreatChart from './ThreatChart';
import { SituationReport, TacticalLog, ThreatLevel } from '../types';
import { analyzeFrame } from '../services/geminiService';
import { Bell, Shield, Radio, Menu, Wifi, Battery, AlertTriangle, Terminal } from 'lucide-react';

const Dashboard: React.FC = () => {
    const [logs, setLogs] = useState<TacticalLog[]>([]);
    const [currentReport, setCurrentReport] = useState<SituationReport | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [threatHistory, setThreatHistory] = useState<{time: string, value: number, level: string}[]>([]);

    // Initialize with dummy data for the chart
    useEffect(() => {
        const initialData = Array.from({ length: 20 }, (_, i) => ({
            time: `T-${20-i}`,
            value: 10 + Math.random() * 20,
            level: 'LOW'
        }));
        setThreatHistory(initialData);
        addLog('System initialized. Sector 4 surveillance active.', 'info');
    }, []);

    const addLog = (message: string, type: TacticalLog['type'] = 'info') => {
        const newLog: TacticalLog = {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toLocaleTimeString([], { hour12: false }),
            message,
            type
        };
        setLogs(prev => [newLog, ...prev].slice(0, 50));
    };

    const handleFrameCapture = async (imageData: string) => {
        setIsAnalyzing(true);
        addLog('Capturing frame for deep analysis...', 'info');
        
        try {
            const report = await analyzeFrame(imageData);
            setCurrentReport(report);
            
            // Map threat level to numeric value for chart
            let threatValue = 20;
            let logType: TacticalLog['type'] = 'info';
            
            switch(report.threatLevel) {
                case ThreatLevel.CRITICAL: 
                    threatValue = 95; 
                    logType = 'alert';
                    break;
                case ThreatLevel.HIGH: 
                    threatValue = 75; 
                    logType = 'warning';
                    break;
                case ThreatLevel.MEDIUM: 
                    threatValue = 50; 
                    logType = 'warning';
                    break;
                default: 
                    threatValue = 20;
            }

            // Update Chart
            setThreatHistory(prev => [
                ...prev.slice(1), 
                { time: new Date().toLocaleTimeString(), value: threatValue, level: report.threatLevel }
            ]);

            addLog(`Analysis complete. Threat Level: ${report.threatLevel}`, logType);
            
            // Auto-log detected objects
            if (report.detectedObjects.length > 0) {
                 addLog(`Detected: ${report.detectedObjects.join(', ')}`, 'info');
            }

        } catch (error) {
            addLog('Analysis failed. Check connection.', 'alert');
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Simulate random "ping" logs for atmosphere
    useEffect(() => {
        const interval = setInterval(() => {
            if (Math.random() > 0.8) {
                const msgs = [
                    "Heartbeat signal verified.",
                    "Scanning frequencies 2.4GHz...",
                    "Drone telemetry updated.",
                    "Satellite downlink stable.",
                    "Encrypted packet received."
                ];
                addLog(msgs[Math.floor(Math.random() * msgs.length)], 'info');
            }
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col overflow-hidden">
            {/* Top Bar / HUD Header */}
            <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 z-50 shadow-lg">
                <div className="flex items-center gap-4">
                    <Shield className="text-emerald-500 w-6 h-6" />
                    <div>
                        <h1 className="text-lg font-bold tracking-widest text-white leading-none">SENTINEL AI</h1>
                        <span className="text-[10px] text-slate-500 tracking-[0.2em]">TACTICAL RESPONSE SYSTEM V2.5</span>
                    </div>
                </div>
                
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-4 text-xs font-mono text-slate-500">
                        <div className="flex items-center gap-1"><Wifi size={14} className="text-emerald-500"/> NET: SECURE</div>
                        <div className="flex items-center gap-1"><Radio size={14} className="text-emerald-500"/> SIG: -42dBm</div>
                        <div className="flex items-center gap-1"><Battery size={14} className="text-emerald-500"/> PWR: 98%</div>
                    </div>
                    <div className="h-8 w-[1px] bg-slate-800 mx-2"></div>
                    <button className="p-2 hover:bg-slate-800 rounded-full transition-colors relative">
                        <Bell size={18} />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                    </button>
                    <button className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                        <Menu size={18} />
                    </button>
                </div>
            </header>

            {/* Main Grid Layout */}
            <main className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden relative">
                
                {/* Left Column: Video Feed (Dominant) */}
                <div className="lg:col-span-8 flex flex-col gap-4 h-full min-h-[500px]">
                    <div className="flex-1 relative">
                        <VideoFeed onFrameCapture={handleFrameCapture} isAnalyzing={isAnalyzing} />
                    </div>
                    
                    {/* Secondary Metrics / Chart under video */}
                    <div className="h-48 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-3">
                             <ThreatChart data={threatHistory} />
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col justify-between relative overflow-hidden">
                             {/* Decorative Background Element */}
                             <AlertTriangle className="absolute -right-4 -bottom-4 w-32 h-32 text-slate-800/50 -rotate-12 pointer-events-none" />
                             
                             <div>
                                 <h4 className="text-xs uppercase tracking-widest text-slate-500 mb-1">Current Status</h4>
                                 <div className={`text-2xl font-bold tracking-tighter ${
                                     currentReport?.threatLevel === 'CRITICAL' ? 'text-red-500' : 
                                     currentReport?.threatLevel === 'HIGH' ? 'text-orange-500' : 
                                     currentReport?.threatLevel === 'MEDIUM' ? 'text-amber-400' : 'text-emerald-500'
                                 }`}>
                                     {currentReport?.threatLevel || 'SECURE'}
                                 </div>
                             </div>
                             
                             <div className="space-y-2 relative z-10">
                                 <button 
                                    className="w-full py-2 bg-red-900/30 border border-red-900/50 hover:bg-red-900/50 text-red-400 text-xs uppercase tracking-wider rounded transition-colors"
                                    onClick={() => addLog('Lockdown protocols initiated manually.', 'alert')}
                                >
                                     Initiate Lockdown
                                 </button>
                                 <button 
                                    className="w-full py-2 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 text-xs uppercase tracking-wider rounded transition-colors"
                                    onClick={() => addLog('Drone dispatch sequence started.', 'info')}
                                >
                                     Deploy Drone Support
                                 </button>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Intel & Logs */}
                <div className="lg:col-span-4 flex flex-col gap-4 h-full overflow-hidden">
                    
                    {/* Intelligence Panel */}
                    <div className="flex-1 min-h-[300px]">
                        <IntelligencePanel report={currentReport} isLoading={isAnalyzing} />
                    </div>

                    {/* Live Terminal Log */}
                    <div className="h-64 bg-black border border-slate-800 rounded-lg p-2 font-mono text-xs overflow-hidden flex flex-col">
                        <div className="flex items-center gap-2 p-2 border-b border-slate-900 mb-2">
                             <Terminal size={12} className="text-emerald-500" />
                             <span className="uppercase text-slate-500 tracking-widest">System Logs</span>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-1 p-1 scrollbar-hide">
                            {logs.map((log) => (
                                <div key={log.id} className="flex gap-2 animate-fadeIn">
                                    <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                                    <span className={`${
                                        log.type === 'alert' ? 'text-red-500 font-bold' : 
                                        log.type === 'warning' ? 'text-amber-400' : 
                                        log.type === 'success' ? 'text-emerald-400' : 'text-slate-400'
                                    }`}>
                                        {log.message}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;