import requests
resp = requests.post('http://localhost:5000/full-cycle', json={'attack_type':'malware_mutation'})
print('Status:', resp.status_code)
if resp.status_code == 200:
    data = resp.json()
    print('Attack ID:', data.get('attack_id'))
    print('Threat Detected:', data.get('threat_detected'))
    print('Confidence:', data.get('confidence'))
    print('Success!')
else:
    print('Error:', resp.text)
