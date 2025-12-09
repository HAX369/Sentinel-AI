export enum ThreatLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface TacticalLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
}

export interface DetectedObject {
  label: string;
  confidence: number;
  coordinates: { x: number; y: number; w: number; h: number }; // Normalized 0-1
}

export interface SituationReport {
  timestamp: string;
  threatLevel: ThreatLevel;
  detectedObjects: string[];
  assessment: string;
  recommendations: string[];
}

export enum TabView {
  LIVE_FEED = 'LIVE_FEED',
  INTEL_REPORT = 'INTEL_REPORT',
  SETTINGS = 'SETTINGS'
}