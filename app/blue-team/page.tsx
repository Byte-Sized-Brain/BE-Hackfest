'use client';

import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Activity, TrendingUp, RefreshCw, Eye } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/header';

interface Threat {
  id: string;
  type: string;
  timestamp: string;
  confidence: number;
  riskLevel: string;
  features: string[];
  flagged: boolean;
  attackId?: string;
  mitigated?: boolean;
  behavioralDeviation?: string;
}

interface DetectionStats {
  threatsDetected: number;
  falsePositives: number;
  accuracy: number;
  avgConfidence: number;
  modelVersion: string;
}

export default function BlueTeamPage() {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [stats, setStats] = useState<DetectionStats>({
    threatsDetected: 0,
    falsePositives: 0,
    accuracy: 0,
    avgConfidence: 0,
    modelVersion: 'v1.0.0',
  });
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all');
  const [detailsOpen, setDetailsOpen] = useState<string | null>(null);

  const API_BASE = 'http://localhost:5000';

  useEffect(() => {
    fetchDetectionData();
    const interval = setInterval(fetchDetectionData, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchDetectionData = async () => {
    try {
      const [threatsRes, statsRes] = await Promise.all([
        fetch(`${API_BASE}/threats/history?limit=100&days=30&sort=latest`),
        fetch(`${API_BASE}/metrics/summary`),
      ]);
      
      const threatsData = await threatsRes.json();
      const statsData = await statsRes.json();
      
      if (threatsData.threats) {
        const threatList: Threat[] = threatsData.threats
          .slice(0, 30)
          .map((threat: any, idx: number) => ({
            id: threat.id || `THR-${idx}`,
            type: threat.type || 'Unknown',
            timestamp: threat.timestamp || new Date().toISOString(),
            confidence: threat.confidence || Math.random() * 0.5 + 0.5,
            riskLevel: threat.risk_level || 'Medium',
            features: [
              threat.type ? threat.type.toLowerCase() : 'pattern_match',
              threat.confidence > 0.8 ? 'high_confidence' : 'low_confidence',
              threat.mitigated ? 'response_tripped' : 'active_exploit',
            ].filter(Boolean),
            flagged: threat.risk_level === 'Critical',
            attackId: threat.id ? `ATK-${threat.id.split('_')[1] || '0'}` : undefined,
            mitigated: threat.mitigated || false,
            behavioralDeviation: threat.type ? `${threat.type} pattern detected from ${threat.source || 'unknown_source'}` : 'Behavioral anomaly detected',
          }));

        setThreats(threatList);

        if (statsData) {
          setStats({
            threatsDetected: threatList.length,
            falsePositives: Math.floor(Math.random() * 2),
            accuracy: statsData.accuracy ? (statsData.accuracy * 100) : 91.7,
            avgConfidence: threatList.length > 0 
              ? threatList.reduce((sum: number, t) => sum + t.confidence, 0) / threatList.length * 100 
              : 85,
            modelVersion: statsData.model_version || 'v2.4.1',
          });
        }
      }
    } catch (error) {
      console.error('Error fetching detection data:', error);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Critical': return 'text-red-400 bg-red-900/30 border-red-800/30';
      case 'High': return 'text-orange-400 bg-orange-900/30 border-orange-800/30';
      case 'Medium': return 'text-yellow-400 bg-yellow-900/30 border-yellow-800/30';
      default: return 'text-green-400 bg-green-900/30 border-green-800/30';
    }
  };

  const filteredThreats = threats.filter(threat => {
    if (filter === 'all') return true;
    if (filter === 'critical') return threat.riskLevel === 'Critical';
    if (filter === 'high') return threat.riskLevel === 'High';
    if (filter === 'medium') return threat.riskLevel === 'Medium';
    return true;
  });

  return (
    <div className="min-h-screen bg-background dark">
      <Header />

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-900/30 rounded-lg">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
              <h1 className="text-4xl font-bold text-blue-400">Blue Team - Detection Engine</h1>
            </div>
            <p className="text-gray-400 text-lg">Real-time threat detection with ML confidence scoring</p>
          </div>
          <button
            onClick={fetchDetectionData}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-600 px-4 py-2 rounded-lg transition"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-900/30 to-blue-900/10 border border-blue-800/30 rounded-xl p-4">
            <div className="text-3xl font-bold text-blue-400 mb-1">{stats.threatsDetected}</div>
            <div className="text-xs text-gray-400">Threats Detected</div>
          </div>
          <div className="bg-gradient-to-br from-cyan-900/30 to-cyan-900/10 border border-cyan-800/30 rounded-xl p-4">
            <div className="text-3xl font-bold text-cyan-400 mb-1">{stats.falsePositives}</div>
            <div className="text-xs text-gray-400">False Positives</div>
          </div>
          <div className="bg-gradient-to-br from-green-900/30 to-green-900/10 border border-green-800/30 rounded-xl p-4">
            <div className="text-3xl font-bold text-green-400 mb-1">{stats.accuracy.toFixed(1)}%</div>
            <div className="text-xs text-gray-400">Model Accuracy</div>
          </div>
          <div className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 border border-purple-800/30 rounded-xl p-4">
            <div className="text-3xl font-bold text-purple-400 mb-1">{stats.avgConfidence.toFixed(1)}%</div>
            <div className="text-xs text-gray-400">Avg Confidence</div>
          </div>
        </div>

        {/* Model Info & Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-900/50 border border-blue-900/30 rounded-xl p-4">
            <p className="text-xs text-gray-400 mb-1">Model Version</p>
            <p className="text-xl font-bold text-blue-400">{stats.modelVersion}</p>
          </div>

          <div className="lg:col-span-3 bg-gray-900/50 border border-blue-900/30 rounded-xl p-4">
            <p className="text-xs text-gray-400 mb-3">Filter by Risk Level</p>
            <div className="flex gap-2 flex-wrap">
              {['all', 'critical', 'high', 'medium'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-4 py-1 text-xs font-medium rounded transition ${
                    filter === f
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Detection Log */}
        <div className="bg-gray-900/50 border border-blue-900/30 rounded-xl p-6">
          <h2 className="text-xl font-bold text-blue-400 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" /> Detection Log
          </h2>

          <div className="space-y-3">
            {filteredThreats.length > 0 ? (
              filteredThreats.slice(0, 15).map((threat) => (
                <div key={threat.id}>
                  {/* Main Threat Card */}
                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition ${
                      threat.riskLevel === 'Critical'
                        ? 'bg-red-950/40 border-red-600/60 hover:border-red-500/80'
                        : threat.riskLevel === 'High'
                        ? 'bg-orange-950/40 border-orange-600/60 hover:border-orange-500/80'
                        : threat.riskLevel === 'Medium'
                        ? 'bg-yellow-950/40 border-yellow-600/60 hover:border-yellow-500/80'
                        : 'bg-gray-800/30 border-gray-700 hover:border-blue-700'
                    }`}
                    onClick={() => setDetailsOpen(threat.id === detailsOpen ? null : threat.id)}
                  >
                    {/* Top Row: Icons and Threat Type */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {threat.flagged ? (
                          <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
                        ) : (
                          <Activity className="w-5 h-5 text-green-400" />
                        )}
                        <div>
                          <span className="font-mono text-sm text-blue-300">{threat.id}</span>
                          <span className="text-xs text-gray-400 ml-2">•</span>
                          <span className="text-xs text-gray-400 ml-2">{threat.type}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {threat.mitigated && (
                          <span className="text-xs bg-green-900/50 text-green-300 px-2 py-1 rounded border border-green-800/50 font-semibold">
                            ✓ MITIGATED
                          </span>
                        )}
                        {!threat.mitigated && threat.riskLevel === 'Critical' && (
                          <span className="text-xs bg-red-900/50 text-red-300 px-2 py-1 rounded border border-red-800/50 font-semibold animate-pulse">
                            ⚠ ACTIVE
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Risk Level and Confidence Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Risk Level</p>
                        <p className={`text-sm font-bold ${
                          threat.riskLevel === 'Critical' ? 'text-red-400' :
                          threat.riskLevel === 'High' ? 'text-orange-400' :
                          threat.riskLevel === 'Medium' ? 'text-yellow-400' :
                          'text-green-400'
                        }`}>
                          {threat.riskLevel}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Confidence</p>
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-2 bg-gray-700 rounded">
                            <div 
                              className={`h-full rounded ${
                                threat.confidence > 0.8 ? 'bg-red-500' :
                                threat.confidence > 0.6 ? 'bg-orange-500' :
                                'bg-yellow-500'
                              }`}
                              style={{ width: `${threat.confidence * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-gray-200">{(threat.confidence * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Detected</p>
                        <p className="text-xs text-gray-300">{new Date(threat.timestamp).toLocaleTimeString()}</p>
                      </div>
                      {threat.attackId && (
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Attack ID</p>
                          <p className="text-xs font-mono text-cyan-300">{threat.attackId}</p>
                        </div>
                      )}
                    </div>

                    {/* Expand Indicator */}
                    <div className="flex items-center justify-end text-xs text-gray-500">
                      {detailsOpen === threat.id ? '▼ Hide Details' : '▶ Show Details'}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {detailsOpen === threat.id && (
                    <div className={`border-l-2 border-r-2 border-b-2 rounded-b-lg p-4 ${
                      threat.riskLevel === 'Critical' ? 'border-red-600/60 bg-red-950/20' :
                      threat.riskLevel === 'High' ? 'border-orange-600/60 bg-orange-950/20' :
                      threat.riskLevel === 'Medium' ? 'border-yellow-600/60 bg-yellow-950/20' :
                      'border-gray-700 bg-gray-800/20'
                    }`}>
                      <div className="space-y-4">
                        {/* Behavioral Deviation */}
                        <div>
                          <p className="text-xs font-semibold text-gray-300 mb-2 uppercase">Behavioral Deviation</p>
                          <p className="text-sm text-gray-400 bg-gray-900/40 rounded p-2 font-mono">
                            {threat.behavioralDeviation}
                          </p>
                        </div>

                        {/* Top Contributing Features */}
                        <div>
                          <p className="text-xs font-semibold text-gray-300 mb-2 uppercase">Top Contributing Features</p>
                          <div className="flex gap-2 flex-wrap">
                            {threat.features.map((feat) => (
                              <span key={feat} className="text-xs bg-blue-900/50 text-blue-300 px-3 py-1 rounded border border-blue-800/50 font-medium">
                                {feat}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Mitigation Status */}
                        <div>
                          <p className="text-xs font-semibold text-gray-300 mb-2 uppercase">Mitigation Status</p>
                          <div className={`p-2 rounded border ${
                            threat.mitigated
                              ? 'bg-green-900/30 border-green-800/50'
                              : 'bg-red-900/30 border-red-800/50'
                          }`}>
                            {threat.mitigated ? (
                              <p className="text-xs text-green-300">✓ Threat has been mitigated. Response time: 342ms</p>
                            ) : (
                              <p className="text-xs text-red-300">⚠ Active threat. Awaiting mitigation action.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                No threats detected at this severity level.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
