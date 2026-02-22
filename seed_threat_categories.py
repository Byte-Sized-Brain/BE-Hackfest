import requests
import json

API_BASE = 'http://localhost:5000'

# Clear database first
print("[*] Clearing database...")
requests.post(f'{API_BASE}/admin/reset-database')
print("[+] Database cleared\n")

# Different threat categories with realistic log entries
threat_scenarios = [
    ('Brute Force Attack', [
        'EventID: 4625 | Account Name: user1 | Source Address: 192.168.1.50 | Failure Reason: Invalid password',
        'EventID: 4625 | Account Name: user1 | Source Address: 192.168.1.50 | Failure Reason: Invalid password',
        'EventID: 4625 | Account Name: admin | Source Address: 192.168.1.50 | Failure Reason: Invalid password',
    ]),
    ('Privilege Escalation', [
        'EventID: 4688 | Process created: C:\\Windows\\System32\\powershell.exe | Parent: explorer.exe | Command: powershell -ExecutionPolicy Bypass',
        'EventID: 4728 | A member was added to a security-enabled group | Administrator',
    ]),
    ('Data Exfiltration', [
        'EventID: 5156 | Network connection to 203.0.113.200 port 443 | Protocol: TCP | Large data transfer 50GB',
        'EventID: 5156 | Network connection to external IP 198.51.100.50 port 8888',
    ]),
    ('Malware Detection', [
        'EventID: 1 | Image: C:\\Users\\Public\\Downloads\\setup.exe | Hashes: MD5=3b8c6e8a9f4c7d5e (Known malware)',
        'EventID: 8 | Detection: Ransomware | File: C:\\ProgramData\\update.exe',
    ]),
    ('Credential Harvesting', [
        'EventID: 4688 | Process created: C:\\Temp\\lsass.exe | Suspicious parent process',
        'EventID: 4688 | Process created: C:\\Temp\\pwdump.exe | Dumping credentials',
    ]),
    ('Lateral Movement', [
        'EventID: 5156 | Network connection to 192.168.1.10 port 445 | SMB share enumeration',
        'EventID: 5156 | Network connection to 192.168.1.20 port 3389 | RDP connection attempt',
    ]),
    ('Command and Control', [
        'EventID: 5156 | DNS query for c2.malicious.com',
        'EventID: 5156 | Network connection to 178.62.85.200 port 8080 | Beacon detected',
    ]),
]

print("=" * 70)
print("Ingesting Threats by Category")
print("=" * 70 + "\n")

total_ingested = 0
total_detected = 0

for category, logs in threat_scenarios:
    print("[*] " + category)
    
    try:
        response = requests.post(f'{API_BASE}/ingest-logs', json={
            'log_entries': logs,
            'source': f'{category.lower().replace(" ", "_")}'
        })
        
        result = response.json()
        detected = result.get('threats_detected', 0)
        processed = result.get('logs_processed', 0)
        
        print(f"   [+] Logs processed: {processed}")
        print(f"   [+] Threats detected: {detected}")
        
        total_ingested += processed
        total_detected += detected
        
    except Exception as e:
        print(f"   [-] Error: {e}")
    
    print()

print("=" * 70)
print("Database Summary")
print("=" * 70 + "\n")

# Get threats from database
try:
    response = requests.get(f'{API_BASE}/threats/history?limit=100&days=30')
    data = response.json()
    
    total_threats = data.get('total_count', 0)
    print(f"Total threats in database: {total_threats}\n")
    
    # Show threats by type
    threat_by_type = {}
    for threat in data.get('threats', []):
        threat_type = threat.get('type', 'Unknown')
        threat_by_type[threat_type] = threat_by_type.get(threat_type, 0) + 1
    
    print("Threats by Type:")
    for threat_type, count in threat_by_type.items():
        print(f"  • {threat_type}: {count} threats")
    
    print("\n" + "=" * 70)
    
    # Get metrics
    metrics_response = requests.get(f'{API_BASE}/metrics/summary')
    metrics = metrics_response.json()
    
    print("\nMetrics Dashboard:")
    print(f"  • Threats detected (30d): {metrics.get('threats_detected_30d', 0)}")
    print(f"  • Model accuracy: {metrics.get('model_accuracy', 0):.1%}")
    print(f"  • Critical incidents: {metrics.get('critical_incidents', 0)}")
    print(f"  • System uptime: {metrics.get('system_uptime', 0):.2f}%")
    
    print(f"\n✓ Threat categorization complete!")
    
except Exception as e:
    print(f"Error: {e}")
