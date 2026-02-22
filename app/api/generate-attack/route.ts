import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { attackType, prompt } = await request.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { content: getDefaultContent(attackType) },
        { status: 200 }
      );
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    return NextResponse.json({ content: text }, { status: 200 });
  } catch (error) {
    console.error('Error generating attack content:', error);
    
    // Return fallback content if Gemini API fails
    const body = await request.json().catch(() => ({}));
    return NextResponse.json(
      { content: getDefaultContent(body.attackType) },
      { status: 200 }
    );
  }
}

function getDefaultContent(attackType: string): string {
  const defaults: { [key: string]: string } = {
    phishing: `From: secure-verify@bankingsystem.com
Subject: URGENT: Account Verification Required

Dear Valued Customer,

For security purposes, we require you to verify your account immediately.

[VERIFY ACCOUNT NOW]

Suspicious Activity Detected:
- Login from: 192.168.1.100
- Time: 14:32 UTC
- Device: Unknown

Click the link above to confirm your identity and secure your account.

Banking Security Team`,

    malware: `Payload Name: system_update.exe
File Type: Windows Executable (PE x86-64)
Size: 2.4 MB

Behavior Analysis:
- Process Injection: User32.dll, Kernel32.dll
- Registry Modification: HKLM\\Software\\Microsoft\\Windows\\Run
- Network Communication: TCP:4444, TCP:8080 (C2 beacon)
- Privilege Escalation Exploit: CVE-2021-1732

Command & Control Server:
IP Address: 203.0.113.42:4444
Domain: malicious-c2.xyz`,

    network: `Network Anomaly Detection Report
=================================

Anomaly Type: Distributed Reconnaissance Attack
Time Window: 2024-02-21 14:32:15 UTC

Suspicious Pattern Detected:
Port Scanning Activity:
- Source: 192.168.1.150
- Destination Ports: 21, 22, 80, 443, 3306, 5432
- Protocol: TCP SYN
- Detection Confidence: 94%

Protocol Violations:
- Malformed IP Headers (TTL anomaly)
- Unusual TCP Window Size: 0 bytes
- Connection Entropy Score: 0.93/1.0 (critical)

Geolocation:
- VPN Endpoint: Amsterdam, NL
- ISP: ProtonVPN Services

Threat Level: HIGH
Recommendation: Block source IP - Monitor for lateral movement`,
  };

  return defaults[attackType] || 'Attack payload generated.';
}
