import requests
import json

# Verify threats in database
r = requests.get('http://localhost:5000/threats/history?limit=50')
data = r.json()
print(f'Total threats in database: {data["total_count"]}')
for t in data['threats']:
    print(f'  - {t["id"]}: {t["type"]} ({t["risk_level"]})')
