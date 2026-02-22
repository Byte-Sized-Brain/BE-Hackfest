import requests
import json

# Test payload
payload = '''═══════════════════════════════════════════════════════════════
EMAIL PHISHING PAYLOAD - Test
═══════════════════════════════════════════════════════════════
From: attacker@test.com
Subject: Test Payload
Content: This is a test'''

response = requests.post('http://localhost:5000/simulate-attack', json={
    'attack_type': 'network_anomaly',
    'intensity': 0.9,
    'payload': payload
})

print('Attack launched:')
print(json.dumps(response.json(), indent=2))

# Verify it was saved
threats_resp = requests.get('http://localhost:5000/threats/history?limit=1')
print('\nThreat retrieved from DB:')
threats = threats_resp.json()['threats']
if threats:
    threat = threats[0]
    print(f"ID: {threat['id']}")
    print(f"Type: {threat['type']}")
    print(f"Has payload: {bool(threat.get('payload'))}")
    if threat.get('payload'):
        print(f"Payload preview: {threat['payload'][:100]}...")
