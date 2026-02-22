'use client';

import Header from '@/components/header';
import Footer from '@/components/footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Settings,
  AlertTriangle,
  Database,
  Sliders,
  Bell,
  Eye,
} from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const [riskThreshold, setRiskThreshold] = useState(0.65);
  const [confidenceMin, setConfidenceMin] = useState(0.78);

  return (
    <div className="min-h-screen bg-background dark">
      <Header />

      <main className="pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <Settings className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-balance text-white">
                System Configuration
              </h1>
            </div>
            <p className="text-lg text-foreground/70 max-w-2xl">
              Configure threat detection thresholds, data sources, alert behavior, and enterprise settings.
            </p>
          </div>

          {/* Risk Tolerance */}
          <Card className="bg-card/50 border-border/50 p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Sliders className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Risk Tolerance Configuration</h2>
            </div>

            <div className="space-y-8">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-lg font-semibold text-foreground">Risk Score Threshold</p>
                    <p className="text-sm text-foreground/60 mt-1">Minimum score to trigger critical alert</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">{(riskThreshold * 100).toFixed(0)}%</p>
                  </div>
                </div>
                <input
                  type="range"
                  min="0.3"
                  max="0.95"
                  step="0.01"
                  value={riskThreshold}
                  onChange={(e) => setRiskThreshold(parseFloat(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-foreground/50 mt-3">
                  <span>Permissive (30%)</span>
                  <span>Balanced (65%)</span>
                  <span>Strict (95%)</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-lg font-semibold text-foreground">Minimum Confidence Score</p>
                    <p className="text-sm text-foreground/60 mt-1">AI confidence threshold for detections</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-accent">{(confidenceMin * 100).toFixed(0)}%</p>
                  </div>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="0.99"
                  step="0.01"
                  value={confidenceMin}
                  onChange={(e) => setConfidenceMin(parseFloat(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                />
                <div className="flex justify-between text-xs text-foreground/50 mt-3">
                  <span>Sensitive (50%)</span>
                  <span>Recommended (78%)</span>
                  <span>Conservative (99%)</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-border/50">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Save Configuration
              </Button>
            </div>
          </Card>

          {/* Alert Configuration */}
          <Card className="bg-card/50 border-border/50 p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Alert Configuration</h2>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Critical Threat Alerts', description: 'Immediate notification for high-severity threats', enabled: true },
                { label: 'Model Retraining Alerts', description: 'Notification when model retraining completes', enabled: true },
                { label: 'Daily Digest Report', description: 'Summary email of daily threat activity', enabled: true },
                { label: 'False Positive Notifications', description: 'Alert when FP rate exceeds threshold', enabled: false },
                { label: 'System Health Alerts', description: 'Uptime and performance warnings', enabled: true },
              ].map((alert, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-secondary/50 border border-border/50 rounded-lg hover:border-primary/50 transition">
                  <div>
                    <p className="font-semibold text-foreground">{alert.label}</p>
                    <p className="text-sm text-foreground/60 mt-1">{alert.description}</p>
                  </div>
                  <div className="relative inline-block w-14 h-8 bg-secondary rounded-full transition-colors" style={{
                    backgroundColor: alert.enabled ? '#00d9ff' : '#1a2a4e'
                  }}>
                    <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${
                      alert.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Data Sources */}
          <Card className="bg-card/50 border-border/50 p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Database className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Data Source Configuration</h2>
            </div>

            <div className="space-y-4">
              {[
                { name: 'Network Logs (NetFlow)', status: 'Connected', lastSync: '2 min ago', errors: 0 },
                { name: 'Endpoint Detection & Response', status: 'Connected', lastSync: '30 sec ago', errors: 0 },
                { name: 'Email Gateway Logs', status: 'Connected', lastSync: '5 min ago', errors: 0 },
                { name: 'Web Application Firewall', status: 'Connected', lastSync: '1 min ago', errors: 0 },
                { name: 'Threat Intelligence Feed', status: 'Connected', lastSync: '10 sec ago', errors: 2 },
              ].map((source, idx) => (
                <div key={idx} className="p-4 bg-secondary/50 border border-border/50 rounded-lg hover:border-primary/50 transition">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-semibold text-foreground">{source.name}</p>
                    <span className={`text-xs px-3 py-1 rounded-full ${
                      source.status === 'Connected' 
                        ? 'bg-green-400/10 text-green-400' 
                        : 'bg-red-400/10 text-red-400'
                    }`}>
                      {source.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-foreground/60">
                    <span>Last sync: {source.lastSync}</span>
                    <span>{source.errors > 0 ? `${source.errors} error(s)` : 'No errors'}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-border/50">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
                Add New Data Source
              </Button>
            </div>
          </Card>

          {/* Model Settings */}
          <Card className="bg-card/50 border-border/50 p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Eye className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Model & Training Settings</h2>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-lg font-semibold text-foreground mb-3">Auto-Retraining Schedule</p>
                <div className="grid md:grid-cols-2 gap-4">
                  {['Daily', 'Every 3 Days', 'Weekly', 'Monthly'].map((schedule, idx) => (
                    <button key={idx} className={`p-4 border rounded-lg transition ${
                      schedule === 'Daily' 
                        ? 'border-primary bg-primary/10 text-primary' 
                        : 'border-border/50 text-foreground/70 hover:border-primary/50'
                    }`}>
                      {schedule}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-border/50">
                <p className="text-lg font-semibold text-foreground mb-3">Training Data Parameters</p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                    <span className="text-foreground/70">Max training samples per cycle</span>
                    <span className="font-semibold text-primary">5M</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                    <span className="text-foreground/70">Feature engineering enabled</span>
                    <span className="text-xs px-3 py-1 rounded-full bg-green-400/10 text-green-400">On</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                    <span className="text-foreground/70">Ensemble model enabled</span>
                    <span className="text-xs px-3 py-1 rounded-full bg-green-400/10 text-green-400">On</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="bg-gradient-to-r from-red-400/20 to-red-600/20 border border-red-400/50 p-8">
            <div className="flex items-center gap-3 mb-6">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h2 className="text-2xl font-bold text-red-400">Danger Zone</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-secondary/50 border border-red-400/30 rounded-lg">
                <div>
                  <p className="font-semibold text-foreground">Reset to Default Configuration</p>
                  <p className="text-sm text-foreground/60 mt-1">Restore all settings to factory defaults</p>
                </div>
                <Button variant="outline" className="border-red-400 text-red-400 hover:bg-red-400/10">
                  Reset
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/50 border border-red-400/30 rounded-lg">
                <div>
                  <p className="font-semibold text-foreground">Clear Model History</p>
                  <p className="text-sm text-foreground/60 mt-1">Delete all model versions (keep current)</p>
                </div>
                <Button variant="outline" className="border-red-400 text-red-400 hover:bg-red-400/10">
                  Clear History
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/50 border border-red-400/30 rounded-lg">
                <div>
                  <p className="font-semibold text-foreground">Full System Reset</p>
                  <p className="text-sm text-foreground/60 mt-1">WARNING: Irreversible. Delete all data and configurations</p>
                </div>
                <Button variant="outline" className="border-red-400 text-red-400 hover:bg-red-400/10">
                  Full Reset
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
