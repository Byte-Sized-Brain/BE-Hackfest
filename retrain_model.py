import requests
import time

print("Triggering model retraining...")
resp = requests.post('http://localhost:5000/retrain')
result = resp.json()

print(f"Status: {result.get('status')}")
print(f"New Accuracy: {result.get('accuracy', 0)*100:.1f}%")
print(f"Training Samples: {result.get('training_samples', 0)}")
print(f"Improvement: {result.get('improvement', 0)*100:.1f}%")
print(f"Message: {result.get('message', '')}")

# Check updated metrics
time.sleep(1)
resp2 = requests.get('http://localhost:5000/metrics/summary')
metrics = resp2.json()
print(f"\nUpdated Model Accuracy: {metrics.get('model_accuracy', 0)*100:.1f}%")
