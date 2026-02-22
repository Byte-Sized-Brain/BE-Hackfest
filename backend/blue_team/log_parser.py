"""
Log Parser Engine - Real System Log Analysis
Parses system logs from Windows, Linux, and generates realistic threat events.
"""

import json
import hashlib
from datetime import datetime, timedelta
import random
import re

class LogParser:
    """Parse and analyze real system logs for threat indicators."""
    
    def __init__(self):
        self.parsed_logs = []
        self.log_patterns = {
            'failed_login': r'(?i)(failed|denied|invalid).{0,20}(password|credential)',
            'privilege_escalation': r'(?i)(sudo|privilege|admin|root).{0,20}(granted|access)',
            'process_creation': r'(?i)(process|created|launched|started).{0,20}(\.exe|\.sh)',
            'unusual_port': r'(?i)(port|destination|remote).{0,20}(9999|8888|4444|6666)',
            'dns_anomaly': r'(?i)(dns|query).{0,50}(.(xyz|tk|ml|ga))',
            'lateral_movement': r'(?i)(psexec|atexec|wmiexec|winrm)',
            'file_access': r'(?i)(accessed|opened|read).*(ntds\.dit|sam|security)',
        }
        
    def parse_windows_event(self, event_id: int, message: str, source: str = "System"):
        """
        Parse Windows Event Log entry.
        
        Common threatening Event IDs:
        - 4625: Failed login
        - 4672: Admin privilege assigned
        - 4688: Process created
        - 4697: Service installed
        - 5156: Network connection allowed
        """
        threat_score = 0.0
        threat_type = "unknown"
        
        # Check for failed logins (Event 4625)
        if event_id == 4625:
            threat_type = "failed_login"
            threat_score = 0.3
            if "multiple failures" in message.lower() or "brute" in message.lower():
                threat_score = 0.8
        
        # Check for privilege escalation (Event 4672)
        elif event_id == 4672:
            threat_type = "privilege_escalation"
            threat_score = 0.6
            if "SYSTEM" in message or "NT AUTHORITY" in message:
                threat_score = 0.4  # System processes are normal
        
        # Check for process creation (Event 4688)
        elif event_id == 4688:
            threat_type = "process_creation"
            threat_score = 0.2
            # Suspicious processes
            if any(proc in message.lower() for proc in ['psexec', 'mimikatz', 'powershell -nop', 'cmd /c']):
                threat_score = 0.85
        
        # Check for service installation (Event 4697)
        elif event_id == 4697:
            threat_type = "service_install"
            threat_score = 0.7
        
        # Network connection (Event 5156)
        elif event_id == 5156:
            threat_type = "network_connection"
            threat_score = 0.2
            if any(port in message for port in ['4444', '8888', '9999', '6666']):
                threat_score = 0.75
        
        # Generic pattern matching
        for pattern_name, pattern in self.log_patterns.items():
            if re.search(pattern, message):
                threat_type = pattern_name
                threat_score = max(threat_score, 0.6)
        
        return {
            'timestamp': datetime.now().isoformat(),
            'source': source,
            'event_id': event_id,
            'message': message,
            'threat_type': threat_type,
            'threat_score': threat_score,
            'log_hash': hashlib.md5(f"{source}{event_id}{message}".encode()).hexdigest()
        }
    
    def parse_linux_auth(self, line: str):
        """Parse Linux auth log entry."""
        threat_score = 0.0
        threat_type = "unknown"
        
        # Failed login
        if "Failed password" in line or "Invalid user" in line:
            threat_type = "failed_login"
            threat_score = 0.3
        
        # Sudo access
        elif "sudo:" in line:
            threat_type = "privilege_escalation"
            threat_score = 0.2
            if "COMMAND=" in line:
                threat_score = 0.5
        
        # SSH key theft attempts
        elif "ssh" in line.lower() and ("unauthorized" in line.lower() or "invalid" in line.lower()):
            threat_score = 0.6
        
        # Port scanning
        elif "port" in line.lower() and any(p in line for p in ['22', '23', '25', '53']):
            threat_score = 0.4
        
        return {
            'timestamp': datetime.now().isoformat(),
            'source': 'Linux',
            'message': line,
            'threat_type': threat_type,
            'threat_score': threat_score,
            'log_hash': hashlib.md5(line.encode()).hexdigest()
        }
    
    def generate_realistic_log_event(self, attack_type: str = None):
        """
        Generate a realistic system log event that looks like a real threat.
        Used by Red Team for controlled testing.
        """
        if attack_type is None:
            attack_type = random.choice(['failed_login', 'privilege_escalation', 'process_creation', 'network_connection'])
        
        templates = {
            'failed_login': [
                self.parse_windows_event(4625, f"Account Name: admin | Source Address: 192.168.1.{random.randint(100, 254)} | Failure Reason: Invalid password"),
                self.parse_windows_event(4625, f"Multiple failed login attempts detected from {random.randint(10,254)}.{random.randint(10,254)}.{random.randint(10,254)}.{random.randint(10,254)}"),
            ],
            'privilege_escalation': [
                self.parse_windows_event(4672, "Special privileges assigned to user 'Domain\\Administrator'"),
                self.parse_windows_event(4688, "Process created: C:\\Windows\\System32\\cmd.exe | Parent Process: explorer.exe"),
            ],
            'process_creation': [
                self.parse_windows_event(4688, "Process created: C:\\Windows\\Temp\\malware.exe | Command Line: malware.exe -i 192.168.1.1"),
                self.parse_windows_event(4688, "Process created: powershell.exe | Parent: svchost.exe | Suspicious codepage usage"),
            ],
            'network_connection': [
                self.parse_windows_event(5156, f"Network connection allowed to {random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)} port 4444"),
                self.parse_windows_event(5156, "Outbound connection to suspicious domain: malware.xyz"),
            ],
            'lateral_movement': [
                self.parse_windows_event(4688, "Process created: C:\\Windows\\System32\\psexec.exe \\\\target-server cmd.exe"),
                self.parse_windows_event(4688, "WMI activity detected to remote host - possible lateral movement"),
            ]
        }
        
        if attack_type in templates:
            return random.choice(templates[attack_type])
        else:
            return self.parse_windows_event(4688, f"Process created: unknown.exe")
    
    def extract_features(self, log_event: dict):
        """Extract ML features from a parsed log event."""
        features = [
            float(log_event.get('threat_score', 0)),  # Feature 0: Raw threat score
            1.0 if log_event.get('threat_type') in ['privilege_escalation', 'lateral_movement'] else 0.0,  # Feature 1: Priv esc
            1.0 if log_event.get('threat_type') == 'network_connection' else 0.0,  # Feature 2: Network
            1.0 if log_event.get('threat_type') == 'process_creation' else 0.0,  # Feature 3: Process
            1.0 if log_event.get('threat_type') == 'failed_login' else 0.0,  # Feature 4: Failed login
            random.random(),  # Feature 5: Temporal variance
            float(len(log_event.get('message', ''))) / 500,  # Feature 6: Message length normalized
            1.0 if 'admin' in log_event.get('message', '').lower() else 0.0,  # Feature 7: Admin involved
            1.0 if any(x in log_event.get('message', '').lower() for x in ['cmd', 'powershell', 'bash']) else 0.0,  # Feature 8: Shell
            1.0 if any(x in log_event.get('message', '').lower() for x in ['access', 'denied', 'invalid']) else 0.0,  # Feature 9: Auth issue
        ]
        return features
    
    def batch_parse(self, log_entries: list):
        """Parse multiple log entries at once."""
        results = []
        for entry in log_entries:
            # Auto-detect log format and parse
            if 'EventID' in str(entry) or 'event_id' in str(entry).lower():
                # Assume Windows Event Log format
                # Extract event ID from string
                event_id_match = re.search(r'EventID[:\s]+(\d+)', str(entry))
                event_id = int(event_id_match.group(1)) if event_id_match else 0
                parsed = self.parse_windows_event(event_id, str(entry))
            elif any(x in str(entry).lower() for x in ['failed password', 'sudo', 'ssh', 'authentication']):
                # Assume Linux auth log format
                parsed = self.parse_linux_auth(str(entry))
            else:
                # Default to generic Windows event
                parsed = self.parse_windows_event(4688, str(entry))
            
            # Add severity field
            if parsed.get('threat_score', 0) > 0.7:
                parsed['severity'] = 'Critical'
            elif parsed.get('threat_score', 0) > 0.5:
                parsed['severity'] = 'High'
            elif parsed.get('threat_score', 0) > 0.3:
                parsed['severity'] = 'Medium'
            else:
                parsed['severity'] = 'Low'
            
            # Add patterns field
            parsed['detected_patterns'] = []
            for pattern_name in self.log_patterns.keys():
                if parsed.get('threat_type') == pattern_name or parsed.get('threat_score', 0) > 0.5:
                    parsed['detected_patterns'].append(pattern_name)
            
            results.append(parsed)
        
        return results
    
    def parse_event_log(self, log_entry: str):
        """Alias for batch_parse - parse a single log entry."""
        result = self.batch_parse([log_entry])
        return result[0] if result else {}
    
    def get_sample_logs(self):
        """Return sample logs for demonstration/testing."""
        return [
            "EventID: 4625 | Account Name: admin | Source Address: 192.168.1.150 | Failure Reason: Invalid password | Failed login from suspicious IP",
            "EventID: 4672 | Special privileges assigned to user 'Domain\\Administrator' | Logon ID: 0x3e7 | Privilege escalation detected",
            "EventID: 4688 | Process created: C:\\Windows\\System32\\powershell.exe | Parent: C:\\Windows\\System32\\svchost.exe | Command: powershell.exe -NoProfile -ExecutionPolicy Bypass -Command",
        ]
    
    def extract_indicators(self, log_content: str):
        """Extract Indicators of Compromise (IOCs) from log content."""
        iocs = {
            'ips': [],
            'domains': [],
            'processes': [],
            'files': []
        }
        
        # Extract IPs
        ip_pattern = r'\b(?:\d{1,3}\.){3}\d{1,3}\b'
        iocs['ips'] = re.findall(ip_pattern, log_content)
        
        # Extract domain names
        domain_pattern = r'\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b'
        iocs['domains'] = re.findall(domain_pattern, log_content.lower())
        
        # Extract executable names
        exe_pattern = r'[a-zA-Z_][a-zA-Z0-9_-]*\.(?:exe|dll|sys|bat|cmd|ps1|sh|bash)'
        iocs['processes'] = re.findall(exe_pattern, log_content)
        
        # Extract file paths
        file_pattern = r'[A-Za-z]:\\(?:[^\\\s]+\\)*[^\\\s]+'
        iocs['files'] = re.findall(file_pattern, log_content)
        
        return iocs
