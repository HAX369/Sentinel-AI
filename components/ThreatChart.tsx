import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ThreatLevel } from '../types';

interface ThreatDataPoint {
    time: string;
    value: number; // 0-100
    level: string;
}

interface ThreatChartProps {
    data: ThreatDataPoint[];
}

const ThreatChart: React.FC<ThreatChartProps> = ({ data }) => {
    return (
        <div className="w-full h-full min-h-[150px] bg-slate-900 rounded-lg border border-slate-800 p-2 relative overflow-hidden">
             <div className="absolute top-2 left-3 z-10 text-[10px] text-slate-500 uppercase tracking-widest font-bold">Sector Activity History</div>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis 
                        dataKey="time" 
                        hide 
                    />
                    <YAxis 
                        hide 
                        domain={[0, 100]} 
                    />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#e2e8f0', fontSize: '12px', borderRadius: '4px' }}
                        itemStyle={{ color: '#10b981' }}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorValue)" 
                        isAnimationActive={true}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default ThreatChart;