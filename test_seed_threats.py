import requests
import json

# Ingest test logs to populate threat database
log_entries = [
    'EventID: 4625 | Account Name: attacker | Source Address: 192.168.1.100 | Failure Reason: Invalid password attempt 5',
    'EventID: 4688 | Process created: C:\\Windows\\System32\\powershell.exe | Parent: explorer.exe | Command: powershell -NoProfile -ExecutionPolicy Bypass -Command IEX',
    'EventID: 5156 | Network connection blocked to 203.0.113.45 port 4444 | Protocol: TCP',
    'EventID: 4722 | User Account Enabled: Administrator_Shadow',
    'EventID: 1102 | Security Log cleared by user'
]

resp = requests.post('http://localhost:5000/ingest-logs', json={
    'log_entries': log_entries,
    'source': 'windows_event_log'
})
result = resp.json()
print(f"✓ Ingested {result['logs_processed']} logs")
print(f"✓ Detected {result['threats_detected']} threats")
print("Database now has threat records ready for Red Team page")
