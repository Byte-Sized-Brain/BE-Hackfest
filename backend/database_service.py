"""
Database Service for ThreatGuard AI
Handles all database operations and queries
"""

from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from models import (
    ThreatLog, DetectionMetric, ThreatCategory, ModelTraining,
    AuditLog, NetworkFlow, LogEvent
)

class DatabaseService:
    """Service for database operations"""
    
    @staticmethod
    def add_threat(
        db: Session,
        threat_id: str,
        threat_type: str,
        risk_level: str,
        confidence: float,
        source: str,
        indicator: str,
        description: str,
        detection_time_ms: float,
        model_version: str,
        features: Dict = None,
        payload: str = None
    ) -> ThreatLog:
        """Add a new threat to database"""
        import random
        
        # Randomly mitigate threats based on severity
        mitigation_rates = {
            'Low': 0.8,           # 80% of low severity threats mitigated
            'Medium': 0.6,        # 60% of medium severity threats mitigated
            'High': 0.3,          # 30% of high severity threats mitigated
            'Critical': 0.05      # 5% of critical threats mitigated
        }
        
        mitigated = random.random() < mitigation_rates.get(risk_level, 0.5)
        
        # If mitigated, set random response time between 100-5000ms
        response_time_ms = None
        if mitigated:
            response_time_ms = random.uniform(100, 5000)
        
        threat = ThreatLog(
            id=threat_id,
            threat_type=threat_type,
            risk_level=risk_level,
            confidence=confidence,
            source=source,
            indicator=indicator,
            description=description,
            payload=payload,
            detection_time_ms=detection_time_ms,
            response_time_ms=response_time_ms,
            model_version=model_version,
            features=features or {},
            mitigated=mitigated
        )
        db.add(threat)
        db.commit()
        db.refresh(threat)
        return threat
    
    @staticmethod
    def mark_threat_mitigated(db: Session, threat_id: str, response_time_ms: float):
        """Mark a threat as mitigated"""
        threat = db.query(ThreatLog).filter(ThreatLog.id == threat_id).first()
        if threat:
            threat.mitigated = True
            threat.response_time_ms = response_time_ms
            db.commit()
            return threat
        return None
    
    @staticmethod
    def get_threats_by_period(
        db: Session,
        days: int = 30,
        risk_level: Optional[str] = None,
        threat_type: Optional[str] = None
    ) -> List[ThreatLog]:
        """Get threats from last N days"""
        since = datetime.utcnow() - timedelta(days=days)
        query = db.query(ThreatLog).filter(ThreatLog.timestamp >= since)
        
        if risk_level:
            query = query.filter(ThreatLog.risk_level == risk_level)
        if threat_type:
            query = query.filter(ThreatLog.threat_type == threat_type)
        
        return query.order_by(desc(ThreatLog.timestamp)).all()
    
    @staticmethod
    def get_threat_count_by_category(
        db: Session,
        days: int = 30
    ) -> Dict[str, int]:
        """Get threat count aggregated by type"""
        since = datetime.utcnow() - timedelta(days=days)
        results = db.query(
            ThreatLog.threat_type,
            func.count(ThreatLog.id).label('count')
        ).filter(
            ThreatLog.timestamp >= since
        ).group_by(ThreatLog.threat_type).all()
        
        return {r[0]: r[1] for r in results}
    
    @staticmethod
    def calculate_metrics(db: Session, days: int = 30) -> Dict[str, Any]:
        """Calculate detection metrics for last N days"""
        since = datetime.utcnow() - timedelta(days=days)
        threats = db.query(ThreatLog).filter(ThreatLog.timestamp >= since).all()
        
        if not threats:
            return {
                "total_threats": 0,
                "mitigated_threats": 0,
                "detection_accuracy": 0.0,
                "false_positive_rate": 0.0,
                "mttd_ms": 0.0,
                "mttr_ms": 0.0,
                "critical_incidents": 0
            }
        
        mitigated = [t for t in threats if t.mitigated]
        detection_times = [t.detection_time_ms for t in threats if t.detection_time_ms]
        response_times = [t.response_time_ms for t in threats if t.response_time_ms]
        critical = [t for t in threats if t.risk_level == "Critical"]
        
        mttd = sum(detection_times) / len(detection_times) if detection_times else 0.0
        mttr = sum(response_times) / len(response_times) if response_times else 0.0
        
        # Accuracy calculated from confidence scores of detected threats
        accuracy = sum(t.confidence for t in threats) / len(threats) if threats else 0.0
        
        # False positive estimate (low confidence detections)
        false_positives = len([t for t in threats if t.confidence < 0.5])
        false_positive_rate = false_positives / len(threats) if threats else 0.0
        
        return {
            "total_threats": len(threats),
            "mitigated_threats": len(mitigated),
            "detection_accuracy": round(accuracy, 4),
            "false_positive_rate": round(false_positive_rate, 4),
            "mttd_ms": round(mttd, 2),
            "mttr_ms": round(mttr, 2),
            "critical_incidents": len(critical)
        }
    
    @staticmethod
    def add_network_flow(
        db: Session,
        flow_id: str,
        source_ip: str,
        dest_ip: str,
        dest_port: int,
        protocol: str,
        bytes_sent: int,
        duration_seconds: float,
        anomaly_score: float,
        is_anomalous: bool,
        threat_category: Optional[str] = None
    ) -> NetworkFlow:
        """Add network flow analysis"""
        flow = NetworkFlow(
            id=flow_id,
            source_ip=source_ip,
            dest_ip=dest_ip,
            dest_port=dest_port,
            protocol=protocol,
            bytes_sent=bytes_sent,
            duration_seconds=duration_seconds,
            anomaly_score=anomaly_score,
            is_anomalous=is_anomalous,
            threat_category=threat_category
        )
        db.add(flow)
        db.commit()
        return flow
    
    @staticmethod
    def add_log_event(
        db: Session,
        event_id: str,
        event_id_num: str,
        account: str,
        source: str,
        action: str,
        threat_score: float,
        parsed_from: str,
        details: Dict = None
    ) -> LogEvent:
        """Add parsed log event"""
        log_event = LogEvent(
            id=event_id,
            event_id=event_id_num,
            account=account,
            source=source,
            action=action,
            threat_score=threat_score,
            parsed_from=parsed_from,
            details=details or {}
        )
        db.add(log_event)
        db.commit()
        return log_event
    
    @staticmethod
    def add_model_training(
        db: Session,
        version: str,
        accuracy: float,
        false_positive_rate: float,
        training_samples: int,
        training_time_seconds: float,
        status: str,
        improvements: Dict = None
    ) -> ModelTraining:
        """Add model training record"""
        training = ModelTraining(
            version=version,
            accuracy=accuracy,
            false_positive_rate=false_positive_rate,
            training_samples=training_samples,
            training_time_seconds=training_time_seconds,
            status=status,
            improvements=improvements or {}
        )
        db.add(training)
        db.commit()
        return training
    
    @staticmethod
    def add_audit_log(
        db: Session,
        user: str,
        action: str,
        details: str,
        status: str,
        threat_id: Optional[str] = None
    ) -> AuditLog:
        """Add audit log entry"""
        audit = AuditLog(
            user=user,
            action=action,
            details=details,
            status=status,
            threat_id=threat_id
        )
        db.add(audit)
        db.commit()
        return audit
    
    @staticmethod
    def get_audit_logs(db: Session, limit: int = 100) -> List[AuditLog]:
        """Get recent audit logs"""
        return db.query(AuditLog).order_by(desc(AuditLog.timestamp)).limit(limit).all()
    
    @staticmethod
    def get_model_history(db: Session, limit: int = 10) -> List[ModelTraining]:
        """Get model training history"""
        return db.query(ModelTraining).order_by(desc(ModelTraining.timestamp)).limit(limit).all()
    
    @staticmethod
    def get_threat_trends(db: Session, days: int = 30) -> Dict[str, Dict[str, int]]:
        """Get threat trends over time"""
        since = datetime.utcnow() - timedelta(days=days)
        
        # Group by threat_type and count
        results = db.query(
            ThreatLog.threat_type,
            func.count(ThreatLog.id).label('count')
        ).filter(
            ThreatLog.timestamp >= since
        ).group_by(ThreatLog.threat_type).all()
        
        trends = {}
        for threat_type, count in results:
            # Get previous period count
            prev_since = since - timedelta(days=days)
            prev_until = since
            prev_results = db.query(
                func.count(ThreatLog.id).label('count')
            ).filter(
                ThreatLog.threat_type == threat_type,
                ThreatLog.timestamp >= prev_since,
                ThreatLog.timestamp < prev_until
            ).first()
            
            prev_count = prev_results[0] if prev_results else 0
            trend_pct = ((count - prev_count) / prev_count * 100) if prev_count > 0 else 0
            
            trends[threat_type] = {
                "current": count,
                "previous": prev_count,
                "trend": f"{'+' if trend_pct > 0 else ''}{int(trend_pct)}%"
            }
        
        return trends

    @staticmethod
    def get_dashboard_summary(db: Session) -> Dict[str, Any]:
        """Get comprehensive dashboard summary"""
        metrics = DatabaseService.calculate_metrics(db, days=30)
        threats_30d = DatabaseService.get_threats_by_period(db, days=30)
        trends = DatabaseService.get_threat_trends(db, days=30)
        model_history = DatabaseService.get_model_history(db, limit=8)
        
        # Calculate system uptime (simulated for now)
        system_uptime = 99.98
        
        return {
            "threats_detected_30d": metrics["total_threats"],
            "avg_detection_time_ms": metrics["mttd_ms"],
            "model_accuracy": metrics["detection_accuracy"],
            "system_uptime": system_uptime,
            "critical_incidents": metrics["critical_incidents"],
            "metrics": metrics,
            "threat_trends": trends,
            "model_history": [
                {
                    "version": m.version,
                    "date": m.timestamp.isoformat(),
                    "accuracy": m.accuracy,
                    "samples": m.training_samples,
                    "status": m.status
                }
                for m in model_history
            ]
        }
