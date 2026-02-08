# MediSimplify Deployment Guide

This guide covers deploying MediSimplify to production environments.

## Pre-Deployment Checklist

### Security
- [ ] All environment variables configured
- [ ] API keys secured and rotated
- [ ] RLS policies tested and verified
- [ ] HTTPS/SSL certificates configured
- [ ] CORS policies configured
- [ ] Rate limiting implemented
- [ ] Input validation tested
- [ ] File upload limits enforced

### Legal & Compliance
- [ ] Medical disclaimers reviewed by legal counsel
- [ ] Terms of Service created
- [ ] Privacy Policy created
- [ ] HIPAA compliance verified (if applicable)
- [ ] Data retention policies defined
- [ ] User consent mechanisms implemented

### Performance
- [ ] Database indexes created
- [ ] CDN configured for static assets
- [ ] Image optimization enabled
- [ ] Caching strategy implemented
- [ ] Load testing completed
- [ ] Error monitoring configured

### Functionality
- [ ] All features tested end-to-end
- [ ] Mobile responsiveness verified
- [ ] Browser compatibility tested
- [ ] Accessibility audit completed
- [ ] Error handling tested
- [ ] File upload/download tested

## Environment Setup

### Production Environment Variables

Create a `.env.production` file:

```env
# Base44 Configuration
VITE_BASE44_API_URL=https://api.base44.io
VITE_BASE44_PROJECT_ID=prod_project_id
VITE_BASE44_API_KEY=prod_api_key

# AI Configuration
VITE_AI_API_URL=https://api.core.ai
VITE_AI_API_KEY=prod_ai_api_key

# Application
VITE_APP_ENV=production
VITE_APP_URL=https://medisimplify.com
```

## Deployment Options

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy**
```bash
vercel --prod
```

4. **Configure Environment Variables**
- Go to Vercel Dashboard
- Navigate to Project Settings > Environment Variables
- Add all production environment variables
- Redeploy

### Option 2: Netlify

1. **Install Netlify CLI**
```bash
npm install -g netlify-cli
```

2. **Build the project**
```bash
npm run build
```

3. **Deploy**
```bash
netlify deploy --prod --dir=dist
```

4. **Configure Environment Variables**
- Go to Netlify Dashboard
- Navigate to Site Settings > Environment Variables
- Add all production environment variables

### Option 3: AWS S3 + CloudFront

1. **Build the project**
```bash
npm run build
```

2. **Create S3 bucket**
```bash
aws s3 mb s3://medisimplify-prod
```

3. **Configure bucket for static hosting**
```bash
aws s3 website s3://medisimplify-prod \
  --index-document index.html \
  --error-document index.html
```

4. **Upload files**
```bash
aws s3 sync dist/ s3://medisimplify-prod --delete
```

5. **Create CloudFront distribution**
- Origin: S3 bucket
- Enable HTTPS
- Configure custom domain
- Set cache behaviors

### Option 4: Docker

1. **Create Dockerfile**
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

2. **Create nginx.conf**
```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

3. **Build and run**
```bash
docker build -t medisimplify .
docker run -p 80:80 medisimplify
```

## Database Migration

### Production Database Setup

1. **Connect to production database**
```bash
psql -h production-db.base44.io -U admin -d medisimplify
```

2. **Run migration scripts**
```sql
-- See DATABASE_SETUP.md for complete scripts
\i database_setup.sql
```

3. **Verify tables**
```sql
\dt
SELECT * FROM pg_tables WHERE tablename IN ('medical_reports', 'xray_analysis');
```

4. **Test RLS policies**
```sql
SET ROLE test_user;
SELECT * FROM medical_reports; -- Should only return user's data
```

## Post-Deployment

### Monitoring Setup

1. **Error Tracking** (Sentry)
```bash
npm install @sentry/react @sentry/vite-plugin
```

Add to `src/main.tsx`:
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: "production",
  tracesSampleRate: 1.0,
});
```

2. **Analytics** (Google Analytics)
```typescript
// Add to index.html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
```

3. **Uptime Monitoring**
- Set up UptimeRobot or Pingdom
- Monitor critical endpoints
- Configure alerts

### Performance Optimization

1. **Enable Compression**
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

2. **Configure CDN**
- CloudFlare or AWS CloudFront
- Cache static assets
- Enable HTTP/2

3. **Database Optimization**
```sql
-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM medical_reports WHERE user_id = 'user-123';

-- Create additional indexes if needed
CREATE INDEX idx_custom ON medical_reports(column_name);
```

## Backup Strategy

### Automated Backups

