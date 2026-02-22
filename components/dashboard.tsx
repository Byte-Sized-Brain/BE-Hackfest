'use client';

import { Card } from '@/components/ui/card';
import { AlertTriangle, CheckCircle, TrendingUp, Activity } from 'lucide-react';

export default function Dashboard() {
  return (
    <section id="dashboard" className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Live Governance Dashboard
            </span>
          </h2>
          <p className="text-lg text-foreground/60 max-w-2xl mx-auto">
            Real-time visibility and control over your threat detection system
          </p>
        </div>

        {/* Dashboard Preview */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Dashboard Card */}
          <div className="lg:col-span-2">
            <Card className="bg-gradient-to-br from-card/80 to-card/40 border border-primary/20 overflow-hidden">
              {/* Dashboard Header */}
              <div className="bg-gradient-to-r from-primary/10 to-accent/10 px-6 py-4 border-b border-primary/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-foreground">Threat Intelligence</h3>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                    <span className="text-sm text-primary">Live</span>
                  </div>
                </div>
              </div>

              {/* Dashboard Content */}
              <div className="p-8">
                {/* Threat Cards */}
                <div className="space-y-4 mb-8">
                  {/* Active Threat */}
                  <div className="p-4 bg-card/50 border border-red-500/30 rounded-lg hover:border-red-500/50 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                          <AlertTriangle className="w-5 h-5 text-red-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">Anomalous Port Scan Detected</p>
                          <p className="text-xs text-foreground/50">Unusual network behavior</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-red-400">94%</p>
                        <p className="text-xs text-foreground/50">Confidence</p>
                      </div>
                    </div>
                    <div className="ml-13 flex items-center gap-3">
                      <div className="text-xs text-foreground/60">
                        Flagged due to: <span className="text-primary">abnormal port usage</span> + 
                        <span className="text-accent ml-1">packet frequency deviation</span>
                      </div>
                    </div>
                  </div>

                  {/* Mitigated Threat */}
                  <div className="p-4 bg-card/50 border border-accent/30 rounded-lg hover:border-accent/50 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">Phishing Email Blocked</p>
                          <p className="text-xs text-foreground/50">Signature mismatch detected</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-accent">98%</p>
                        <p className="text-xs text-foreground/50">Confidence</p>
                      </div>
                    </div>
                  </div>

                  {/* Model Update */}
                  <div className="p-4 bg-card/50 border border-primary/30 rounded-lg hover:border-primary/50 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">Model Retraining Complete</p>
                          <p className="text-xs text-foreground/50">2 new samples integrated</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">+2.3%</p>
                        <p className="text-xs text-foreground/50">Accuracy Gain</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chart Placeholder */}
                <div className="border border-border/50 rounded-lg p-6 bg-card/30">
                  <div className="flex items-center justify-center gap-4">
                    <Activity className="w-8 h-8 text-primary opacity-50" />
                    <div className="text-center">
                      <p className="text-foreground/60 text-sm">Real-time threat metrics and analytics</p>
                      <p className="text-xs text-foreground/40 mt-1">Updated continuously</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Sidebar Stats */}
          <div className="space-y-6">
            {/* Stat Card 1 */}
            <Card className="bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-sm text-foreground/70 mb-1">Threats This Hour</p>
              <p className="text-3xl font-bold text-primary">47</p>
              <p className="text-xs text-foreground/50 mt-2">↑ 12% from last hour</p>
            </Card>

            {/* Stat Card 2 */}
            <Card className="bg-gradient-to-br from-accent/10 to-transparent border border-accent/20 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-accent" />
                </div>
              </div>
              <p className="text-sm text-foreground/70 mb-1">Blocked Successfully</p>
              <p className="text-3xl font-bold text-accent">99.8%</p>
              <p className="text-xs text-foreground/50 mt-2">Detection accuracy</p>
            </Card>

            {/* Stat Card 3 */}
            <Card className="bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
              </div>
              <p className="text-sm text-foreground/70 mb-1">Model Version</p>
              <p className="text-3xl font-bold text-blue-400">4.2.1</p>
              <p className="text-xs text-foreground/50 mt-2">Updated 2 hours ago</p>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
