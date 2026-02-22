"""
ThreatGuard AI Backend - Integration Tests
Quick validation of all 4 engines working together.
"""

import json
import requests
import time
from datetime import datetime

BASE_URL = "http://localhost:5000"

def test_health():
    """Test health endpoint"""
    print("\n" + "="*60)
    print("TEST: Health Check")
    print("="*60)
    
    resp = requests.get(f"{BASE_URL}/health")
    print(f"Status: {resp.status_code}")
    print(f"Response: {json.dumps(resp.json(), indent=2)}")
    assert resp.status_code == 200

def test_red_team():
    """Test Red Team attack simulation"""
    print("\n" + "="*60)
    print("TEST: Red Team - Attack Simulation")
    print("="*60)
    
    payload = {
        "attack_type": "malware_mutation",
        "intensity": 0.15
    }
    
    resp = requests.post(f"{BASE_URL}/simulate-attack", json=payload)
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    assert resp.status_code == 200
    assert "attack_id" in data
    
    return data.get("mutated_payload")

def test_blue_team(features):
    """Test Blue Team detection"""
    print("\n" + "="*60)
    print("TEST: Blue Team - Threat Detection")
    print("="*60)
    
    payload = {
        "features": features,
        "sample_id": "TEST-001"
    }
    
    resp = requests.post(f"{BASE_URL}/detect", json=payload)
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    assert resp.status_code == 200
    assert "threat" in data
    assert "confidence" in data
    
    return data

def test_governance_explain(features):
    """Test Governance explainability"""
    print("\n" + "="*60)
    print("TEST: Governance - Explainability")
    print("="*60)
    
    payload = {
        "features": features,
        "top_n": 3
    }
    
    resp = requests.post(f"{BASE_URL}/explain", json=payload)
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    assert resp.status_code == 200
    assert "top_features" in data

def test_governance_logs():
    """Test Governance logging"""
    print("\n" + "="*60)
    print("TEST: Governance - Audit Logs")
    print("="*60)
    
    resp = requests.get(f"{BASE_URL}/logs?limit=10")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    assert resp.status_code == 200
    assert "logs" in data

def test_adaptive():
    """Test Adaptive retraining"""
    print("\n" + "="*60)
    print("TEST: Adaptive - Model Stats")
    print("="*60)
    
    resp = requests.get(f"{BASE_URL}/model-stats")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    assert resp.status_code == 200
    assert "model_version" in data

def test_full_cycle():
    """Test full end-to-end flow"""
    print("\n" + "="*60)
    print("TEST: Full Cycle - End-to-End Detection")
    print("="*60)
    
    payload = {
        "attack_type": "malware_mutation",
        "auto_retrain": False
    }
    
    resp = requests.post(f"{BASE_URL}/full-cycle", json=payload)
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    assert resp.status_code == 200
    assert "attack_id" in data
    assert "threat_detected" in data

def test_dashboard():
    """Test dashboard summary"""
    print("\n" + "="*60)
    print("TEST: Dashboard Summary")
    print("="*60)
    
    resp = requests.get(f"{BASE_URL}/dashboard-summary")
    print(f"Status: {resp.status_code}")
    data = resp.json()
    print(f"Response: {json.dumps(data, indent=2)}")
    assert resp.status_code == 200

def run_all_tests():
    """Run complete test suite"""
    print("\n" + "="*80)
    print("THREATGUARD AI - BACKEND TEST SUITE")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print(f"Base URL: {BASE_URL}")
    
    try:
        # Test health
        test_health()
        time.sleep(0.5)
        
        # Test Red Team
        features = test_red_team()
        time.sleep(0.5)
        
        # Test Blue Team
        detection_data = test_blue_team(features)
        time.sleep(0.5)
        
        # Test Governance - Explain
        test_governance_explain(features)
        time.sleep(0.5)
        
        # Test Governance - Logs
        test_governance_logs()
        time.sleep(0.5)
        
        # Test Adaptive
        test_adaptive()
        time.sleep(0.5)
        
        # Test Full Cycle
        test_full_cycle()
        time.sleep(0.5)
        
        # Test Dashboard
        test_dashboard()
        
        print("\n" + "="*80)
        print("✓ ALL TESTS PASSED!")
        print("="*80)
        print("\nBackend is working correctly and ready for frontend integration.")
        
    except requests.exceptions.ConnectionError:
        print("\n" + "!"*80)
        print("ERROR: Could not connect to backend server")
        print("!"*80)
        print(f"\nMake sure the Flask server is running on {BASE_URL}")
        print("Run: python app.py")
        return False
    except AssertionError as e:
        print("\n" + "!"*80)
        print("TEST FAILED!")
        print("!"*80)
        print(f"Error: {e}")
        return False
    except Exception as e:
        print("\n" + "!"*80)
        print("UNEXPECTED ERROR!")
        print("!"*80)
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    return True

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)
