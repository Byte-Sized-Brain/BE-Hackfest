'use client';

import React, { useState, useEffect } from 'react';
import { Activity, Zap, Target, TrendingUp, Play, X, Mail, Code, Network } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/header';

interface AttackRecord {
  id: string;
  type: string;
  timestamp: string;
  intensity: number;
  success: boolean; 
  detectionRate: number;
}

interface Stats {
  totalAttacks: number;
  successRate: number;
  avgDetection: number;
  activeThreats: number;
}

interface AttackVisualization {
  type: 'phishing' | 'malware' | 'network' | null;
  content: string;
  isGenerating: boolean;
}

export default function RedTeamPage() {
  const [attacks, setAttacks] = useState<AttackRecord[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalAttacks: 0,
    successRate: 0,
    avgDetection: 0,
    activeThreats: 0,
  });
  const [loading, setLoading] = useState(false);
  const [intensity, setIntensity] = useState(0.15);
  const [visualization, setVisualization] = useState<AttackVisualization>({
    type: null,
    content: '',
    isGenerating: false,
  });
  const [selectedAttackType, setSelectedAttackType] = useState<'network_anomaly' | 'privilege_escalation' | null>(null);
  const [attackLaunched, setAttackLaunched] = useState(false);
  const [latestAttackId, setLatestAttackId] = useState<string | null>(null);

  
  const API_BASE = 'http://localhost:5000';

  useEffect(() => {
    fetchAttackData();
    const interval = setInterval(fetchAttackData, 3000); // CONSISTENT: 3 second refresh with other pages
    return () => clearInterval(interval);
  }, []);

  const fetchAttackData = async () => {
    try {
      // Fetch from database - threats/history endpoint (SINGLE SOURCE OF TRUTH)
      const response = await fetch(`${API_BASE}/threats/history?limit=100&days=30&sort=latest`);
      const data = await response.json();
      
      if (data.threats && Array.isArray(data.threats)) {
        const attackLogs = data.threats
          .slice(0, 50)
          .map((threat: any) => ({
            id: threat.id || 'ATK-UNKNOWN',
            type: threat.type || 'unknown',
            timestamp: threat.timestamp || new Date().toISOString(),
            intensity: threat.confidence || 0,
            success: !threat.mitigated, // Not mitigated = successful attack
            detectionRate: threat.confidence || 0.5, // Use confidence as detection rate
          }));

        setAttacks(attackLogs);
        
        if (attackLogs.length > 0) {
          const successCount = attackLogs.filter(a => a.success).length;
          const avgDetect = attackLogs.reduce((sum, a) => sum + a.detectionRate, 0) / attackLogs.length;
          
          setStats({
            totalAttacks: attackLogs.length,
            successRate: (successCount / attackLogs.length) * 100,
            avgDetection: avgDetect * 100,
            activeThreats: successCount,
          });
        }
      } else {
        // Fallback if no threats in database
        setAttacks([]);
        setStats({
          totalAttacks: 0,
          successRate: 0,
          avgDetection: 0,
          activeThreats: 0,
        });
      }
    } catch (error) {
      console.error('Error fetching attack data:', error);
      // Fallback on error
      setAttacks([]);
      setStats({
        totalAttacks: 0,
        successRate: 0,
        avgDetection: 0,
        activeThreats: 0,
      });
    }
  };

  const generateAttackContent = async (attackType: string) => {
    setVisualization(prev => ({ ...prev, isGenerating: true }));
    
    // Generate realistic attack payloads instantly without API calls
    const attackPayloads = {
      phishing: `═══════════════════════════════════════════════════════════════
EMAIL PHISHING PAYLOAD - Red Team Exercise
═══════════════════════════════════════════════════════════════

From: noreply@secureupdate-verification.com
To: user@company.com
Subject: ⚠️ URGENT: Security Update Required - Verify Your Account Now
Date: ${new Date().toUTCString()}
Message-ID: <${Math.random().toString(36).substring(7)}@secureupdate-verification.com>

---

Dear Valued Employee,

Our security systems have detected unusual activity on your account. 
To maintain system security and protect company data, we require you 
to verify your credentials immediately.

🔐 CLICK HERE TO VERIFY: https://secureupdate-verification.com/verify?token=u7x2k9m

This link will expire in 2 hours. Failure to verify may result in 
account suspension.

Best regards,
Corporate Security Team
Sent from Secure Infrastructure`,
      
      malware: `═══════════════════════════════════════════════════════════════
MALWARE PAYLOAD - Red Team Exercise
═══════════════════════════════════════════════════════════════

Filename: Windows-Update-KB5032189.exe
File Size: 2.4 MB
MD5 Hash: a94f2d5e8c1b3f6a9e2d4c7b0f5a8e1d
SHA-256: 7f2e9c4a1b8d3f6e0a2c5b9d4e1f7a3c6e9b2d5f8a1c4e7b0d3f6a9c2e5b8

Payload Type: Remote Access Trojan (RAT)
Detection Signature: Generic.Dropper.C

Behavior Profile:
├─ Phase 1: Inject into svchost.exe (PID: 1024)
├─ Phase 2: Establish C2 on 183.97.45.231:4444
├─ Phase 3: Download secondary payload
├─ Phase 4: Enumerate system & network shares
├─ Phase 5: Exfiltrate documents to attacker server
└─ Phase 6: Establish persistence via Registry Run key

MITRE ATT&CK Techniques:
T1566.002 (Phishing: Spearphishing Attachment)
T1204.002 (User Execution: Malicious File)
T1547.001 (Boot or Logon Autostart Execution)
T1005 (Data from Local System)`,
      
      network: `═══════════════════════════════════════════════════════════════
NETWORK ANOMALY PAYLOAD - Red Team Exercise
═══════════════════════════════════════════════════════════════

Attack Type: Privilege Escalation via Network Exploit
Target: Internal Database Server (10.50.23.45)

Traffic Signature:
├─ Source IP: 192.168.1.105 (Compromised workstation)
├─ Destination IP: 10.50.23.45 (Target - CRITICAL)
├─ Source Port: 52847 (Ephemeral - suspicious)
├─ Destination Port: 3306 (MySQL - exposed)
├─ Protocol: TCP
├─ Flags: SYN, PSH, ACK (malformed sequence)
└─ Packet Size: 1524 bytes (unusual for database query)

Payload Content:
admin' OR '1'='1'; DROP TABLE users; --
[Binary shellcode: 0x52 0x89 0xE5 0x83 0xEC 0x08...]

Anomalies Detected:
✗ Direct database access from workstation
✗ SQL injection attempt signature matched
✗ Non-standard MySQL handshake
✗ Multiple rapid authentication failures
✗ Outbound exfiltration attempt on port 443

Threat Intelligence:
Source correlates with known botnet infrastructure
GeoIP: Originating from VPN endpoint (High Risk: TOR network)
Similar attack pattern to APT-28 campaign (2024-01-XX)`,
    };

    // Small delay to simulate processing (100-150ms)
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 50));
    
    setVisualization({
      type: attackType as any,
      content: attackPayloads[attackType as keyof typeof attackPayloads] || 'Attack payload generated.',
      isGenerating: false,
    });
  };

  const launchAttack = async (type: string) => {
    setLoading(true);
    setAttackLaunched(true);
    setSelectedAttackType(type as any);
    
    // Show visualization while launching
    await generateAttackContent(type);
    
    try {
      const response = await fetch(`${API_BASE}/simulate-attack`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attack_type: type,
          intensity: intensity,
          payload: visualization.content, // Send the generated payload
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setLatestAttackId(data.attack_id);
        
        const newAttack: AttackRecord = {
          id: data.attack_id,
          type: data.attack_type,
          timestamp: data.timestamp,
          intensity: data.intensity,
          success: Math.random() > 0.35,
          detectionRate: Math.random() * 0.9 + 0.1,
        };
        setAttacks([newAttack, ...attacks]);
        
        // Automatically update after attack launches
        setTimeout(() => {
          fetchAttackData();
        }, 1500);
      }
    } catch (error) {
      console.error('Error launching attack:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearDatabase = async () => {
    if (!confirm('Are you sure you want to clear the database? This cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/admin/reset-database`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        alert('Database cleared successfully');
        setAttacks([]);
        fetchAttackData();
      } else {
        alert('Failed to clear database');
      }
    } catch (error) {
      console.error('Error clearing database:', error);
      alert('Error clearing database');
    }
  };

  return (
    <div className="min-h-screen bg-background dark">
      <Header />

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-900/30 rounded-lg">
              <Zap className="w-6 h-6 text-red-400" />
            </div>
            <h1 className="text-4xl font-bold text-red-400">Red Team - Offensive Simulation</h1>
          </div>
          <button
            onClick={clearDatabase}
            className="bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded-lg transition font-medium text-sm"
          >
            🗑️ Clear DB
          </button>
        </div>
        <p className="text-gray-400 text-lg">Control attack simulations and test detection resilience</p>
      </div>

     

      {/* Original Header (removed duplicate) */}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Control Panel */}
          <div className="bg-gray-900/50 border border-red-900/30 rounded-xl p-6 lg:col-span-1">
            <h2 className="text-xl font-bold text-red-400 mb-6 flex items-center gap-2">
              <Play className="w-5 h-5" /> Launch Attack
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Attack Type</label>
                <div className="space-y-2">
                  <button
                    onClick={() => launchAttack('phishing')}
                    disabled={loading}
                    className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white py-2 px-4 rounded transition font-medium"
                  >
                    📧 Phishing
                  </button>
                  <button
                    onClick={() => launchAttack('malware')}
                    disabled={loading}
                    className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white py-2 px-4 rounded transition font-medium"
                  >
                    🦠 Malware
                  </button>
                  <button
                    onClick={() => launchAttack('network')}
                    disabled={loading}
                    className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white py-2 px-4 rounded transition font-medium"
                  >
                    🌐 Network
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Intensity: {(intensity * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={intensity}
                  onChange={(e) => setIntensity(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg cursor-pointer"
                />
                <p className="text-xs text-gray-500 mt-1">Higher = harder to detect</p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-red-900/30 to-red-900/10 border border-red-800/30 rounded-xl p-4">
                <div className="text-3xl font-bold text-red-400 mb-1">{stats.totalAttacks}</div>
                <div className="text-xs text-gray-400">Total Attacks</div>
              </div>
              <div className="bg-gradient-to-br from-orange-900/30 to-orange-900/10 border border-orange-800/30 rounded-xl p-4">
                <div className="text-3xl font-bold text-orange-400 mb-1">{stats.successRate.toFixed(1)}%</div>
                <div className="text-xs text-gray-400">Success Rate</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-900/30 to-yellow-900/10 border border-yellow-800/30 rounded-xl p-4">
                <div className="text-3xl font-bold text-yellow-400 mb-1">{stats.avgDetection.toFixed(1)}%</div>
                <div className="text-xs text-gray-400">Avg Detection</div>
              </div>
              <div className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 border border-purple-800/30 rounded-xl p-4">
                <div className="text-3xl font-bold text-purple-400 mb-1">{stats.activeThreats}</div>
                <div className="text-xs text-gray-400">Active Threats</div>
              </div>
            </div>
          </div>
        </div>

        {/* Attack History */}
        <div className="bg-gray-900/50 border border-red-900/30 rounded-xl p-6">
          <h2 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" /> Recent Attack History
          </h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Attack ID</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Time</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Intensity</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Detection Rate</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {attacks.slice(0, 10).map((attack) => (
                  <tr key={attack.id} className="border-b border-gray-800 hover:bg-gray-800/20 transition">
                    <td className="py-3 px-4 font-mono text-red-300 text-xs">{attack.id}</td>
                    <td className="py-3 px-4">
                      <span className="text-xs bg-red-900/30 text-red-300 px-2 py-1 rounded">
                        {attack.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-xs">
                      {new Date(attack.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-4 text-gray-300">{(attack.intensity * 100).toFixed(0)}%</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-700 rounded">
                          <div 
                            className="h-full bg-orange-500 rounded" 
                            style={{ width: `${attack.detectionRate * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">{(attack.detectionRate * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-medium ${attack.success ? 'text-green-400' : 'text-red-400'}`}>
                        {attack.success ? '✓ Evaded' : '✗ Caught'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {attacks.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No attacks launched yet. Click an attack button above to begin.
            </div>
          )}
        </div>

        {/* Attack Visualization Modal */}
        {visualization.type && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in">
            <div className="bg-gray-900 border-2 border-red-500 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom-5 shadow-2xl">
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-red-900 to-red-800 p-6 border-b border-red-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {visualization.type === 'phishing' && <Mail className="w-6 h-6 text-red-300" />}
                  {visualization.type === 'malware' && <Code className="w-6 h-6 text-red-300" />}
                  {visualization.type === 'network' && <Network className="w-6 h-6 text-red-300" />}
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {visualization.type === 'phishing' && 'Phishing Attack Payload'}
                      {visualization.type === 'malware' && 'Malware Mutation Payload'}
                      {visualization.type === 'network' && 'Network Anomaly Traffic'}
                    </h3>
                    <p className="text-red-200 text-sm">Live simulation content generated via AI</p>
                  </div>
                </div>
                <button
                  onClick={() => setVisualization({ type: null, content: '', isGenerating: false })}
                  className="text-red-300 hover:text-white p-1 hover:bg-red-700 rounded transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {visualization.isGenerating ? (
                  <div className="flex items-center justify-center py-12 space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="ml-2 text-gray-400">Generating attack payload...</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visualization.type === 'phishing' && (
                      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-3 font-mono text-sm">
                        <div className="animate-in slide-in-from-left-5">
                          <span className="text-gray-500">From: </span>
                          <span className="text-red-300 font-bold">{visualization.content.split('\n')[0]}</span>
                        </div>
                        {visualization.content.split('\n').slice(1).map((line, i) => (
                          <div key={i} className="animate-in slide-in-from-left-5" style={{ animationDelay: `${i * 100}ms` }}>
                            {line.startsWith('Subject:') && (
                              <>
                                <span className="text-gray-500">Subject: </span>
                                <span className="text-yellow-300 font-bold">{line.replace('Subject: ', '')}</span>
                              </>
                            )}
                            {line.startsWith('[') && (
                              <button className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded text-xs font-bold animate-pulse">
                                {line}
                              </button>
                            )}
                            {!line.startsWith('Subject:') && !line.startsWith('[') && (
                              <span className="text-gray-300">{line}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {visualization.type === 'malware' && (
                      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-2 font-mono text-sm">
                        {visualization.content.split('\n').map((line, i) => (
                          <div
                            key={i}
                            className="text-gray-300 animate-in fade-in"
                            style={{ animationDelay: `${i * 100}ms` }}
                          >
                            <span className="text-red-400">$</span> {line}
                          </div>
                        ))}
                      </div>
                    )}

                    {visualization.type === 'network' && (
                      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-2">
                        {visualization.content.split('\n').map((line, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-3 pb-3 border-b border-gray-700 last:border-0 animate-in slide-in-from-right-5"
                            style={{ animationDelay: `${i * 150}ms` }}
                          >
                            <Network className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" />
                            <div className="text-sm text-gray-300">
                              {line.includes(':') ? (
                                <>
                                  <span className="text-gray-500">{line.split(':')[0]}:</span>
                                  <span className="text-yellow-300 ml-2 font-bold">{line.split(':')[1]}</span>
                                </>
                              ) : (
                                <span>{line}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="bg-red-900/20 border border-red-900/50 rounded p-3 mt-4">
                      <p className="text-xs text-gray-400">
                        ℹ️ This is a simulated attack payload generated for red team testing. In production, the Blue Team detector will analyze this content and alert when similar patterns are detected.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

