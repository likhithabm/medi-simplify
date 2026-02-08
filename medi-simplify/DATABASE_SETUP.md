# Database Setup Guide

This document provides detailed instructions for setting up the MediSimplify database with Base44 or any PostgreSQL-compatible backend.

## Overview

MediSimplify uses two main tables:
1. `medical_reports` - Stores lab report data and analysis
2. `xray_analysis` - Stores X-ray image analysis

Both tables implement Row-Level Security (RLS) to ensure users can only access their own data.

## Table Schemas

### 1. medical_reports

This table stores all lab report uploads and their AI analysis results.

```sql
CREATE TABLE medical_reports (
  -- Primary key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- User identification
  user_id TEXT NOT NULL,
  
  -- File metadata
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  
  -- Extracted content
  extracted_text TEXT,
  normalized_text TEXT,
  input_hash TEXT NOT NULL,
  
  -- Patient information (optional)
  report_type TEXT,
  patient_age INTEGER,
  patient_sex TEXT,
  
  -- Analysis results (JSONB for flexibility)
  findings JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  alerts JSONB DEFAULT '[]',
  chart_data JSONB DEFAULT '[]',
  
  -- Processing state
  processing_status TEXT NOT NULL DEFAULT 'extracting',
  -- Values: 'extracting', 'analyzing', 'completed', 'error'
  
  -- Timestamp
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### JSONB Field Structures

**findings** - Array of finding objects:
```json
[
  {
    "parameter": "Hemoglobin",
    "value": "14.5 g/dL",
    "range": "13.5-17.5 g/dL",
    "indicator": "🟢",
    "explanation": "Your Hemoglobin is within the normal range..."
  }
]
```

**recommendations** - Array of strings:
```json
[
  "Maintain a balanced diet",
  "Stay hydrated",
  "Consult your doctor for follow-up"
]
```

**alerts** - Array of strings:
```json
[
  "Your cholesterol is significantly elevated",
  "Blood sugar levels require attention"
]
```

**chart_data** - Array of chart point objects:
```json
[
  {
    "parameter": "Glucose",
    "value": 95,
    "normalMin": 70,
    "normalMax": 100,
    "unit": "mg/dL"
  }
]
```

### 2. xray_analysis

This table stores X-ray image uploads and their AI vision analysis.

```sql
CREATE TABLE xray_analysis (
  -- Primary key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- User identification
  user_id TEXT NOT NULL,
  
  -- Image metadata
  image_url TEXT NOT NULL,
  image_type TEXT NOT NULL,
  -- Values: 'chest', 'hand', 'foot', 'spine', 'skull', 'abdomen', 'other'
  
  -- Analysis results (JSONB)
  findings JSONB DEFAULT '[]',
  medicine_info JSONB DEFAULT '[]',
  glossary JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  
  -- Processing state
  processing_status TEXT NOT NULL DEFAULT 'analyzing',
  -- Values: 'analyzing', 'completed', 'error'
  
  -- Timestamp
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### JSONB Field Structures

**findings** - Array of finding objects:
```json
[
  {
    "region": "Right lung upper lobe",
    "observation": "Clear lung fields with no abnormalities",
    "severity": "normal",
    "confidence": 0.95,
    "coordinates": {
      "x": 45,
      "y": 30,
      "width": 20,
      "height": 25
    }
  }
]
```

**medicine_info** - Array of medicine objects:
```json
[
  {
    "name": "Albuterol",
    "purpose": "Bronchodilator for respiratory conditions",
    "commonUses": ["Asthma", "COPD", "Bronchospasm"],
    "sideEffects": ["Tremor", "Nervousness", "Headache"],
    "warning": "This is educational information only. NOT a prescription."
  }
]
```

**glossary** - Array of term objects:
```json
[
  {
    "term": "Infiltrate",
    "definition": "An abnormal substance or fluid in the lung tissue",
    "relatedTerms": ["Consolidation", "Opacity", "Pneumonia"]
  }
]
```

**recommendations** - Array of strings:
```json
[
  "Consult a pulmonologist for detailed evaluation",
  "Follow up with chest X-ray in 6 weeks",
  "Avoid smoking and secondhand smoke"
]
```

## Row-Level Security (RLS)

### Enable RLS

```sql
-- Enable RLS on medical_reports
ALTER TABLE medical_reports ENABLE ROW LEVEL SECURITY;

-- Enable RLS on xray_analysis
ALTER TABLE xray_analysis ENABLE ROW LEVEL SECURITY;
```

### Create Policies

```sql
-- Policy for medical_reports
CREATE POLICY "Users can only access their own reports"
  ON medical_reports
  FOR ALL
  USING (user_id = current_user_id());

-- Policy for xray_analysis
CREATE POLICY "Users can only access their own X-rays"
  ON xray_analysis
  FOR ALL
  USING (user_id = current_user_id());
```

**Note**: Replace `current_user_id()` with your authentication system's user ID function. For Base44, this might be `auth.uid()` or similar.

## Indexes

Create indexes for optimal query performance:

```sql
-- Indexes for medical_reports
CREATE INDEX idx_medical_reports_user_id 
  ON medical_reports(user_id);

CREATE INDEX idx_medical_reports_input_hash 
  ON medical_reports(input_hash);

CREATE INDEX idx_medical_reports_created_at 
  ON medical_reports(created_at DESC);

CREATE INDEX idx_medical_reports_status 
  ON medical_reports(processing_status);

-- Indexes for xray_analysis
CREATE INDEX idx_xray_analysis_user_id 
  ON xray_analysis(user_id);

CREATE INDEX idx_xray_analysis_created_at 
  ON xray_analysis(created_at DESC);

CREATE INDEX idx_xray_analysis_status 
  ON xray_analysis(processing_status);

CREATE INDEX idx_xray_analysis_type 
  ON xray_analysis(image_type);
```

## Sample Queries

### Get user's recent reports
```sql
SELECT * FROM medical_reports
WHERE user_id = 'user-123'
ORDER BY created_at DESC
LIMIT 10;
```

### Find cached report by hash
```sql
SELECT * FROM medical_reports
WHERE input_hash = 'abc123...'
  AND user_id = 'user-123'
  AND processing_status = 'completed'
LIMIT 1;
```

### Get X-rays by type
```sql
SELECT * FROM xray_analysis
WHERE user_id = 'user-123'
  AND image_type = 'chest'
ORDER BY created_at DESC;
```

### Count reports by status
```sql
SELECT processing_status, COUNT(*) as count
FROM medical_reports
WHERE user_id = 'user-123'
GROUP BY processing_status;
```

## Data Migration

If migrating from another system:

```sql
-- Backup existing data
CREATE TABLE medical_reports_backup AS 
SELECT * FROM medical_reports;

-- Migrate with data transformation
INSERT INTO medical_reports (
  user_id, file_name, file_url, file_type, 
  file_size, input_hash, processing_status
)
SELECT 
  user_id, 
  filename, 
  url, 
  type, 
  size, 
  hash, 
  'completed'
FROM old_reports_table;
```

## Maintenance

### Clean up old reports (optional)
```sql
-- Delete reports older than 1 year
DELETE FROM medical_reports
WHERE created_at < NOW() - INTERVAL '1 year';

DELETE FROM xray_analysis
WHERE created_at < NOW() - INTERVAL '1 year';
```

### Vacuum and analyze
```sql
VACUUM ANALYZE medical_reports;
VACUUM ANALYZE xray_analysis;
```

## Backup Strategy

1. **Daily backups**: Full database backup
2. **Point-in-time recovery**: Enable WAL archiving
3. **Replication**: Set up read replicas for high availability

```bash
# Example backup command
pg_dump -h localhost -U postgres -d medisimplify > backup_$(date +%Y%m%d).sql
```

## Security Checklist

- [ ] RLS enabled on all tables
- [ ] Policies created for user isolation
- [ ] Indexes created for performance
- [ ] SSL/TLS enabled for connections
- [ ] Regular backups configured
- [ ] Audit logging enabled
- [ ] Connection pooling configured
- [ ] Rate limiting implemented

## Troubleshooting

### RLS not working
```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('medical_reports', 'xray_analysis');

-- Check policies
SELECT * FROM pg_policies 
WHERE tablename IN ('medical_reports', 'xray_analysis');
```

### Slow queries
```sql
-- Analyze query performance
EXPLAIN ANALYZE 
SELECT * FROM medical_reports 
WHERE user_id = 'user-123';

-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes
WHERE tablename IN ('medical_reports', 'xray_analysis');
```

## Base44 Specific Setup

If using Base44:

1. Create project in Base44 dashboard
2. Navigate to Database section
3. Run the SQL scripts above in the SQL editor
4. Configure RLS with Base44's auth system
5. Set up storage bucket for file uploads
6. Configure CORS for your domain

## Production Considerations

1. **Encryption at rest**: Enable database encryption
2. **Connection limits**: Configure max connections
3. **Monitoring**: Set up alerts for slow queries
4. **Scaling**: Consider read replicas for high traffic
5. **Compliance**: Ensure HIPAA compliance if handling real medical data

---

**Last Updated**: 2026-02-08
