# MediSimplify - Quick Start Guide

Get MediSimplify running locally in under 10 minutes.

## Prerequisites

- Node.js 18+ and npm
- Git
- Text editor (VS Code recommended)

## Step 1: Clone and Install (2 minutes)

```bash
# Clone the repository
git clone <repository-url>
cd medisimplify

# Install dependencies
npm install
```

## Step 2: Environment Setup (3 minutes)

```bash
# Copy environment template
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Base44 Configuration
VITE_BASE44_API_URL=https://api.base44.io
VITE_BASE44_PROJECT_ID=your_project_id_here
VITE_BASE44_API_KEY=your_api_key_here

# AI Configuration
VITE_AI_API_URL=https://api.core.ai
VITE_AI_API_KEY=your_ai_api_key_here
```

### Getting API Keys

**Base44:**
1. Go to https://base44.io
2. Create account and project
3. Copy Project ID and API Key from dashboard

**AI Service:**
1. Sign up for Core.InvokeLLM or similar service
2. Get API key from dashboard
3. Ensure vision and OCR capabilities are enabled

## Step 3: Database Setup (3 minutes)

### Option A: Using Base44 Dashboard

1. Log into Base44 dashboard
2. Navigate to your project's SQL editor
3. Copy and paste the following:

```sql
-- Create medical_reports table
CREATE TABLE medical_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  extracted_text TEXT,
  normalized_text TEXT,
  input_hash TEXT NOT NULL,
  report_type TEXT,
  patient_age INTEGER,
  patient_sex TEXT,
  findings JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  alerts JSONB DEFAULT '[]',
  chart_data JSONB DEFAULT '[]',
  processing_status TEXT NOT NULL DEFAULT 'extracting',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create xray_analysis table
CREATE TABLE xray_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  image_url TEXT NOT NULL,
  image_type TEXT NOT NULL,
  findings JSONB DEFAULT '[]',
  medicine_info JSONB DEFAULT '[]',
  glossary JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  processing_status TEXT NOT NULL DEFAULT 'analyzing',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE medical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE xray_analysis ENABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX idx_medical_reports_user_id ON medical_reports(user_id);
CREATE INDEX idx_medical_reports_input_hash ON medical_reports(input_hash);
CREATE INDEX idx_medical_reports_created_at ON medical_reports(created_at DESC);
CREATE INDEX idx_xray_analysis_user_id ON xray_analysis(user_id);
CREATE INDEX idx_xray_analysis_created_at ON xray_analysis(created_at DESC);
```

4. Execute the SQL
5. Verify tables were created

### Option B: Using PostgreSQL CLI

```bash
# Connect to your database
psql -h your-db-host -U your-username -d your-database

# Run the SQL from above
\i database_setup.sql
```

## Step 4: Run Development Server (1 minute)

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Step 5: Test the Application (2 minutes)

### Test Lab Report Upload

1. Navigate to "Upload Lab Report"
2. Create a test file `test-report.txt`:
```
Blood Test Results
Hemoglobin: 14.5 g/dL (Normal: 13.5-17.5)
Glucose: 95 mg/dL (Normal: 70-100)
Cholesterol: 180 mg/dL (Normal: 125-200)
```
3. Upload the file
4. Wait for analysis
5. View results with indicators

### Test X-Ray Upload

1. Navigate to "Upload X-Ray"
2. Use any chest X-ray image (PNG/JPG)
3. Select "Chest X-Ray" type
4. Upload and wait for analysis
5. View interactive results

## Common Issues & Solutions

### Issue: "Failed to fetch"
**Solution**: Check that Base44 API URL and credentials are correct in `.env`

### Issue: "AI analysis failed"
**Solution**: Verify AI API key is valid and has sufficient credits

### Issue: "Database connection error"
**Solution**: Ensure database tables are created and RLS policies are configured

### Issue: "File upload failed"
**Solution**: Check Base44 storage is configured and file size is under 10MB

### Issue: Port 5173 already in use
**Solution**: 
```bash
# Kill process on port 5173
npx kill-port 5173

# Or use different port
npm run dev -- --port 3000
```

## Development Tips

### Hot Reload
Changes to `.tsx` and `.ts` files will automatically reload the browser.

### TypeScript Errors
```bash
# Check for type errors
npx tsc --noEmit
```

### Linting
```bash
# Run ESLint
npm run lint
```

### Build for Production
```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

## Project Structure Overview

```
src/
├── pages/           # Main application pages
├── components/      # Reusable UI components
├── services/        # API and AI services
├── types/           # TypeScript type definitions
├── lib/             # Utility functions
└── hooks/           # Custom React hooks
```

## Key Files to Know

- `src/App.tsx` - Main app component with routing
- `src/services/base44.ts` - Backend API integration
- `src/services/ai.ts` - AI service with schemas
- `src/types/index.ts` - All TypeScript types
- `src/lib/utils.ts` - Helper functions

## Next Steps

1. **Read the Documentation**
   - `README.md` - Project overview
   - `DATABASE_SETUP.md` - Detailed database guide
   - `DEPLOYMENT.md` - Production deployment
   - `PROJECT_SUMMARY.md` - Complete feature list

2. **Customize the Application**
   - Update branding and colors in `tailwind.config.js`
   - Modify medical disclaimers in `DoctorWarning.tsx`
   - Add your own AI prompts in `src/services/ai.ts`

3. **Add Authentication**
   - Implement user login/signup
   - Replace hardcoded `user_id` with real auth
   - Add protected routes

4. **Deploy to Production**
   - Follow `DEPLOYMENT.md` guide
   - Set up monitoring and alerts
   - Configure CDN for assets

## Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run ESLint

# Type Checking
npx tsc --noEmit        # Check TypeScript errors

# Dependencies
npm install <package>    # Add new dependency
npm update              # Update dependencies
npm audit fix           # Fix security issues

# Git
git status              # Check changes
git add .               # Stage all changes
git commit -m "message" # Commit changes
git push                # Push to remote
```

## Getting Help

### Documentation
- Check `README.md` for detailed information
- Review `DATABASE_SETUP.md` for database issues
- See `DEPLOYMENT.md` for production setup

### Debugging
1. Check browser console for errors
2. Check terminal for server errors
3. Verify environment variables are set
4. Test API endpoints directly
5. Check database connection

### Resources
- React Documentation: https://react.dev
- TypeScript Handbook: https://www.typescriptlang.org/docs
- Tailwind CSS: https://tailwindcss.com/docs
- Vite Guide: https://vitejs.dev/guide

## Demo User ID

For development, the app uses a hardcoded user ID:
```typescript
const userId = 'demo-user-123'
```

Replace this with real authentication before production deployment.

## Safety Reminder

⚠️ **This is an educational platform only**
- NOT for medical diagnosis
- NOT a replacement for professional medical advice
- Always include prominent disclaimers
- Consult legal counsel before public deployment

## Success Checklist

- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Database tables created
- [ ] Development server running
- [ ] Test lab report uploaded successfully
- [ ] Test X-ray uploaded successfully
- [ ] All pages accessible
- [ ] No console errors
- [ ] TypeScript compiles without errors

## You're Ready! 🎉

Your MediSimplify development environment is now set up and running. Start building amazing features!

For questions or issues, refer to the comprehensive documentation in the project root.

---

**Happy Coding!** 💻
