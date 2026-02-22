"""
Threat Intelligence Enrichment - IP/Domain Reputation Lookup
Enhances detections with external threat intel (AlienVault OTX, AbuseIPDB, etc.)
"""

import requests
import hashlib
from datetime import datetime
import os

class ThreatIntelEnrichment:
    """Enrich detections with threat intelligence from APIs."""
    
    def __init__(self):
        # Optional API keys - can be loaded from env
        self.abuseipdb_key = os.getenv('ABUSEIPDB_API_KEY', None)
        self.otx_key = os.getenv('OTX_API_KEY', None)
        self.virustotal_key = os.getenv('VIRUSTOTAL_API_KEY', None)
        
        # Simulated known malicious IPs (for offline testing)
        self.known_malicious_ips = [
            '10.0.0.100',  # C2 server
            '192.0.2.50',  # Botnet
            '198.51.100.25',  # Phishing server
        ]
        
        self.known_malicious_domains = [
            'malware.xyz',
            'c2.evil.com',
            'phishing-bank.tk',
        ]
    
    def check_ip_reputation(self, ip: str):
        """
        Check IP reputation from multiple sources.
        Falls back to local database if APIs unavailable.
        """
        result = {
            'ip': ip,
            'timestamp': datetime.now().isoformat(),
            'threat_score': 0.0,
            'sources': [],
            'is_malicious': False
        }
        
        # Check local database first
        if ip in self.known_malicious_ips:
            result['threat_score'] = 0.9
            result['is_malicious'] = True
            result['sources'].append('local_database')
            return result
        
        # Try AbuseIPDB API
        if self.abuseipdb_key:
            try:
                headers = {'Key': self.abuseipdb_key, 'Accept': 'application/json'}
                params = {'ipAddress': ip, 'maxAgeInDays': 90}
                response = requests.get('https://api.abuseipdb.com/api/v2/check', 
                                      headers=headers, params=params, timeout=5)
                if response.status_code == 200:
                    data = response.json()
                    abuse_score = data.get('data', {}).get('abuseConfidenceScore', 0) / 100
                    result['threat_score'] = max(result['threat_score'], abuse_score)
                    result['sources'].append('abuseipdb')
                    if abuse_score > 0.5:
                        result['is_malicious'] = True
            except Exception as e:
                pass  # Silently fail if API unavailable
        
        # Try AlienVault OTX API
        if self.otx_key:
            try:
                headers = {'X-OTX-API-KEY': self.otx_key}
                response = requests.get(f'https://otx.alienvault.com/api/v1/indicators/ipv4/{ip}/reputation',
                                      headers=headers, timeout=5)
                if response.status_code == 200:
                    data = response.json()
                    pulses = data.get('pulse_info', {}).get('pulses', [])
                    if pulses:
                        result['threat_score'] = min(1.0, result['threat_score'] + 0.3)
                        result['sources'].append('otx')
                        result['is_malicious'] = True
            except Exception as e:
                pass
        
        # Local pattern analysis
        octets = ip.split('.')
        if len(octets) == 4:
            # Check for suspicious patterns
            if octets[0] in ['10', '192', '172']:
                result['threat_score'] *= 0.5  # Reduce score for private IPs
            
            # Check for suspicious ranges
            if int(octets[0]) > 223:  # Class E reserved
                result['threat_score'] = 0.6
                result['sources'].append('pattern_analysis')
        
        return result
    
    def check_domain_reputation(self, domain: str):
        """Check domain reputation and categorization."""
        result = {
            'domain': domain,
            'timestamp': datetime.now().isoformat(),
            'threat_score': 0.0,
            'categories': [],
            'is_malicious': False
        }
        
        # Check local database
        if domain in self.known_malicious_domains:
            result['threat_score'] = 0.95
            result['is_malicious'] = True
            result['categories'].append('malware')
            return result
        
        # Check TLD reputation
        tld = domain.split('.')[-1]
        suspicious_tlds = ['xyz', 'tk', 'ml', 'ga', 'cf', 'top', 'click']
        if tld in suspicious_tlds:
            result['threat_score'] += 0.3
            result['categories'].append('suspicious_tld')
        
        # Check for DGA patterns (randomly generated domains)
        if len(domain) > 20 and sum(1 for c in domain if c.isdigit()) > 5:
            result['threat_score'] += 0.2
            result['categories'].append('possible_dga')
        
        # Try VirusTotal
        if self.virustotal_key:
            try:
                headers = {'x-apikey': self.virustotal_key}
                response = requests.get(f'https://www.virustotal.com/api/v3/domains/{domain}',
                                      headers=headers, timeout=5)
                if response.status_code == 200:
                    data = response.json()
                    stats = data.get('data', {}).get('attributes', {}).get('last_analysis_stats', {})
                    malicious = stats.get('malicious', 0)
                    if malicious > 0:
                        result['threat_score'] = min(1.0, malicious / 30)  # Normalize by typical malicious count
                        result['categories'].append('virustotal_positive')
            except Exception as e:
                pass
        
        return result
    
    def enrich_event(self, event: dict):
        """
        Enrich a detection event with threat intel.
        Looks for IPs and domains in the event message.
        """
        enrichment = {
            'event_hash': hashlib.md5(str(event).encode()).hexdigest(),
            'enriched_at': datetime.now().isoformat(),
            'ip_checks': [],
            'domain_checks': [],
            'enrichment_score_boost': 0.0
        }
        
        message = event.get('message', '')
        
        # Simple IP extraction from message
        import re
        ip_pattern = r'\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b'
        ips = re.findall(ip_pattern, message)
        
        for ip in ips[:3]:  # Limit to 3 IPs to avoid API spam
            ip_result = self.check_ip_reputation(ip)
            enrichment['ip_checks'].append(ip_result)
            enrichment['enrichment_score_boost'] += ip_result['threat_score'] * 0.2
        
        # Simple domain extraction
        domain_pattern = r'(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}'
        domains = re.findall(domain_pattern, message)
        
        for domain in domains[:3]:
            if not any(str(octet).isdigit() for octet in domain.split('.')):
                domain_result = self.check_domain_reputation(domain)
                enrichment['domain_checks'].append(domain_result)
                enrichment['enrichment_score_boost'] += domain_result['threat_score'] * 0.2
        
        enrichment['enrichment_score_boost'] = min(1.0, enrichment['enrichment_score_boost'])
        
        return enrichment
    
    def enrich_alert(self, alert: dict):
        """
        Wrapper for enrich_event - enriches an alert with threat intelligence.
        Returns enriched alert with final threat score.
        """
        enrichment = self.enrich_event(alert)
        
        original_score = alert.get('threat_score', alert.get('anomaly_score', 0.5))
        final_threat_score = min(1.0, original_score + enrichment.get('enrichment_score_boost', 0))
        
        return {
            'original_threat_score': original_score,
            'enrichment_boost': enrichment.get('enrichment_score_boost', 0),
            'final_threat_score': final_threat_score,
            'confidence': min(1.0, original_score * 0.9 + enrichment.get('enrichment_score_boost', 0) * 0.1),
            'ip_intelligence': enrichment.get('ip_checks', []),
            'domain_intelligence': enrichment.get('domain_checks', []),
            'enrichment_details': enrichment
        }
    
    def get_threat_summary(self):
        """Get current threat intelligence summary."""
        return {
            'known_malicious_ips': len(self.known_malicious_ips),
            'known_malicious_domains': len(self.known_malicious_domains),
            'threat_sources': {
                'abuseipdb': 'enabled' if self.abuseipdb_key else 'disabled',
                'otx': 'enabled' if self.otx_key else 'disabled',
                'virustotal': 'enabled' if self.virustotal_key else 'disabled',
            },
            'api_status': {
                'abuseipdb': 'configured' if self.abuseipdb_key else 'not configured',
                'otx': 'configured' if self.otx_key else 'not configured',
                'virustotal': 'configured' if self.virustotal_key else 'not configured',
            },
            'message': 'Threat Intelligence System Operational',
            'timestamp': datetime.now().isoformat()
        }
