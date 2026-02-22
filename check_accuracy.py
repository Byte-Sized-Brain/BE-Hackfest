import requests

resp = requests.get('http://localhost:5000/metrics/summary')
metrics = resp.json()
print('Current Metrics:')
print(f'  Model Accuracy: {metrics.get("model_accuracy", 0)*100:.1f}%')
print(f'  Threats Detected (30d): {metrics.get("threats_detected_30d", 0)}')
print(f'  Detection Time (ms): {metrics.get("avg_detection_time_ms", 0):.1f}')
print()

resp2 = requests.get('http://localhost:5000/model-stats')
stats = resp2.json()
print('Model Stats:')
print(f'  Training Samples: {stats.get("training_samples", 0)}')
print(f'  False Positive Rate: {stats.get("false_positive_rate", 0)*100:.1f}%')
print(f'  Detection Accuracy: {stats.get("detection_accuracy", 0)*100:.1f}%')
