"""
Red Team Engine - Controlled Attack Log Generator
Generates realistic system log events simulating actual attacks for blue team testing.
"""

import numpy as np
import uuid
from datetime import datetime
import sys
sys.path.insert(0, '/backend')
from blue_team.log_parser import LogParser


class AttackSimulator:
    """Simulates various attack types with adaptive mutations."""
    
    def __init__(self):
        self.attack_history = []
        self.mutation_counter = 0
        self.log_parser = LogParser()
        
        # Feature descriptions for different attack types
        self.feature_descriptions = {
            'malware_mutation': [
                'Binary Entropy (0=low, 1=high randomness)',
                'Packed Executable Indicator',
                'Obfuscated Strings Ratio',
                'Suspicious Imports Count',
                'Registry Modification Behavior',
                'C2 Communication Likelihood',
                'Memory Injection Indicators',
                'Code Obfuscation Level',
                'Polymorphic Behavior Score',
                'API Hook Detection'
            ],
            'phishing': [
                'Domain Similarity to Legit',
                'HTML Email Tag Manipulation',
                'Form Submission Indicators',
                'Email Header Spoofing Score',
                'Attachment Risk Level',
                'URL Shortener Usage'
            ],
            'network_anomaly': [
                'Packet Rate Deviation',
                'Port Scan Signature',
                'DNS Query Entropy',
                'Protocol Anomaly Score',
                'Bandwidth Usage Spike',
                'Connection Count Deviation',
                'Failed Connection Attempts',
                'Temporal Traffic Pattern Variance'
            ]
        }
        
        # Templates for readable attack descriptions
        self.phishing_templates = [
            "From: support@amazone-security.com\nSubject: URGENT: Your account has been compromised!\nVerify your identity: [click here]\nPassword reset required immediately.",
            "From: noreply@paypa1.com\nSubject: Confirm your payment method\nYour account will be limited. Update billing info: [link]\nClick within 24 hours.",
            "From: admin@company-mail.edu\nSubject: Security update required\nPlease re-authenticate: [portal link]\nThis is mandatory for all employees.",
        ]
        
        self.malware_templates = [
            "EXE Binary | Entropy: 7.2/8.0 | Packed: UPX2.96 | Strings: Obfuscated | Imports: kernel32(7), advapi32(5) | Behavior: Registry persistence, C2 callback to 185.220.X.X:4444",
            "DLL Injector | Size: 247KB | Polymorphic Signature | API Hooks: SetWindowsHookEx, CreateRemoteThread | Network Activity: DNS tunneling to attacker-domain.net",
            "Trojan Dropper | Runtime: .NET obfuscated | Capabilities: File encryption, Credential theft, Web injects | Detection Evasion: VMware/Sandbox detection, Sleep timers",
        ]
        
        self.network_templates = [
            "DDoS: 450K req/s from multiple sources | Packet flood on port 80,443 | Botnet: Mirai variant | Source IPs: 156 countries | Attack vector: SYN flood + HTTP GET",
            "Port Scan: Sequential scan 1-65535 on subnet | Service fingerprinting detected: OpenSSH 7.4, Apache 2.4.6 | Timeout patterns suggest automated scanner",
            "DNS Exfiltration: Unusual DNS queries (500+ per minute) | Domain names encoding binary data | Large TXT record requests | Suggests C2 communication or data exfil",
        ]
    
    def generate_phishing(self, intensity=0.1):
        """
        Generate phishing attack characteristics.
        
        Phishing features:
        - Email headers similarity to legitimate sender
        - Suspicious URL patterns
        - Credential harvest indicators
        """
        base_vector = np.array([
            0.1,      # URL similarity score (low = suspicious)
            0.8,      # HTML tag manipulation (high = phishing)
            0.7,      # Form submission indicators
            0.6,      # Email header spoofing
            0.5,      # Attachment risk score
            np.random.normal(0.5, 0.15)  # Variable factor
        ])
        
        # Add mutation
        noise = np.random.normal(0, intensity, base_vector.shape)
        mutated = np.clip(base_vector + noise, 0, 1)
        
        return mutated
    
    def generate_malware_mutation(self, base_payload=None, intensity=0.1):
        """
        Generate mutated malware characteristics.
        
        Mutates binary/behavioral signatures:
        - Entropy changes (polymorphism)
        - API call pattern variation
        - Code obfuscation indicators
        - Memory footprint changes
        """
        if base_payload is None:
            base_payload = np.random.rand(10)
        
        # Convert to array if needed
        if isinstance(base_payload, list):
            base_payload = np.array(base_payload)
        
        # Ensure proper shape
        if base_payload.ndim == 0:
            base_payload = np.array([base_payload])
        
        # Mutation via noise injection (simulates polymorphic malware)
        noise = np.random.normal(0, intensity, base_payload.shape)
        mutated = np.clip(base_payload + noise, 0, 1)
        
        return mutated
    
    def generate_network_anomaly(self, intensity=0.1):
        """
        Generate network-based attack patterns.
        
        Network anomaly indicators:
        - Packet rate deviation
        - Port scanning signatures
        - DNS query anomalies
        - Protocol violations
        - Bandwidth usage spikes
        """
        base_vector = np.array([
            0.2,      # Packet rate deviation
            0.15,     # Port diversity (scanning)
            0.3,      # DNS entropy
            0.25,     # Protocol anomaly
            0.4,      # Bandwidth spike
            0.1,      # Connection count
            0.05,     # Failed attempts
            np.random.normal(0.5, 0.1)  # Temporal variance
        ])
        
        # Apply mutation
        noise = np.random.normal(0, intensity, base_vector.shape)
        mutated = np.clip(base_vector + noise, 0, 1)
        
        return mutated
    
    def get_readable_description(self, attack_type):
        """Return a human-readable description of the attack."""
        if attack_type == 'phishing':
            return np.random.choice(self.phishing_templates)
        elif attack_type == 'malware_mutation':
            return np.random.choice(self.malware_templates)
        elif attack_type == 'network_anomaly':
            return np.random.choice(self.network_templates)
        else:
            return f"Unknown attack type: {attack_type}"
    
    def inject_network_anomaly(self, legitimate_traffic=None, intensity=0.2):
        """
        Inject anomaly into legitimate traffic pattern.
        Creates adversarial adaptation scenario.
        """
        if legitimate_traffic is None:
            legitimate_traffic = np.random.rand(8)
        
        if isinstance(legitimate_traffic, list):
            legitimate_traffic = np.array(legitimate_traffic)
        
        # High-intensity mutation for real injection
        anomaly = self.generate_network_anomaly(intensity=intensity)
        combined = np.concatenate([legitimate_traffic, anomaly])
        
        return combined
    
    def mutate_sample(self, sample, intensity=0.1):
        """
        Generic mutation function for any sample.
        Used by adaptive attacks to evolve evasion techniques.
        """
        if isinstance(sample, list):
            sample = np.array(sample)
        elif isinstance(sample, (int, float)):
            sample = np.array([sample])
        
        noise = np.random.normal(0, intensity, sample.shape)
        mutated = np.clip(sample + noise, 0, 1)
        
        return mutated
    
    def generate_attack(self, attack_type='malware_mutation', payload=None, intensity=0.1):
        """
        Generate a controlled attack simulation.
        Now generates realistic system log events instead of just feature vectors.
        
        Returns:
        - mutated_payload: ML features for detection
        - attack_id: unique identifier
        - readable_payload: human-readable attack description
        - features_explained: features with descriptions
        - log_event: realistic system log representation
        """
        attack_id = f"ATK-{uuid.uuid4().hex[:8].upper()}"
        
        # Generate a realistic system log event
        if attack_type == 'phishing':
            log_event = self.log_parser.parse_windows_event(4625, 
                f"Failed login attempt from domain\\attacker with phishing credential")
            mutated_payload = self.generate_phishing(intensity)
        elif attack_type == 'malware_mutation':
            log_event = self.log_parser.parse_windows_event(4688,
                f"Process created: C:\\Windows\\Temp\\svchost.exe | Parent: explorer.exe | Suspicious behavior detected")
            mutated_payload = self.generate_malware_mutation(payload, intensity)
        elif attack_type == 'network_anomaly':
            log_event = self.log_parser.parse_windows_event(5156,
                f"Network connection allowed to 192.0.2.50 port 4444 | Remote C2 communication suspected")
            mutated_payload = self.generate_network_anomaly(intensity)
        else:
            log_event = self.log_parser.parse_windows_event(4688, f"Process created: unknown.exe")
            if payload is None:
                payload = np.random.rand(10)
            mutated_payload = self.mutate_sample(payload, intensity)
        
        # Get readable description
        readable_payload = self.get_readable_description(attack_type)
        
        # Get feature descriptions
        feature_descs = self.feature_descriptions.get(attack_type, [])
        
        # Package features with their descriptions
        features_explained = [
            {
                'index': i,
                'value': round(float(mutated_payload[i]), 4),
                'description': feature_descs[i] if i < len(feature_descs) else f'Feature {i}'
            }
            for i in range(len(mutated_payload))
        ]
        
        # Track attack
        self.attack_history.append({
            'attack_id': attack_id,
            'type': attack_type,
            'intensity': intensity,
            'timestamp': datetime.now().isoformat(),
            'payload_shape': mutated_payload.shape,
            'description': readable_payload,
            'features': features_explained,
            'log_event': log_event
        })
        
        self.mutation_counter += 1
        
        return mutated_payload, attack_id, readable_payload, features_explained, log_event
    
    def get_attack_history(self, limit=50):
        """Retrieve attack history."""
        return self.attack_history[-limit:]
    
    def get_adaptive_payload(self, previous_detections):
        """
        Adversarial adaptation: Generate attack that evades previous detections.
        This simulates attackers learning from failed attempts.
        
        Args:
        - previous_detections: list of detection confidences from past attacks
        
        Returns:
        - newly mutated payload designed to evade
        """
        # Simple evasion: if previous was detected, increase mutation intensity
        avg_confidence = np.mean(previous_detections) if previous_detections else 0.5
        adaptive_intensity = min(0.3, avg_confidence * 0.5)  # More evasion if more detection
        
        # Generate with adaptive intensity
        return self.generate_malware_mutation(intensity=adaptive_intensity)
