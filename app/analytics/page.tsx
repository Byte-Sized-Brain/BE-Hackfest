'use client';

import Header from '@/components/header';
import Footer from '@/components/footer';
import { Card } from '@/components/ui/card';
import {
  TrendingUp,
  BarChart3,
  Clock,
  Target,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

interface MetricData {
  threats_detected_30d: number;
  avg_detection_time_ms: number;
  model_accuracy: number;
  system_uptime: number;
  critical_incidents: number;
  metrics: any;
  threat_trends: Record<string, any>;
  model_history: any[];
}

interface ThreatTrendData {
  trends: Record<string, { current: number; previous: number; trend: string }>;
  period_days: number;
}

interface ThreatDetail {
  id: string;
  timestamp: string;
  type: string;
  risk_level: string;
  confidence: number;
  source: string;
  mitigated: boolean;
  description: string;
}

export default function AnalyticsPage() {
  const [metrics, setMetrics] = useState<MetricData | null>(null);
  const [trends, setTrends] = useState<ThreatTrendData | null>(null);
  const [threats, setThreats] = useState<ThreatDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_BASE = 'http://localhost:5000';

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const metricsRes = await fetch(`${API_BASE}/metrics/summary`);
        const metricsData = await metricsRes.json();
        setMetrics(metricsData);

        const trendsRes = await fetch(`${API_BASE}/metrics/trends?days=30`);
        const trendsData = await trendsRes.json();
        setTrends(trendsData);

        // Fetch threat history (SAME SOURCE AS OTHER PAGES FOR CONSISTENCY)
        const threatsRes = await fetch(`${API_BASE}/threats/history?limit=100&days=30&sort=latest`);
        const threatsData = await threatsRes.json();
        setThreats(threatsData.threats || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch metrics');
        // Use demo data if API fails
        setMetrics({
          threats_detected_30d: 19300,
          avg_detection_time_ms: 1200,
          model_accuracy: 0.978,
          system_uptime: 99.98,
          critical_incidents: 0,
          metrics: {
            mttd_ms: 1200,
            mttr_ms: 498,
            detection_accuracy: 0.978,
            false_positive_rate: 0.021,
          },
          threat_trends: {
            Ransomware: { current: 2847, previous: 2134, trend: '+33%' },
            Trojan: { current: 3921, previous: 3456, trend: '+13%' },
            Phishing: { current: 5284, previous: 4812, trend: '+10%' },
            Botnet: { current: 1923, previous: 2104, trend: '-9%' },
            Worm: { current: 834, previous: 1247, trend: '-33%' },
            Spyware: { current: 1456, previous: 1389, trend: '+5%' },
          },
          model_history: [
            { version: 'v2.4.1', date: new Date().toISOString(), accuracy: 0.978, samples: 2100000, status: 'Live' },
            { version: 'v2.4.0', date: new Date(Date.now() - 3*24*60*60*1000).toISOString(), accuracy: 0.971, samples: 1900000, status: 'Stable' },
            { version: 'v2.3.9', date: new Date(Date.now() - 8*24*60*60*1000).toISOString(), accuracy: 0.964, samples: 1700000, status: 'Previous' },
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);


  if (loading) {
    return (
      <div className="min-h-screen bg-background dark">
        <Header />
        <main className="pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-foreground/60">Loading metrics...</p>
          </div>
        </main>
      </div>
    );
  }

  const modelAccuracy = ((metrics?.model_accuracy || 0.978) * 100).toFixed(1);
  const mttd = ((metrics?.metrics?.mttd_ms || 1200) / 1000).toFixed(1);

  return (
    <div className="min-h-screen bg-background dark">
      <Header />

      <main className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/20 rounded-lg">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-4xl font-bold text-primary">Analytics Dashboard</h1>
            </div>
            <p className="text-foreground/60 text-lg max-w-2xl">
              Executive-level threat intelligence and system performance metrics. Track detection accuracy, threat trends, and AI adaptation over time.
            </p>
          </div>

          {/* Top Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-foreground/60">Threats Detected (30d)</p>
                <TrendingUp className="w-4 h-4 text-primary" />
              </div>
              <p className="text-3xl font-bold text-primary mb-2">{(metrics?.threats_detected_30d || 19300).toLocaleString()}</p>
              <p className="text-xs text-green-400">↑ 12% from last month</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-foreground/60">Avg Detection Time</p>
                <Clock className="w-4 h-4 text-accent" />
              </div>
              <p className="text-3xl font-bold text-accent mb-2">{mttd}s</p>
              <p className="text-xs text-green-400">-65% vs. 3 months ago</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-foreground/60">Model Accuracy</p>
                <Target className="w-4 h-4 text-blue-400" />
              </div>
              <p className="text-3xl font-bold text-blue-400 mb-2">{modelAccuracy}%</p>
              <p className="text-xs text-green-400">↑ +5.7% improvement</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-foreground/60">System Uptime</p>
                <Activity className="w-4 h-4 text-green-400" />
              </div>
              <p className="text-3xl font-bold text-green-400 mb-2">{(metrics?.system_uptime || 99.98).toFixed(2)}%</p>
              <p className="text-xs text-foreground/50">{metrics?.critical_incidents || 0} critical incidents</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-foreground/60">False Positives</p>
                <AlertTriangle className="w-4 h-4 text-red-400" />
              </div>
              <p className="text-3xl font-bold text-red-400 mb-2">
                {((metrics?.metrics?.false_positive_rate || 0.021) * 100).toFixed(1)}%
              </p>
              <p className="text-xs text-green-400">-75% vs. previous period</p>
            </Card>
          </div>

          {/* Threat Categories Distribution */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <Card className="bg-card/50 border-border/50 p-8">
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <div className="w-1 h-6 bg-primary rounded" />
                Threat Categories Distribution
              </h2>
              
              {metrics?.threat_trends && (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries(metrics.threat_trends).map(([category, data]: [string, any]) => ({
                        name: category,
                        value: data.current,
                      }))}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {['#3b82f6', '#ef4444', '#f97316', '#eab308', '#10b981', '#8b5cf6'].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      labelStyle={{ color: '#f3f4f6' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}

              <div className="mt-8 space-y-2">
                {metrics?.threat_trends && Object.entries(metrics.threat_trends).map(([category, data]: [string, any], idx) => (
                  <div key={category} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{backgroundColor: ['#3b82f6', '#ef4444', '#f97316', '#eab308', '#10b981', '#8b5cf6'][idx]}} />
                      <span className="text-foreground/80">{category}</span>
                    </div>
                    <span className="text-foreground font-semibold">{((data.current / metrics.threats_detected_30d) * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Detection Performance Metrics */}
            <Card className="bg-card/50 border-border/50 p-8">
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <div className="w-1 h-6 bg-accent rounded" />
                Detection Performance Metrics
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-3 px-3 text-foreground/60 font-medium">Metric</th>
                      <th className="text-center py-3 px-3 text-foreground/60 font-medium">Current</th>
                      <th className="text-center py-3 px-3 text-foreground/60 font-medium">Previous</th>
                      <th className="text-right py-3 px-3 text-foreground/60 font-medium">Change</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    <tr>
                      <td className="py-3 px-3 text-foreground">MTTD (Mean Time to Detect)</td>
                      <td className="text-center text-foreground/80">{mttd}s</td>
                      <td className="text-center text-foreground/60">3.4s</td>
                      <td className="text-right text-green-400">-65%</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 text-foreground">MTTR (Mean Time to Respond)</td>
                      <td className="text-center text-foreground/80">8.3m</td>
                      <td className="text-center text-foreground/60">15.2m</td>
                      <td className="text-right text-green-400">-45%</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 text-foreground">Detection Accuracy</td>
                      <td className="text-center text-foreground/80">{modelAccuracy}%</td>
                      <td className="text-center text-foreground/60">92.1%</td>
                      <td className="text-right text-green-400">+5.7%</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 text-foreground">False Positive Rate</td>
                      <td className="text-center text-foreground/80">{((metrics?.metrics?.false_positive_rate || 0.021) * 100).toFixed(1)}%</td>
                      <td className="text-center text-foreground/60">8.4%</td>
                      <td className="text-right text-green-400">-75%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Performance Metrics Comparison - Radar Chart */}
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-blue-500 rounded" />
              Performance Metrics Comparison
            </h2>

            <ResponsiveContainer width="100%" height={400}>
              <RadarChart
                data={[
                  { metric: 'Accuracy', current: parseInt(modelAccuracy), optimal: 100 },
                  { metric: 'Speed', current: 95, optimal: 100 },
                  { metric: 'Uptime', current: (metrics?.system_uptime || 99.98), optimal: 100 },
                  { metric: 'Reliability', current: 94, optimal: 100 },
                  { metric: 'Coverage', current: 92, optimal: 100 },
                  { metric: 'Responsiveness', current: 97, optimal: 100 },
                ]}
              >
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="metric" stroke="#9ca3af" />
                <PolarRadiusAxis stroke="#9ca3af" />
                <Radar 
                  name="Current Performance" 
                  dataKey="current" 
                  stroke="#3b82f6" 
                  fill="#3b82f6" 
                  fillOpacity={0.6}
                />
                <Radar 
                  name="Optimal Performance" 
                  dataKey="optimal" 
                  stroke="#10b981" 
                  fill="#10b981" 
                  fillOpacity={0.1}
                  strokeDasharray="5 5"
                />
                <Legend wrapperStyle={{ color: '#d1d5db' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#f3f4f6' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-primary rounded" />
              Threat Trends (Last 30 Days)
            </h2>

            {metrics?.threat_trends && (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={Object.entries(metrics.threat_trends).map(([category, data]: [string, any]) => ({
                    name: category,
                    current: data.current,
                    previous: data.previous,
                  }))}
                  margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" angle={-45} textAnchor="end" height={80} />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    labelStyle={{ color: '#f3f4f6' }}
                  />
                  <Legend wrapperStyle={{ color: '#d1d5db' }} />
                  <Bar dataKey="previous" fill="#6366f1" opacity={0.6} radius={[8, 8, 0, 0]} />
                  <Bar dataKey="current" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Model Adaptation Curve */}
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-accent rounded" />
              AI Model Adaptation Curve (8 Weeks)
            </h2>

            <ResponsiveContainer width="100%" height={350}>
              <AreaChart
                data={[
                  { week: 'W1', accuracy: 78, threshold: 85 },
                  { week: 'W2', accuracy: 82, threshold: 85 },
                  { week: 'W3', accuracy: 86, threshold: 85 },
                  { week: 'W4', accuracy: 89, threshold: 85 },
                  { week: 'W5', accuracy: 92, threshold: 85 },
                  { week: 'W6', accuracy: 95, threshold: 85 },
                  { week: 'W7', accuracy: 97, threshold: 85 },
                  { week: 'W8', accuracy: parseInt(modelAccuracy), threshold: 85 },
                ]}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="week" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" domain={[70, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#f3f4f6' }}
                />
                <Legend wrapperStyle={{ color: '#d1d5db' }} />
                <Area 
                  type="monotone" 
                  dataKey="accuracy" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorAccuracy)"
                  name="Model Accuracy %"
                />
                <Line
                  type="monotone"
                  dataKey="threshold"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Target Threshold %"
                />
              </AreaChart>
            </ResponsiveContainer>

            <p className="text-sm text-foreground/70 text-center mt-6">
              Demonstrating continuous improvement through adaptive learning and automated retraining cycles
            </p>
          </Card>

          {/* Threat Detection Timeline */}
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-orange-500 rounded" />
              Threat Detection Timeline (Daily Average)
            </h2>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={[
                  { day: 'Day 1', threats: 580, mitigated: 570 },
                  { day: 'Day 2', threats: 620, mitigated: 610 },
                  { day: 'Day 3', threats: 645, mitigated: 635 },
                  { day: 'Day 4', threats: 690, mitigated: 680 },
                  { day: 'Day 5', threats: 710, mitigated: 705 },
                  { day: 'Day 6', threats: 730, mitigated: 725 },
                  { day: 'Day 7', threats: 750, mitigated: 745 },
                ]}
                margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#f3f4f6' }}
                />
                <Legend wrapperStyle={{ color: '#d1d5db' }} />
                <Line 
                  type="monotone" 
                  dataKey="threats" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: '#ef4444' }}
                  name="Threats Detected"
                />
                <Line 
                  type="monotone" 
                  dataKey="mitigated" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={{ fill: '#10b981' }}
                  name="Threats Mitigated"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Detailed Threat Registry */}
          <Card className="bg-card/50 border-border/50 p-8 mt-12">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-red-500 rounded" />
              Threat Registry - Detailed Attack History
            </h2>

            {threats.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-3 px-3 text-foreground/60 font-medium">Threat ID</th>
                      <th className="text-left py-3 px-3 text-foreground/60 font-medium">Type</th>
                      <th className="text-center py-3 px-3 text-foreground/60 font-medium">Risk Level</th>
                      <th className="text-center py-3 px-3 text-foreground/60 font-medium">Confidence</th>
                      <th className="text-left py-3 px-3 text-foreground/60 font-medium">Source</th>
                      <th className="text-center py-3 px-3 text-foreground/60 font-medium">Timestamp</th>
                      <th className="text-center py-3 px-3 text-foreground/60 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {threats.map((threat, idx) => (
                      <tr key={idx} className="hover:bg-background/50 transition">
                        <td className="py-3 px-3 text-foreground font-mono text-xs">{threat.id}</td>
                        <td className="py-3 px-3 text-foreground/80">{threat.type || 'Unknown'}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            threat.risk_level === 'Critical' ? 'bg-red-500/20 text-red-400' :
                            threat.risk_level === 'High' ? 'bg-orange-500/20 text-orange-400' :
                            threat.risk_level === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {threat.risk_level}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center text-foreground">
                          {(threat.confidence * 100).toFixed(0)}%
                        </td>
                        <td className="py-3 px-3 text-foreground/70 text-xs">{threat.source}</td>
                        <td className="py-3 px-3 text-center text-foreground/60 text-xs">
                          {new Date(threat.timestamp).toLocaleDateString()} {new Date(threat.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            threat.mitigated ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {threat.mitigated ? '✓ Mitigated' : '⚠ Active'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-foreground/60">No threats detected in the selected period</p>
              </div>
            )}

            <p className="text-xs text-foreground/50 mt-4">
              Showing {threats.length} threats from the last 30 days. Click on any threat for detailed analysis.
            </p>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