1. **Database Backups**
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h production-db.base44.io -U admin medisimplify > backup_$DATE.sql
aws s3 cp backup_$DATE.sql s3://medisimplify-backups/
```

2. **File Storage Backups**
- Configure Base44 automatic backups
- Or sync to S3 bucket
```bash
aws s3 sync s3://base44-storage s3://medisimplify-file-backups
```

### Disaster Recovery

1. **Restore from backup**
```bash
psql -h production-db.base44.io -U admin medisimplify < backup_20260208.sql
```

2. **Test recovery process monthly**

## Scaling Considerations

### Horizontal Scaling

1. **Load Balancer**
- AWS ALB or Nginx
- Distribute traffic across instances
- Health checks enabled

2. **Database Read Replicas**
```sql
-- Configure read replica
CREATE PUBLICATION medisimplify_pub FOR ALL TABLES;
```

3. **Caching Layer**
- Redis for session storage
- Cache AI analysis results
- Cache user data

### Vertical Scaling

1. **Increase server resources**
- More CPU for AI processing
- More RAM for caching
- Faster storage for database

2. **Database optimization**
- Increase connection pool
- Optimize queries
- Partition large tables

## Security Hardening

### Application Security

1. **Content Security Policy**
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';">
```

2. **Rate Limiting**
```typescript
// Implement rate limiting middleware
const rateLimit = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
};
```

3. **Input Sanitization**
- Validate all file uploads
- Sanitize user inputs
- Prevent XSS attacks

### Infrastructure Security

1. **Firewall Rules**
- Restrict database access
- Allow only necessary ports
- Whitelist IP addresses

2. **SSL/TLS**
- Use Let's Encrypt or AWS Certificate Manager
- Enforce HTTPS
- Configure HSTS

3. **Secrets Management**
- Use AWS Secrets Manager or HashiCorp Vault
- Rotate API keys regularly
- Never commit secrets to git

## Monitoring & Alerts

### Key Metrics to Monitor

1. **Application Metrics**
- Response time
- Error rate
- Request volume
- User sessions

2. **Infrastructure Metrics**
- CPU usage
- Memory usage
- Disk space
- Network traffic

3. **Business Metrics**
- Reports uploaded
- Analysis completion rate
- User engagement
- Feature usage

### Alert Configuration

```yaml
alerts:
  - name: High Error Rate
    condition: error_rate > 5%
    action: email, slack
  
  - name: Slow Response Time
    condition: avg_response_time > 2s
    action: email
  
  - name: Database Connection Issues
    condition: db_connections > 90%
    action: email, pagerduty
```

## Rollback Procedure

### Quick Rollback

1. **Vercel/Netlify**
```bash
vercel rollback
# or
netlify rollback
```

2. **Docker**
```bash
docker pull medisimplify:previous-tag
docker stop medisimplify-current
docker run -d --name medisimplify medisimplify:previous-tag
```

3. **Database**
```bash
psql -h production-db.base44.io -U admin medisimplify < backup_before_deploy.sql
```

## Maintenance Windows

### Scheduled Maintenance

1. **Notify users** 24-48 hours in advance
2. **Create maintenance page**
3. **Perform updates during low-traffic hours**
4. **Test thoroughly before going live**
5. **Monitor closely after deployment**

### Zero-Downtime Deployment

1. **Blue-Green Deployment**
- Deploy to new environment (green)
- Test thoroughly
- Switch traffic from old (blue) to new (green)
- Keep blue as backup

2. **Rolling Updates**
- Update instances one at a time
- Monitor each update
- Rollback if issues detected

## Compliance & Legal

### HIPAA Compliance (if applicable)

1. **Business Associate Agreement (BAA)** with Base44
2. **Encryption** at rest and in transit
3. **Audit logging** of all data access
4. **Access controls** and authentication
5. **Regular security assessments**

### GDPR Compliance

1. **Data processing agreement**
2. **User consent mechanisms**
3. **Right to deletion** implementation
4. **Data portability** features
5. **Privacy policy** and terms

## Support & Maintenance

### Regular Tasks

- [ ] Weekly: Review error logs
- [ ] Weekly: Check performance metrics
- [ ] Monthly: Security updates
- [ ] Monthly: Backup verification
- [ ] Quarterly: Security audit
- [ ] Quarterly: Load testing
- [ ] Annually: Legal review

### Emergency Contacts

- DevOps Team: devops@company.com
- Security Team: security@company.com
- Legal Team: legal@company.com
- On-Call: +1-XXX-XXX-XXXX

---

**Last Updated**: 2026-02-08
