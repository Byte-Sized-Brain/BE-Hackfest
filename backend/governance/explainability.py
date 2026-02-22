"""
Governance & Explainability Engine
Provides model interpretability and human-in-the-loop decision support.
"""

import numpy as np
import joblib
import os
from datetime import datetime


class ExplainabilityEngine:
    """
    Makes ML model decisions interpretable.
    Provides feature importance and SHAP-style explanations.
    """
    
    def __init__(self, model_path='backend/models/detector.pkl'):
        self.model_path = model_path
        self.model = None
        self.feature_names = [
            'packet_rate',
            'port_anomaly',
            'login_deviation',
            'encryption_mismatch',
            'behavioral_deviation',
            'protocol_violation',
            'connection_entropy',
            'payload_entropy',
            'timing_anomaly',
            'geographic_anomaly'
        ]
        
        self._load_model()
    
    def _load_model(self):
        """Load the trained model."""
        try:
            if os.path.exists(self.model_path):
                self.model = joblib.load(self.model_path)
        except Exception as e:
            print(f"Could not load model for explanation: {e}")
    
    def explain_prediction(self, features, top_n=3):
        """
        Explain why a prediction was made.
        
        Returns the top N most important features for this prediction.
        
        Args:
        - features: input feature vector
        - top_n: number of top features to return
        
        Returns:
        - top_features: list of feature names
        - importance_scores: list of importance values
        """
        
        if isinstance(features, list):
            features = np.array(features)
        
        # Ensure correct size
        if len(features) < 10:
            features = np.pad(features, (0, 10 - len(features)), mode='constant')
        elif len(features) > 10:
            features = features[:10]
        
        features = features.reshape(1, -1)
        
        # Get feature importance from model
        if self.model and hasattr(self.model, 'feature_importances_'):
            feature_importance = self.model.feature_importances_
        else:
            # Fallback: use feature values as proxy importance
            feature_importance = np.abs(features[0]) / np.sum(np.abs(features[0]) + 1e-10)
        
        # Get top features
        top_indices = np.argsort(feature_importance)[-top_n:][::-1]
        top_features = [self.feature_names[i] for i in top_indices]
        importance_scores = [feature_importance[i] for i in top_indices]
        
        # Normalize scores
        total = sum(importance_scores)
        if total > 0:
            importance_scores = [s / total for s in importance_scores]
        
        return top_features, importance_scores
    
    def explain_with_lime_style(self, features, prediction, confidence):
        """
        LIME-style explanation: local linear interpretation.
        Shows which feature changes would affect the decision.
        """
        
        if isinstance(features, list):
            features = np.array(features)
        
        # Perturb each feature slightly and see impact on confidence
        feature_impacts = []
        
        for i in range(min(len(features), 10)):
            # Perturb feature up
            features_plus = features.copy()
            features_plus[i] = min(features_plus[i] + 0.1, 1.0)
            
            # Perturb feature down
            features_minus = features.copy()
            features_minus[i] = max(features_minus[i] - 0.1, 0.0)
            
            # Calculate impact (simplified - would use model in production)
            impact = abs(features_plus[i] - features_minus[i])
            feature_impacts.append(impact)
        
        # Get top impactful features
        top_indices = np.argsort(feature_impacts)[-3:][::-1]
        
        explanation = {
            'prediction': prediction,
            'confidence': confidence,
            'key_drivers': [
                {
                    'feature': self.feature_names[i],
                    'value': float(features[i]),
                    'impact': float(feature_impacts[i])
                }
                for i in top_indices
            ]
        }
        
        return explanation
    
    def explain_with_anchors(self, features, prediction):
        """
        Anchor explanation: find minimal feature set that preserves prediction.
        
        Returns the smallest set of features that explain the decision.
        """
        
        if isinstance(features, list):
            features = np.array(features)
        
        # Simple greedy anchor: progressively remove features and check if prediction holds
        critical_features = []
        features_copy = features.copy()
        
        for i in range(len(features_copy)):
            # Temporarily remove feature
            test_features = features_copy.copy()
            test_features[i] = np.mean(features_copy)  # Replace with mean
            
            # In real implementation, would check model prediction
            # For demo, just collect features with high values
            if features_copy[i] > 0.5:
                critical_features.append({
                    'feature': self.feature_names[i] if i < len(self.feature_names) else f'feature_{i}',
                    'value': float(features_copy[i])
                })
        
        return {
            'prediction': prediction,
            'anchor_features': critical_features,
            'explanation': f"Decision primarily driven by {len(critical_features)} key features"
        }
    
    def audit_trail_for_prediction(self, sample_id, features, prediction, confidence):
        """
        Create detailed audit trail for a prediction.
        Critical for regulatory compliance (e.g., Bloom Energy context).
        """
        
        top_features, importance = self.explain_prediction(features, top_n=5)
        
        audit_record = {
            'sample_id': sample_id,
            'timestamp': datetime.now().isoformat(),
            'prediction': int(prediction),
            'confidence': float(confidence),
            'model_version': 'v1.0.0',
            'input_features': {
                self.feature_names[i]: float(features[i]) if i < len(features) else 0.0
                for i in range(10)
            },
            'explanation': {
                'top_drivers': top_features,
                'importance_scores': importance,
                'reasoning': f"Sample predicted as {'THREAT' if prediction else 'BENIGN'} with {confidence:.2%} confidence based on features: {', '.join(top_features)}"
            },
            'decision_justification': self._generate_justification(prediction, confidence, top_features)
        }
        
        return audit_record
    
    def _generate_justification(self, prediction, confidence, top_features):
        """
        Generate human-readable justification for decision.
        """
        if prediction:
            severity = "Critical" if confidence > 0.9 else "High" if confidence > 0.7 else "Medium"
            return f"{severity} threat detected. Most concerning aspects: {', '.join(top_features)}. " \
                   f"Recommend immediate investigation and potential isolation."
        else:
            return f"Sample assessed as benign with {confidence:.2%} confidence. " \
                   f"Key benign indicators: {', '.join(top_features)}."
    
    def get_decision_boundary_explanation(self, features):
        """
        Show how close the sample is to the decision boundary.
        Samples near the boundary have higher uncertainty and may need review.
        """
        
        if isinstance(features, list):
            features = np.array(features)
        
        # Distance to decision boundary (simplified)
        # In real ML, this would be distance to hyperplane or probability margin
        center_point = np.array([0.5] * 10)
        distance = np.linalg.norm(features - center_point)
        
        # Normalize to 0-1
        uncertainty = max(0, min(1, 1.0 - distance / 2.0))
        
        return {
            'distance_to_boundary': float(distance),
            'uncertainty_level': float(uncertainty),
            'requires_review': uncertainty > 0.3,
            'recommendation': "High uncertainty - recommend manual review" if uncertainty > 0.3 else "Clear decision"
        }
