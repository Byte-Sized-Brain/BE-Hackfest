"""
Sample Dataset Generator for ThreatGuard AI
Creates initial training data for the threat detection model.
"""

import pandas as pd
import numpy as np
import os


def generate_sample_dataset(n_benign=300, n_malicious=300, output_path='backend/data/dataset.csv'):
    """
    Generate synthetic training dataset with benign and malicious samples.
    
    Features represent:
    - packet_rate: network packet transmission rate (0-1)
    - port_anomaly: deviation from normal port usage (0-1)
    - login_deviation: unusual login patterns (0-1)
    - encryption_mismatch: encryption protocol anomalies (0-1)
    - behavioral_deviation: user behavior anomaly (0-1)
    - protocol_violation: deviation from standard protocols (0-1)
    - connection_entropy: randomness in connections (0-1)
    - payload_entropy: randomness in data payload (0-1)
    - timing_anomaly: unusual timing patterns (0-1)
    - geographic_anomaly: unusual geographic origin (0-1)
    """
    
    print(f"Generating synthetic dataset...")
    print(f"  Benign samples: {n_benign}")
    print(f"  Malicious samples: {n_malicious}")
    
    np.random.seed(42)  # For reproducibility
    
    n_features = 10
    
    # Benign samples
    # Typical benign behavior: moderate, consistent values
    X_benign = np.random.normal(
        loc=0.35,      # Center around moderate values
        scale=0.15,    # Low variance
        size=(n_benign, n_features)
    )
    X_benign = np.clip(X_benign, 0, 1)  # Ensure 0-1 range
    y_benign = np.zeros(n_benign)
    
    # Malicious samples
    # Typical malicious behavior: high entropy, anomalous patterns
    X_malicious = np.random.normal(
        loc=0.70,      # Higher values
        scale=0.20,    # Higher variance
        size=(n_malicious, n_features)
    )
    X_malicious = np.clip(X_malicious, 0, 1)
    y_malicious = np.ones(n_malicious)
    
    # Combine datasets
    X = np.vstack([X_benign, X_malicious])
    y = np.hstack([y_benign, y_malicious])
    
    # Shuffle
    indices = np.random.permutation(len(X))
    X = X[indices]
    y = y[indices]
    
    # Create DataFrame
    feature_names = [
        'feature_0_packet_rate',
        'feature_1_port_anomaly',
        'feature_2_login_deviation',
        'feature_3_encryption_mismatch',
        'feature_4_behavioral_deviation',
        'feature_5_protocol_violation',
        'feature_6_connection_entropy',
        'feature_7_payload_entropy',
        'feature_8_timing_anomaly',
        'feature_9_geographic_anomaly'
    ]
    
    df = pd.DataFrame(X, columns=feature_names)
    df['label'] = y
    
    # Save to CSV
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False)
    
    print(f"\nDataset saved to: {output_path}")
    print(f"Total samples: {len(df)}")
    print(f"Benign: {len(df[df['label'] == 0])}")
    print(f"Malicious: {len(df[df['label'] == 1])}")
    print(f"Features: {len(feature_names)}")
    
    return df


if __name__ == '__main__':
    df = generate_sample_dataset(n_benign=300, n_malicious=300)
    print("\nDataset Preview:")
    print(df.head(10))
    print("\nDataset Statistics:")
    print(df.describe())
