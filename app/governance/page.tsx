'use client';

import Header from '@/components/header';
import Footer from '@/components/footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Lock,
  Eye,
  FileText,
} from 'lucide-react';

export default function GovernancePage() {
  const explainedThreats = [
    {
      threatId: 'TH-2026-08421',
      type: 'Trojan.Win32.Emotet',
      confidence: '98.7%',
      reason: 'Encoded PE header, C2 beacon patterns, registry modification attempts detected',
      features: [
        { name: 'Entropy Score', importance: '34%', value: '7.8/10' },
        { name: 'API Call Sequence', importance: '28%', value: 'Malicious pattern' },
        { name: 'Network Behavior', importance: '22%', value: 'C2 communication' },
        { name: 'File Signature', importance: '16%', value: 'Known malware hash' },
      ],
    },
    {
      threatId: 'TH-2026-08419',
      type: 'Spear Phishing',
      confidence: '96.2%',
      reason: 'Email headers spoofed, credential harvesting links embedded, domain typosquatting detected',
      features: [
        { name: 'Header Analysis', importance: '31%', value: 'Spoofed SPF' },
        { name: 'URL Pattern', importance: '29%', value: 'Credential harvest' },
        { name: 'Domain Similarity', importance: '24%', value: 'Typosquatting' },
        { name: 'Content Analysis', importance: '16%', value: 'Social engineering' },
      ],
    },
  ];

  const auditLog = [
    { timestamp: 'Feb 21, 12:47', user: 'analyst@threatguard.ai', action: 'Override: False Positive', details: 'Whitelisted domain corp-mirror.io', status: 'Approved' },
    { timestamp: 'Feb 21, 11:23', user: 'analyst@threatguard.ai', action: 'Risk Threshold Adjustment', details: 'Increased from 0.65 to 0.72', status: 'Approved' },
    { timestamp: 'Feb 21, 10:15', user: 'system', action: 'Auto-Retrain Complete', details: 'Model updated with 847 new samples', status: 'Completed' },
    { timestamp: 'Feb 21, 09:42', user: 'engineer@threatguard.ai', action: 'Model Override', details: 'Emergency signature update deployed', status: 'Executed' },
  ];

  return (
    <div className="min-h-screen bg-background dark">
      <Header />

      <main className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-balance text-white">
                Explainable AI & Audit
              </h1>
            </div>
            <p className="text-lg text-foreground/70 max-w-2xl">
              Human-in-the-loop threat intelligence. Every detection includes explainability scores, feature importance, and full audit trails for regulatory compliance.
            </p>
          </div>

          {/* Trust Metrics */}
          <div className="grid md:grid-cols-3 gap-4 mb-12">
            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/70">Avg Explainability Score</span>
                <Eye className="w-4 h-4 text-primary" />
              </div>
              <div className="text-3xl font-bold text-primary">94.3%</div>
              <p className="text-xs text-foreground/50 mt-2">All detections have clear reasoning</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/70">Engineer Overrides</span>
                <Lock className="w-4 h-4 text-accent" />
              </div>
              <div className="text-3xl font-bold text-accent">47</div>
              <p className="text-xs text-foreground/50 mt-2">This month • All logged</p>
            </Card>

            <Card className="bg-card/50 border-border/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/70">Audit Events</span>
                <FileText className="w-4 h-4 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-green-400">12.4K</div>
              <p className="text-xs text-foreground/50 mt-2">Immutable log entries</p>
            </Card>
          </div>

          {/* Explained Detections */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-white">
              <BarChart3 className="w-6 h-6 text-primary" />
              Recent Detections Explained
            </h2>
            <div className="space-y-6">
              {explainedThreats.map((threat, idx) => (
                <Card key={idx} className="bg-card/50 border-border/50 p-8 hover:border-primary/50 transition">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <p className="text-sm font-mono text-foreground/60">{threat.threatId}</p>
                        <span className="px-3 py-1 rounded-full bg-red-400/10 text-red-400 text-xs font-semibold">CRITICAL</span>
                      </div>
                      <h3 className="text-xl font-bold text-foreground">{threat.type}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{threat.confidence}</p>
                      <p className="text-xs text-foreground/60">confidence</p>
                    </div>
                  </div>

                  <div className="bg-secondary/50 border border-border/50 rounded-lg p-4 mb-6">
                    <p className="text-sm text-foreground/80 leading-relaxed">
                      <span className="font-semibold text-primary">Why flagged:</span> {threat.reason}
                    </p>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm font-semibold text-foreground/70 mb-4">Feature Importance (SHAP)</p>
                    <div className="space-y-3">
                      {threat.features.map((feature, fidx) => (
                        <div key={fidx}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-foreground">{feature.name}</span>
                            <span className="text-xs text-foreground/60">{feature.value}</span>
                          </div>
                          <div className="w-full bg-secondary/50 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary to-accent"
                              style={{ width: feature.importance }}
                            />
                          </div>
                          <p className="text-xs text-foreground/50 mt-1">{feature.importance} importance</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                      Approve & Document
                    </Button>
                    <Button variant="outline" className="flex-1 border-primary text-primary hover:bg-primary/10">
                      Engineer Override
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Audit Log */}
          <Card className="bg-card/50 border-border/50 p-8 mb-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <FileText className="w-6 h-6 text-primary" />
              Immutable Audit Trail
            </h2>
            <div className="space-y-2">
              {auditLog.map((log, idx) => (
                <div key={idx} className="flex items-center justify-between py-4 px-4 border-b border-border/50 last:border-b-0 hover:bg-primary/5 transition">
                  <div className="flex-1">
                    <p className="text-sm font-mono text-foreground/60">{log.timestamp}</p>
                    <p className="font-semibold text-foreground mt-1">{log.action}</p>
                    <p className="text-sm text-foreground/60">{log.details}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-foreground/60 mb-2">{log.user}</p>
                    <span className={`text-xs px-3 py-1 rounded-full ${
                      log.status === 'Approved' ? 'bg-green-400/10 text-green-400' :
                      log.status === 'Completed' ? 'bg-blue-400/10 text-blue-400' :
                      'bg-yellow-400/10 text-yellow-400'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Compliance Section */}
          <Card className="bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/50 p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  Compliance Certifications
                </h3>
                <ul className="space-y-2 text-foreground/70">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                    GDPR Compliant
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                    SOC 2 Type II
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                    ISO 27001 Certified
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                    NIST Cyber Framework
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                  <AlertTriangle className="w-6 h-6 text-accent" />
                  Data Retention
                </h3>
                <ul className="space-y-2 text-foreground/70">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                    Audit logs: 7 years
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                    Alert history: 2 years
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                    Model versions: 1 year
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                    Right to erasure supported
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
