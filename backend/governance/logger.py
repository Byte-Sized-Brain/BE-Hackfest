"""
Governance & Logging Layer - Audit Trail & Compliance
Maintains immutable logs for all system decisions and overrides.
Critical for regulatory compliance and accountability.
"""

import json
import os
from datetime import datetime, timezone, timedelta
from pathlib import Path
import sqlite3

# Indian Standard Time (UTC+5:30)
IST = timezone(timedelta(hours=5, minutes=30))


class AuditLogger:
    """
    Maintains comprehensive audit logs for all system activities.
    Supports JSON and SQLite backends.
    """
    
    def __init__(self, log_path='backend/data/logs.json', use_sqlite=False):
        self.log_path = log_path
        self.use_sqlite = use_sqlite
        self.logs = []
        self.log_counter = 0
        
        # Create data directory
        os.makedirs(os.path.dirname(log_path), exist_ok=True)
        
        # Load existing logs
        self._load_logs()
        
        # Optional: Setup SQLite database
        if use_sqlite:
            self._setup_sqlite()
    
    def _load_logs(self):
        """Load existing logs from JSON file."""
        try:
            if os.path.exists(self.log_path):
                with open(self.log_path, 'r') as f:
                    self.logs = json.load(f)
                print(f"Loaded {len(self.logs)} existing logs")
        except Exception as e:
            print(f"Error loading logs: {e}")
            self.logs = []
    
    def _save_logs(self):
        """Persist logs to JSON file."""
        try:
            with open(self.log_path, 'w') as f:
                json.dump(self.logs, f, indent=2, default=str)
        except Exception as e:
            print(f"Error saving logs: {e}")
    
    def _setup_sqlite(self):
        """Setup SQLite database for logs."""
        db_path = self.log_path.replace('.json', '.db')
        try:
            conn = sqlite3.connect(db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS audit_logs (
                    id INTEGER PRIMARY KEY,
                    timestamp TEXT,
                    event_type TEXT,
                    sample_id TEXT,
                    threat_detected INTEGER,
                    confidence REAL,
                    risk_level TEXT,
                    details TEXT,
                    user TEXT
                )
            ''')
            
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"Error setting up SQLite: {e}")
    
    def log_event(self, event_data):
        """
        Log a system event.
        
        Args:
        - event_data: dict with event information
        
        Event types:
        - 'detection': threat detection
        - 'attack_simulation': red team attack
        - 'model_retraining': model update
        - 'engineer_override': human decision override
        - 'anomaly_detection': anomaly flagged
        - 'error': system error
        """
        
        # Ensure timestamp
        if 'timestamp' not in event_data:
            event_data['timestamp'] = datetime.now(tz=IST).isoformat()
        
        # Add log ID
        self.log_counter += 1
        event_data['log_id'] = self.log_counter
        
        # Add to memory
        self.logs.append(event_data)
        
        # Persist to file
        self._save_logs()
        
        # Also log to SQLite if enabled
        if self.use_sqlite:
            self._log_to_sqlite(event_data)
        
        return self.log_counter
    
    def _log_to_sqlite(self, event_data):
        """Log event to SQLite database."""
        db_path = self.log_path.replace('.json', '.db')
        try:
            conn = sqlite3.connect(db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO audit_logs 
                (timestamp, event_type, sample_id, threat_detected, confidence, risk_level, details, user)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                event_data.get('timestamp'),
                event_data.get('event_type'),
                event_data.get('sample_id'),
                event_data.get('threat_detected'),
                event_data.get('confidence'),
                event_data.get('risk_level'),
                json.dumps(event_data),
                event_data.get('user', 'system')
            ))
            
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"Error logging to SQLite: {e}")
    
    def get_logs(self, limit=100, event_type=None, sample_id=None):
        """
        Retrieve logs with optional filtering.
        
        Args:
        - limit: max number of logs to return
        - event_type: filter by event type (optional)
        - sample_id: filter by sample ID (optional)
        """
        
        results = self.logs
        
        # Filter by event type
        if event_type:
            results = [log for log in results if log.get('event_type') == event_type]
        
        # Filter by sample ID
        if sample_id:
            results = [log for log in results if log.get('sample_id') == sample_id]
        
        # Return most recent logs up to limit
        return results[-limit:] if results else []
    
    def get_detection_logs(self, limit=100, threat_only=False):
        """Get detection-related logs."""
        results = [log for log in self.logs if log.get('event_type') == 'detection']
        
        if threat_only:
            results = [log for log in results if log.get('threat_detected')]
        
        return results[-limit:]
    
    def get_override_logs(self, limit=50):
        """Get engineer override logs."""
        results = [log for log in self.logs if log.get('event_type') == 'engineer_override']
        return results[-limit:]
    
    def get_retraining_logs(self, limit=20):
        """Get model retraining logs."""
        results = [log for log in self.logs if log.get('event_type') == 'model_retraining']
        return results[-limit:]
    
    def get_error_logs(self, limit=50):
        """Get error logs."""
        results = [log for log in self.logs if log.get('event_type') == 'error']
        return results[-limit:]
    
    def get_timeline(self, hours=24):
        """
        Get activity timeline for last N hours.
        """
        cutoff = datetime.now(tz=IST) - timedelta(hours=hours)
        cutoff_iso = cutoff.isoformat()
        
        timeline = [log for log in self.logs if log.get('timestamp', '') > cutoff_iso]
        
        return timeline
    
    def generate_compliance_report(self, start_date=None, end_date=None):
        """
        Generate compliance report for audit purposes.
        
        Includes:
        - Detection statistics
        - Override records with justification
        - Retraining history
        - Error logs
        """
        
        report = {
            'report_timestamp': datetime.now(tz=IST).isoformat(),
            'total_logs': len(self.logs),
            'detection_summary': {},
            'override_summary': {},
            'retraining_summary': {},
            'error_summary': {}
        }
        
        # Detection statistics
        detection_logs = self.get_detection_logs(limit=10000)
        threats = sum(1 for log in detection_logs if log.get('threat_detected'))
        benign = len(detection_logs) - threats
        
        report['detection_summary'] = {
            'total_detections': len(detection_logs),
            'threats_detected': threats,
            'benign_classified': benign,
            'threat_rate': threats / len(detection_logs) if detection_logs else 0,
            'avg_confidence': np.mean([log.get('confidence', 0) for log in detection_logs]) if detection_logs else 0
        }
        
        # Override statistics
        override_logs = self.get_override_logs(limit=10000)
        report['override_summary'] = {
            'total_overrides': len(override_logs),
            'overrides': [
                {
                    'timestamp': log.get('timestamp'),
                    'sample_id': log.get('sample_id'),
                    'decision': log.get('override_decision'),
                    'reason': log.get('reason')
                }
                for log in override_logs
            ]
        }
        
        # Retraining statistics
        retrain_logs = self.get_retraining_logs(limit=1000)
        report['retraining_summary'] = {
            'total_retrainings': len(retrain_logs),
            'latest_versions': [log.get('model_version') for log in retrain_logs[-5:]],
            'avg_improvement': np.mean([log.get('improvement', 0) for log in retrain_logs]) if retrain_logs else 0
        }
        
        # Error statistics
        error_logs = self.get_error_logs(limit=1000)
        report['error_summary'] = {
            'total_errors': len(error_logs),
            'recent_errors': [log.get('error') for log in error_logs[-5:]]
        }
        
        return report
    
    def get_sample_audit_trail(self, sample_id):
        """
        Get complete audit trail for a specific sample.
        Shows all decisions and actions taken on this sample.
        """
        
        sample_logs = [log for log in self.logs if log.get('sample_id') == sample_id]
        
        return {
            'sample_id': sample_id,
            'event_count': len(sample_logs),
            'events': sample_logs,
            'final_decision': sample_logs[-1].get('threat_detected') if sample_logs else None,
            'overrides': [log for log in sample_logs if log.get('event_type') == 'engineer_override']
        }
    
    def clear_old_logs(self, days=30):
        """
        Archive and remove logs older than N days.
        Keeps system performant while maintaining compliance.
        """
        from datetime import timedelta
        
        cutoff = datetime.now(tz=IST) - timedelta(days=days)
        cutoff_iso = cutoff.isoformat()
        
        recent_logs = [log for log in self.logs if log.get('timestamp', '') > cutoff_iso]
        old_logs = [log for log in self.logs if log.get('timestamp', '') <= cutoff_iso]
        
        # Archive old logs
        if old_logs:
            archive_path = self.log_path.replace('.json', f'_archive_{datetime.now(tz=IST).strftime("%Y%m%d")}.json')
            try:
                with open(archive_path, 'w') as f:
                    json.dump(old_logs, f, indent=2, default=str)
                print(f"Archived {len(old_logs)} old logs to {archive_path}")
            except Exception as e:
                print(f"Error archiving logs: {e}")
        
        # Keep only recent logs
        self.logs = recent_logs
        self._save_logs()
        
        return {
            'removed_count': len(old_logs),
            'remaining_count': len(recent_logs)
        }


# For compliance report numpy usage
import numpy as np
