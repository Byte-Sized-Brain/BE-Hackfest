"""
Network Behavior Analyzer - NetFlow-like Traffic Analysis
Monitors network connections for anomalies without deep packet inspection.
"""

import hashlib
from datetime import datetime
import random

class NetworkBehaviorAnalyzer:
    """Analyze network flows for suspicious behavior."""
    
    def __init__(self):
        self.connections = []
        self.baselines = {
            'normal_ports': [22, 80, 443, 53, 25, 587, 3306, 5432, 139, 445],
            'suspicious_ports': [4444, 8888, 9999, 6666, 1433, 3389, 1521],
            'malware_ips': set(),
            'c2_domains': set(),
        }
    
    def analyze_connection(self, src_ip: str, dst_ip: str, dst_port: int = 80, 
                         protocol: str = None, bytes_transferred: int = 0, 
                         duration_seconds: int = 0, packet_count: int = 0):
        """
        Analyze a network connection for anomalies.
        
        Returns threat score and indicators.
        """
        if protocol is None:
            protocol = 'TCP'
        
        threat_score = 0.0
        anomalies = []
        
        # Check suspicious destination ports
        if dst_port in self.baselines['suspicious_ports']:
            threat_score += 0.5
            anomalies.append(f"Suspicious destination port: {dst_port}")
        
        # Check for unusual port ranges (ephemeral but outside normal range)
        if dst_port > 49152 and dst_port not in range(49152, 65536):
            # This shouldn't happen logically, but you get the idea
            pass
        elif dst_port > 10000 and dst_port not in [4444, 8888, 9999, 6666]:
            # High port that's not in known malware list
            threat_score += 0.2
            anomalies.append(f"Unusual high port: {dst_port}")
        
        # Check for suspicious IPs (simulated reputation check)
        if any(octet == '192.168' for octet in dst_ip.split('.')[:2]):
            # Internal IP - lower risk
            threat_score -= 0.1
        else:
            # External IP
            if dst_ip.startswith(('10.', '172.', '192.168')):
                threat_score -= 0.05  # Private IP
            else:
                threat_score += 0.1  # External IP
        
        # Check data volume anomalies
        if bytes_transferred > 1000000:  # 1MB+
            threat_score += 0.15
            anomalies.append(f"Large data transfer: {bytes_transferred / 1024 / 1024:.2f}MB")
        
        if bytes_transferred == 0 and packet_count > 100:
            # Scanning activity (many packets, no data)
            threat_score += 0.3
            anomalies.append("Port scanning pattern detected")
        
        # Check connection duration
        if duration_seconds > 86400:  # 24+ hours
            threat_score += 0.2
            anomalies.append("Unusually long connection duration")
        
        # Protocol analysis
        if protocol.upper() not in ['TCP', 'UDP', 'ICMP']:
            threat_score += 0.1
            anomalies.append(f"Unusual protocol: {protocol}")
        
        # Check for DNS tunneling patterns (DNS with large payloads)
        if dst_port == 53 and bytes_transferred > 10000:
            threat_score += 0.4
            anomalies.append("Possible DNS tunneling detected")
        
        # Suppress duplicate connections (normal for established connections)
        threat_score = max(0.0, min(1.0, threat_score))
        
        return {
            'timestamp': datetime.now().isoformat(),
            'src_ip': src_ip,
            'dst_ip': dst_ip,
            'dst_port': dst_port,
            'protocol': protocol,
            'bytes': bytes_transferred,
            'duration_seconds': duration_seconds,
            'packet_count': packet_count,
            'threat_score': threat_score,
            'anomalies': anomalies,
            'flow_hash': hashlib.md5(f"{src_ip}{dst_ip}{dst_port}".encode()).hexdigest()
        }
    
    def detection_from_network(self, flow_event: dict):
        """
        Generate threat detection log from network flow.
        Used by Blue Team to correlate network + system logs.
        """
        return {
            'timestamp': flow_event['timestamp'],
            'source': 'NetworkAnalyzer',
            'threat_type': 'network_anomaly' if flow_event['threat_score'] > 0.5 else 'normal_traffic',
            'threat_score': flow_event['threat_score'],
            'message': f"{flow_event['src_ip']}:{flow_event['dst_port']} → {flow_event['dst_ip']} | Anomalies: {', '.join(flow_event['anomalies'])}",
            'details': flow_event
        }
    
    def extract_network_features(self, flow_event: dict):
        """Extract ML features from network flow."""
        features = [
            flow_event.get('threat_score', 0.0),  # Feature 0: Threat score
            1.0 if flow_event.get('dst_port') in self.baselines['suspicious_ports'] else 0.0,  # Feature 1: Suspicious port
            1.0 if len(flow_event.get('anomalies', [])) > 2 else 0.0,  # Feature 2: Multiple anomalies
            min(flow_event.get('bytes', 0) / 10000000, 1.0),  # Feature 3: Data volume normalized
            min(flow_event.get('packet_count', 0) / 10000, 1.0),  # Feature 4: Packet count normalized
            min(flow_event.get('duration_seconds', 0) / 86400, 1.0),  # Feature 5: Duration normalized
            1.0 if flow_event.get('dst_port') > 49152 else 0.0,  # Feature 6: Ephemeral port
            1.0 if flow_event.get('protocol').upper() in ['TCP'] else 0.5 if flow_event.get('protocol').upper() in ['UDP'] else 0.0,  # Feature 7: Protocol
            random.random(),  # Feature 8: Temporal variance
            1.0 if any('scanning' in a.lower() for a in flow_event.get('anomalies', [])) else 0.0,  # Feature 9: Scan detected
        ]
        return features
    
    def get_sample_flows(self):
        """Return sample network flows for demonstration/testing."""
        return [
            {
                'src_ip': '192.168.1.100',
                'dst_ip': '8.8.8.8',
                'dst_port': 443,
                'protocol': 'TCP',
                'bytes': 50000,
                'duration': 300,
                'packet_count': 150,
            },
            {
                'src_ip': '192.168.1.50',
                'dst_ip': '203.0.113.45',
                'dst_port': 4444,
                'protocol': 'TCP',
                'bytes': 100000,
                'duration': 1800,
                'packet_count': 300,
            },
            {
                'src_ip': '192.168.1.200',
                'dst_ip': '192.0.2.100',
                'dst_port': 8888,
                'protocol': 'TCP',
                'bytes': 2000000,
                'duration': 3600,
                'packet_count': 5000,
            },
        ]
