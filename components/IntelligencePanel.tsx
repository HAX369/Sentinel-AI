import React from 'react';
import { SituationReport, ThreatLevel } from '../types';
import { ShieldAlert, ShieldCheck, Target, FileText, Activity } from 'lucide-react';

interface IntelligencePanelProps {
  report: SituationReport | null;
  isLoading: boolean;
}

const IntelligencePanel: React.FC<IntelligencePanelProps> = ({ report, isLoading }) => {
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-slate-900/50 border border-slate-800 rounded-lg animate-pulse">
        <Activity className="w-12 h-12 text-emerald-500 mb-4 animate-spin-slow" />
        <p className="text-emerald-500 font-mono text-sm tracking-widest">GENERATING INTEL REPORT...</p>
        <div className="w-full max-w-[200px] h-1 bg-slate-800 mt-4 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 animate-progress"></div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-500">
        <ShieldCheck className="w-16 h-16 mb-4 opacity-20" />
        <p className="text-sm font-mono tracking-widest text-center">SYSTEM STANDBY<br/>AWAITING ANALYSIS DATA</p>
      </div>
    );
  }

  const getThreatColor = (level: ThreatLevel) => {
    switch(level) {
      case ThreatLevel.CRITICAL: return 'text-red-500 border-red-500 bg-red-500/10';
      case ThreatLevel.HIGH: return 'text-orange-500 border-orange-500 bg-orange-500/10';
      case ThreatLevel.MEDIUM: return 'text-amber-400 border-amber-400 bg-amber-400/10';
      default: return 'text-emerald-500 border-emerald-500 bg-emerald-500/10';
    }
  };

  const colorClass = getThreatColor(report.threatLevel);

  return (
    <div className="h-full overflow-y-auto bg-slate-900 border border-slate-700 rounded-lg p-4 font-mono text-sm relative">
      <div className="absolute top-0 right-0 p-2 opacity-50 text-[10px] text-slate-500">
        ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
      </div>

      <div className="mb-6 pb-4 border-b border-slate-800">
        <h3 className="text-slate-400 text-xs uppercase tracking-widest mb-2">Threat Level Assessment</h3>
        <div className={`flex items-center gap-3 px-4 py-3 border-l-4 ${colorClass}`}>
            <ShieldAlert className="w-6 h-6" />
            <div>
                <span className="block text-xl font-bold tracking-tighter">{report.threatLevel}</span>
                <span className="text-[10px] opacity-80">{report.timestamp}</span>
            </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-slate-400 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
            <Target size={14} /> Detected Entities
        </h3>
        <div className="flex flex-wrap gap-2">
            {report.detectedObjects.length > 0 ? (
                report.detectedObjects.map((obj, i) => (
                    <span key={i} className="px-2 py-1 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded uppercase">
                        {obj}
                    </span>
                ))
            ) : (
                <span className="text-slate-500 italic">No significant entities detected.</span>
            )}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-slate-400 text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
            <FileText size={14} /> Tactical Analysis
        </h3>
        <p className="text-slate-300 leading-relaxed p-3 bg-slate-950/50 rounded border border-slate-800/50">
            {report.assessment}
        </p>
      </div>

      <div>
        <h3 className="text-slate-400 text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
            <Activity size={14} /> Recommended Actions
        </h3>
        <ul className="space-y-2">
            {report.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-3 p-2 hover:bg-slate-800/50 rounded transition-colors cursor-default">
                    <span className="text-emerald-500 font-bold">0{i + 1}</span>
                    <span className="text-slate-300">{rec}</span>
                </li>
            ))}
        </ul>
      </div>
    </div>
  );
};

export default IntelligencePanel;