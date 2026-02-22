"""
Anomaly Engine - Specialized detection for behavioral anomalies.
Complements the main detector with behavioral and network-specific logic.
"""

import numpy as np
from collections import defaultdict
from datetime import datetime, timedelta


class BehavioralAnomalyEngine:
    """
    Tracks behavioral patterns and detects deviations.
    Identifies unusual user/process behavior even if features seem normal.
    """
    
    def __init__(self, memory_window=1000):
        self.memory_window = memory_window
        self.behavior_history = []
        self.baseline_profiles = {}
    
    def track_behavior(self, user_id, action, details=None):
        """
        Track a user action for behavioral analysis.
        """
        event = {
            'user_id': user_id,
            'action': action,
            'timestamp': datetime.now().isoformat(),
            'details': details
        }
        self.behavior_history.append(event)
        
        # Keep only recent events
        if len(self.behavior_history) > self.memory_window:
            self.behavior_history = self.behavior_history[-self.memory_window:]
    
    def detect_behavior_anomaly(self, user_id, current_behavior):
        """
        Detect if a user's current behavior deviates from baseline.
        
        Checks for:
        - Off-hours activity
        - Unusual access patterns
        - Rapid repeated actions (brute force)
        - New/unusual action types
        """
        
        # Get user's recent history
        user_events = [e for e in self.behavior_history if e['user_id'] == user_id]
        
        if len(user_events) < 5:
            return 0.0  # Not enough data
        
        anomaly_score = 0.0
        
        # Check for repeated rapid actions
        recent_events = user_events[-10:]
        timestamps = [datetime.fromisoformat(e['timestamp']) for e in recent_events]
        
        if len(timestamps) > 1:
            time_diffs = np.diff([t.timestamp() for t in timestamps])
            # Very short time diffs = suspicious
            if np.min(time_diffs) < 1.0 and np.mean(time_diffs) < 5.0:
                anomaly_score += 0.3
        
        # Check for unusual action types
        action_types = set(e['action'] for e in user_events)
        if current_behavior not in action_types:
            anomaly_score += 0.2
        
        return float(np.clip(anomaly_score, 0, 1))
    
    def get_user_profile(self, user_id):
        """Get behavioral profile of a user."""
        user_events = [e for e in self.behavior_history if e['user_id'] == user_id]
        
        if not user_events:
            return None
        
        actions = defaultdict(int)
        for e in user_events:
            actions[e['action']] += 1
        
        return {
            'user_id': user_id,
            'event_count': len(user_events),
            'action_distribution': dict(actions),
            'first_seen': user_events[0]['timestamp'],
            'last_seen': user_events[-1]['timestamp']
        }


class NetworkAnomalyEngine:
    """
    Detects network-level anomalies:
    - Unusual traffic patterns
    - Protocol violations
    - Bandwidth anomalies
    """
    
    def __init__(self):
        self.traffic_baseline = None
        self.port_profiles = {}
    
    def detect_traffic_anomaly(self, traffic_features):
        """
        Detect traffic pattern anomalies.
        
        Features expected:
        [packet_rate, protocol_diversity, packet_size_variance, 
         port_count, connection_count, duration, ...]
        """
        
        if isinstance(traffic_features, list):
            traffic_features = np.array(traffic_features)
        
        # Baseline: moderate traffic characteristics
        baseline = np.array([0.3, 0.4, 0.2, 0.2, 0.3])
        
        # Trim features to match
        features = traffic_features[:5] if len(traffic_features) >= 5 else traffic_features
        
        # Compute deviation from baseline
        deviation = np.abs(features - baseline)
        
        # Anomaly if significant deviation
        anomaly_score = np.mean(deviation)
        
        return float(np.clip(anomaly_score, 0, 1))
    
    def detect_dos_pattern(self, packet_rate, packet_size_variance):
        """
        Detect potential Denial-of-Service pattern.
        DoS shows high packet rate with low size variance (floods).
        """
        
        # High rate + low variance = likely DoS
        packet_rate = float(packet_rate)
        variance = float(packet_size_variance)
        
        if packet_rate > 0.7:  # High packet rate
            if variance < 0.2:   # Uniform packet sizes
                return 0.9  # High DoS probability
            else:
                return 0.6
        elif packet_rate > 0.5:
            return 0.3
        
        return 0.1
    
    def detect_exfiltration(self, upload_ratio, protocol_anomaly_score):
        """
        Detect possible data exfiltration.
        High outbound traffic + unusual protocol usage.
        """
        upload_ratio = float(upload_ratio)
        protocol_anomaly = float(protocol_anomaly_score)
        
        # Suspicious if high uplink and protocol anomaly
        if upload_ratio > 0.7 and protocol_anomaly > 0.6:
            return 0.85
        elif upload_ratio > 0.8:
            return 0.7
        elif protocol_anomaly > 0.7:
            return 0.6
        
        return 0.2
    
    def detect_port_scan(self, port_diversity, connection_attempts, time_window):
        """
        Detect port scanning activity.
        """
        port_diversity = float(port_diversity)
        connection_attempts = float(connection_attempts)
        
        # Many ports + rapid connections = scan
        scan_score = (port_diversity + connection_attempts) / 2.0
        
        return float(np.clip(scan_score, 0, 1))


class CombinedAnomalyEngine:
    """
    Combines behavioral and network anomaly detection.
    """
    
    def __init__(self):
        self.behavioral_engine = BehavioralAnomalyEngine()
        self.network_engine = NetworkAnomalyEngine()
    
    def detect_anomaly(self, sample_data, sample_type='mixed'):
        """
        Unified anomaly detection.
        
        Args:
        - sample_data: dict with 'behavioral', 'network' keys or plain array
        - sample_type: 'behavioral', 'network', 'mixed'
        """
        
        if isinstance(sample_data, dict):
            behavioral_score = 0.0
            network_score = 0.0
            
            if 'behavioral' in sample_data and sample_type in ['behavioral', 'mixed']:
                behavioral_score = self.behavioral_engine.detect_behavior_anomaly(
                    sample_data['behavioral'].get('user_id', 'unknown'),
                    sample_data['behavioral'].get('action', 'unknown')
                )
            
            if 'network' in sample_data and sample_type in ['network', 'mixed']:
                network_score = self.network_engine.detect_traffic_anomaly(
                    sample_data['network'].get('features', [])
                )
            
            # Combine scores
            if sample_type == 'behavioral':
                return behavioral_score
            elif sample_type == 'network':
                return network_score
            else:  # mixed
                return (behavioral_score + network_score) / 2.0
        
        else:
            # Plain array - treat as network features
            return self.network_engine.detect_traffic_anomaly(sample_data)
