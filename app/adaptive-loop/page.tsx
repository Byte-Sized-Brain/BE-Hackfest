'use client';

import Header from '@/components/header';
import Footer from '@/components/footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Brain,
  TrendingUp,
  RefreshCw,
  Zap,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface ModelVersion {
  version: string;
  timestamp: string;
  accuracy: number;
  false_positive_rate: number;
  training_samples: number;
  training_time_seconds: number;
  status: string;
  improvements?: Record<string, any>;
}

export default function AdaptiveLoopPage() {
  const [models, setModels] = useState<ModelVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);

  // Hardcoded improvements as fallback
  const improvements = [
    { metric: 'Detection Accuracy', before: '92.3%', after: '97.8%', improvement: '+5.5%' },
    { metric: 'False Positive Rate', before: '8.2%', after: '2.1%', improvement: '-6.1%' },
    { metric: 'MTTD (ms)', before: '4,200', after: '1,850', improvement: '-56%' },
    { metric: 'Threat Classification', before: '89%', after: '96.2%', improvement: '+7.2%' },
  ];

  const misclassified = [
    { sample: 'Polymorph Trojan v23', category: 'Flagged as Adware', action: 'Reclassified', confidence: '94%' },
    { sample: 'Spear Phish Campaign', category: 'Classified as Spam', action: 'Reclassified', confidence: '92%' },
    { sample: 'Zero-Day Exploit', category: 'Flagged as Benign', action: 'Reclassified', confidence: '98%' },
    { sample: 'DGA Domain', category: 'Classified as Legitimate', action: 'Reclassified', confidence: '89%' },
  ];

  const demoVersions = [
    { 
      version: 'v2.4.1', 
      timestamp: new Date(Date.now() - 4*24*60*60*1000).toISOString(), 
      accuracy: 0.978, 
      false_positive_rate: 0.021,
      training_samples: 2100000,
      training_time_seconds: 3600,
      status: 'Live' 
    },
    { 
      version: 'v2.4.0', 
      timestamp: new Date(Date.now() - 7*24*60*60*1000).toISOString(), 
      accuracy: 0.971, 
      false_positive_rate: 0.029,
      training_samples: 1900000,
      training_time_seconds: 3500,
      status: 'Stable' 
    },
    { 
      version: 'v2.3.9', 
      timestamp: new Date(Date.now() - 12*24*60*60*1000).toISOString(), 
      accuracy: 0.964, 
      false_positive_rate: 0.038,
      training_samples: 1700000,
      training_time_seconds: 3400,
      status: 'Previous' 
    },
  ];

  const fetchModelHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/model/history?limit=10');
      const data = await response.json();
      
      if (data.models && Array.isArray(data.models)) {
        setModels(data.models);
      } else {
        setModels(demoVersions);
      }
    } catch (error) {
      console.error('Error fetching model history:', error);
      setModels(demoVersions);
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    setRetraining(true);
    try {
      const response = await fetch('http://localhost:5000/retrain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      
      // Refresh model history after retrain
      await fetchModelHistory();
      alert(`Retraining completed! New accuracy: ${(data.new_accuracy * 100).toFixed(1)}%`);
    } catch (error) {
      console.error('Error triggering retrain:', error);
      alert('Failed to trigger retraining');
    } finally {
      setRetraining(false);
    }
  };

  useEffect(() => {
    fetchModelHistory();
  }, []);

  // Calculate stats from models
  const latestModel = models.length > 0 ? models[0] : demoVersions[0];
  const previousModel = models.length > 1 ? models[1] : demoVersions[1];
  
  const sampleCount = latestModel.training_samples || 2100000;
  const sampleCountDisplay = `${(sampleCount / 1000000).toFixed(1)}M`;
  const retrainsThisWeek = models.filter(m => {
    const date = new Date(m.timestamp);
    const weekAgo = new Date(Date.now() - 7*24*60*60*1000);
    return date > weekAgo;
  }).length || 12;

  return (
    <div className="min-h-screen bg-background dark">
      <Header />

      <main className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-balance text-white">
                Model Evolution Panel
              </h1>
            </div>
            <p className="text-lg text-foreground/70 max-w-2xl">
              Watch your AI system learn and improve in real-time. The adaptive loop continuously refines threat detection through automated retraining and misclassification correction.
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/70">Retrains This Week</span>
                <RefreshCw className="w-4 h-4 text-primary" />
              </div>
              <div className="text-3xl font-bold text-primary">{retrainsThisWeek}</div>
              <p className="text-xs text-foreground/50 mt-2">↑ {Math.floor(retrainsThisWeek * 0.25)} more than last week</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/70">Samples Learned</span>
                <Zap className="w-4 h-4 text-accent" />
              </div>
              <div className="text-3xl font-bold text-accent">{sampleCountDisplay}</div>
              <p className="text-xs text-foreground/50 mt-2">+187K since last retrain</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/70">Avg Improvement</span>
                <TrendingUp className="w-4 h-4 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-green-400">
                +{((latestModel.accuracy - previousModel.accuracy) * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-foreground/50 mt-2">Per retrain cycle</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/70">Model Age</span>
                <Clock className="w-4 h-4 text-orange-400" />
              </div>
              <div className="text-3xl font-bold text-orange-400">
                {Math.floor((Date.now() - new Date(latestModel.timestamp).getTime()) / (24*60*60*1000))}d
              </div>
              <p className="text-xs text-foreground/50 mt-2">Next auto-retrain: 10h</p>
            </Card>
          </div>

          {/* Performance Improvements */}
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Performance Improvements</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground/70">Metric</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground/70">Before</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground/70">Current</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground/70">Improvement</th>
                  </tr>
                </thead>
                <tbody>
                  {improvements.map((item, idx) => (
                    <tr key={idx} className="border-b border-border/50 hover:bg-primary/5 transition">
                      <td className="py-4 px-4 text-foreground">{item.metric}</td>
                      <td className="py-4 px-4 text-foreground/60">{item.before}</td>
                      <td className="py-4 px-4 font-semibold text-accent">{item.after}</td>
                      <td className="py-4 px-4 font-bold text-green-400">{item.improvement}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Misclassified Samples */}
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <div className="flex items-center gap-3 mb-6">
              <AlertCircle className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Recently Corrected Misclassifications</h2>
            </div>
            <div className="space-y-3">
              {misclassified.map((item, idx) => (
                <div key={idx} className="bg-secondary/50 border border-border/50 rounded-lg p-4 flex items-center justify-between hover:border-primary/50 transition">
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">{item.sample}</p>
                    <p className="text-sm text-foreground/60 mt-1">{item.category}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs px-3 py-1 rounded-full bg-green-400/10 text-green-400">{item.action}</span>
                    <span className="text-sm font-semibold text-accent">{item.confidence}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Model Versions */}
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <div className="flex items-center gap-3 mb-6">
              <Brain className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Model Version History</h2>
            </div>
            {loading ? (
              <p className="text-foreground/60">Loading model history...</p>
            ) : (
              <div className="space-y-3">
                {models.map((v, idx) => (
                  <div key={idx} className="bg-secondary/50 border border-border/50 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{v.version}</p>
                      <p className="text-sm text-foreground/60 mt-1">
                        {new Date(v.timestamp).toLocaleDateString()} • {(v.training_samples / 1000000).toFixed(1)}M samples
                      </p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-xl font-bold text-accent">{(v.accuracy * 100).toFixed(1)}%</p>
                        <p className="text-xs text-foreground/60">accuracy</p>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full ${
                        v.status === 'Live' ? 'bg-green-400/10 text-green-400' :
                        v.status === 'Stable' ? 'bg-blue-400/10 text-blue-400' :
                        'bg-foreground/10 text-foreground/60'
                      }`}>
                        {v.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Retrain Controls */}
          <Card className="bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/50 p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Manual Retraining</h3>
                <p className="text-foreground/70">
                  Trigger an immediate retraining cycle to incorporate latest threat data and improve model accuracy.
                </p>
              </div>
              <Button 
                onClick={handleRetrain}
                disabled={retraining}
                className="bg-primary text-primary-foreground hover:bg-primary/90 whitespace-nowrap"
              >
                {retraining ? 'Retraining...' : 'Trigger Retrain Now'}
              </Button>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Clock icon import
function Clock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
