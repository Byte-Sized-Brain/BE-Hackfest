"""
Blue Team Detection Engine - Core Threat Detection
ML-based detection system that identifies and scores threats in real-time.
"""

import numpy as np
import joblib
import os
from datetime import datetime
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler


class ThreatDetector:
    """
    Core threat detection engine using machine learning.
    Loads pre-trained model or creates a baseline if none exists.
    """
    
    def __init__(self, model_path='backend/models/detector.pkl'):
        self.model_path = model_path
        self.scaler_path = 'backend/models/scaler.pkl'
        self.model = None
        self.scaler = StandardScaler()  # Initialize scaler first
        self.confidence_history = []
        self.detection_count = 0
        
        # Try to load existing model, otherwise create baseline
        self._load_or_initialize_model()
    
    def _load_or_initialize_model(self):
        """Load pre-trained model or create baseline."""
        
        # Try loading existing model
        if os.path.exists(self.model_path):
            try:
                self.model = joblib.load(self.model_path)
                print(f"Loaded model from {self.model_path}")
            except Exception as e:
                print(f"Could not load saved model: {e}")
                print("Creating new baseline model...")
                self._create_baseline_model()
        else:
            # Create baseline model
            self._create_baseline_model()
        
        # Load scaler if exists
        if os.path.exists(self.scaler_path):
            try:
                self.scaler = joblib.load(self.scaler_path)
            except Exception as e:
                print(f"Could not load scaler: {e}, creating new...")
                self.scaler = StandardScaler()
        else:
            self.scaler = StandardScaler()
    
    def _create_baseline_model(self):
        """Create a baseline Random Forest model for demo."""
        print("Creating baseline threat detection model...")
        
        # Create synthetic training data as baseline
        # This would be replaced with real data in production
        np.random.seed(42)
        n_samples = 200
        n_features = 10
        
        # Generate synthetic benign samples (label 0)
        X_benign = np.random.normal(loc=0.3, scale=0.2, size=(n_samples//2, n_features))
        X_benign = np.clip(X_benign, 0, 1)
        y_benign = np.zeros(n_samples//2)
        
        # Generate synthetic malicious samples (label 1)
        X_malicious = np.random.normal(loc=0.7, scale=0.2, size=(n_samples//2, n_features))
        X_malicious = np.clip(X_malicious, 0, 1)
        y_malicious = np.ones(n_samples//2)
        
        # Combine
        X_train = np.vstack([X_benign, X_malicious])
        y_train = np.hstack([y_benign, y_malicious])
        
        # Fit scaler
        self.scaler.fit(X_train)
        X_scaled = self.scaler.transform(X_train)
        
        # Train model
        self.model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        self.model.fit(X_scaled, y_train)
        
        # Save model
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        joblib.dump(self.model, self.model_path)
        joblib.dump(self.scaler, self.scaler_path)
        
        print(f"Baseline model saved to {self.model_path}")
    
    def predict_threat(self, features):
        """
        Predict if input features represent a threat.
        
        Args:
        - features: array-like of feature values (should be 0-1 range)
        
        Returns:
        - prediction: 0 (benign) or 1 (threat)
        - confidence: probability score (0-1)
        - risk_level: "Low", "Medium", "High", or "Critical"
        """
        
        # Convert to array
        if isinstance(features, list):
            features = np.array(features)
        
        # Ensure correct shape
        if features.ndim == 1:
            features = features.reshape(1, -1)
        
        # Pad or trim to expected size (10 features)
        n_features = 10
        if features.shape[1] < n_features:
            # Pad with zeros
            padding = np.zeros((features.shape[0], n_features - features.shape[1]))
            features = np.hstack([features, padding])
        elif features.shape[1] > n_features:
            # Trim to size
            features = features[:, :n_features]
        
        # Scale
        features_scaled = self.scaler.transform(features)
        
        # Predict
        prediction = self.model.predict(features_scaled)[0]
        probabilities = self.model.predict_proba(features_scaled)[0]
        
        # Confidence is probability of threat (class 1)
        confidence = probabilities[1]
        
        # Map confidence to risk level
        if confidence < 0.3:
            risk_level = "Low"
        elif confidence < 0.6:
            risk_level = "Medium"
        elif confidence < 0.8:
            risk_level = "High"
        else:
            risk_level = "Critical"
        
        # Track confidence
        self.confidence_history.append(confidence)
        self.detection_count += 1
        
        return int(prediction), confidence, risk_level
    
    def batch_predict(self, samples_list):
        """
        Batch predict multiple samples.
        More efficient than individual predictions.
        
        Returns:
        - predictions: array of predictions
        - confidences: array of confidence scores
        """
        predictions = []
        confidences = []
        
        for sample in samples_list:
            pred, conf, _ = self.predict_threat(sample)
            predictions.append(pred)
            confidences.append(conf)
        
        return np.array(predictions), np.array(confidences)
    
    def predict(self, features):
        """
        Alias for predict_threat() - for backward compatibility.
        Returns just the prediction array (not confidence and risk level).
        """
        pred, _, _ = self.predict_threat(features)
        return np.array([pred])
    
    def get_average_confidence(self):
        """Get average confidence of recent predictions."""
        if not self.confidence_history:
            return 0.5
        return np.mean(self.confidence_history[-100:])
    
    def get_model_info(self):
        """Get model information."""
        return {
            "model_type": type(self.model).__name__,
            "n_estimators": getattr(self.model, 'n_estimators', 'N/A'),
            "feature_count": 10,
            "predictions_made": self.detection_count,
            "avg_confidence": float(self.get_average_confidence())
        }


class AnomalyEngine:
    """
    Specialized anomaly detection for behavioral/network patterns.
    Uses isolation forest or statistical methods.
    """
    
    def __init__(self):
        self.baseline_stats = None
        self.anomaly_threshold = 0.6
    
    def detect_anomaly(self, features, anomaly_type='network'):
        """
        Detect anomalies using statistical deviation.
        
        Args:
        - features: array of feature values
        - anomaly_type: 'network', 'behavioral', or 'hybrid'
        
        Returns:
        - anomaly_score: 0-1, higher = more anomalous
        """
        
        if isinstance(features, list):
            features = np.array(features)
        
        if features.ndim == 1:
            features = features.reshape(1, -1)
        
        # Normalize to 0-1 range if needed
        features = np.clip(features, 0, 1)
        
        # Compute statistical anomaly score
        # Based on distance from mean and variance
        feature_means = 0.3  # Assume typical benign mean
        feature_std = 0.15
        
        # Z-score based anomaly
        z_scores = np.abs((features - feature_means) / (feature_std + 1e-10))
        
        # Convert z-scores to anomaly probability
        # Higher z-score = more anomalous
        anomaly_score = np.mean(np.tanh(z_scores * 0.5))
        
        return float(np.clip(anomaly_score, 0, 1))
    
    def detect_dga_anomaly(self, dns_queries):
        """
        Detect Domain Generation Algorithm (DGA) anomalies.
        DGA produces high-entropy, unusual domain patterns.
        """
        if len(dns_queries) == 0:
            return 0.0
        
        # High domain count variability
        entropy = len(set(dns_queries)) / len(dns_queries)
        
        # If most domains are unique, likely DGA
        dga_score = entropy if entropy > 0.7 else entropy * 0.5
        
        return float(dga_score)
    
    def detect_port_scan(self, port_list):
        """
        Detect port scanning patterns.
        """
        if len(port_list) < 5:
            return 0.0
        
        port_array = np.array(port_list)
        unique_ports = len(np.unique(port_array))
        
        # Many unique ports = port scan
        scan_score = min(1.0, unique_ports / 100.0)
        
        return float(scan_score)
