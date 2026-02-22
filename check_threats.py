import requests
import json

r = requests.get('http://localhost:5000/threats/history?limit=20')
data = r.json()

print('Threats in Database:')
print('=' * 80)
for t in data['threats']:
    print(f"ID: {t['id']}")
    print(f"  Type: {t['type']}")
    print(f"  Source: {t['source']}")
    print(f"  Risk Level: {t['risk_level']}")
    print()
