import requests

resp = requests.get('http://localhost:5000/threats/history?limit=100')
data = resp.json()

print(f'Total threats: {data.get("total_count", 0)}\n')
print('Sample Threats:')

active = 0
mitigated = 0
for t in data.get('threats', []):
    status = 'Mitigated' if t.get('mitigated') else 'Active'
    if t.get('mitigated'):
        mitigated += 1
    else:
        active += 1
    print(f'{t["id"][:30]:30} {t["type"]:20} {t["risk_level"]:10} {status}')

print(f'\nSummary: {active} Active, {mitigated} Mitigated')
print(f'Ratio: {mitigated}/{active+mitigated} = {mitigated/(active+mitigated)*100:.1f}% mitigated')
