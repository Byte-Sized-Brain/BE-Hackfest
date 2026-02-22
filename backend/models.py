"""
Database Models for ThreatGuard AI
SQLAlchemy ORM models for persistent storage of threats, metrics, and audit logs
"""

from datetime import datetime
from sqlalchemy import create_engine, Column, String, Integer, Float, DateTime, Boolean, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

Base = declarative_base()

# Database configuration
DATABASE_URL = "sqlite:///threatguard.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class ThreatLog(Base):
    """Stores detected threats"""
    __tablename__ = "threat_logs"
    
    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    threat_type = Column(String, index=True)
    risk_level = Column(String)  # Critical, High, Medium, Low
    confidence = Column(Float)  # 0-1
    source = Column(String)  # windows_event_log, network_flow, etc.
    indicator = Column(String)  # IP, domain, file hash, etc.
    description = Column(Text)
    payload = Column(Text)  # Attack payload content (for Red Team attacks)
    mitigated = Column(Boolean, default=False)
    detection_time_ms = Column(Float)  # Time to detect in milliseconds
    response_time_ms = Column(Float)  # Time to respond (if mitigated)
    features = Column(JSON)  # Feature vector used for detection
    model_version = Column(String)
    
class DetectionMetric(Base):
    """Stores aggregated detection metrics"""
    __tablename__ = "detection_metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    period = Column(String)  # hourly, daily, weekly
    total_threats = Column(Integer)
    mitigated_threats = Column(Integer)
    detection_accuracy = Column(Float)  # 0-1
    false_positive_rate = Column(Float)  # 0-1
    mttd_ms = Column(Float)  # Mean Time To Detect
    mttr_ms = Column(Float)  # Mean Time To Respond
    system_uptime = Column(Float)  # percentage
    critical_incidents = Column(Integer)
    model_version = Column(String)

class ThreatCategory(Base):
    """Stores threat category counts"""
    __tablename__ = "threat_categories"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    date_period = Column(String, index=True)  # YYYY-MM-DD for daily aggregation
    category = Column(String, index=True)  # Ransomware, Trojan, Phishing, etc.
    count = Column(Integer)
    previous_count = Column(Integer, default=0)

class ModelTraining(Base):
    """Stores model training history"""
    __tablename__ = "model_training"
    
    id = Column(Integer, primary_key=True, index=True)
    version = Column(String, unique=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    accuracy = Column(Float)
    false_positive_rate = Column(Float)
    training_samples = Column(Integer)
    training_time_seconds = Column(Float)
    status = Column(String)  # Live, Stable, Previous
    improvements = Column(JSON)  # Dict of metric improvements

class AuditLog(Base):
    """Stores user actions and system events"""
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    user = Column(String, index=True)
    action = Column(String)
    details = Column(Text)
    status = Column(String)  # Approved, Rejected, Executed, Completed
    threat_id = Column(String, index=True, nullable=True)

class NetworkFlow(Base):
    """Stores analyzed network flows"""
    __tablename__ = "network_flows"
    
    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    source_ip = Column(String, index=True)
    dest_ip = Column(String, index=True)
    dest_port = Column(Integer)
    protocol = Column(String)
    bytes_sent = Column(Integer)
    duration_seconds = Column(Float)
    anomaly_score = Column(Float)  # 0-1: likelihood of being anomalous
    is_anomalous = Column(Boolean)
    threat_category = Column(String, nullable=True)

class LogEvent(Base):
    """Stores parsed system log events"""
    __tablename__ = "log_events"
    
    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    event_id = Column(String, index=True)  # Windows Event ID (4625, 4688, etc.)
    account = Column(String, nullable=True)
    source = Column(String, nullable=True)  # IP or hostname
    action = Column(String)  # What happened
    details = Column(JSON)
    threat_score = Column(Float)  # 0-1: likelihood of being malicious
    parsed_from = Column(String)  # Source system (windows_event_log, linux_auth, etc.)

def init_db():
    """Initialize database and create tables"""
    Base.metadata.create_all(bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
