# MediSimplify

**AI-Powered Medical Education Platform**

MediSimplify is a production-ready web application that transforms complex medical lab reports and X-ray images into simple, understandable insights for non-medical users.

## ⚠️ IMPORTANT DISCLAIMER

**This is an EDUCATIONAL platform ONLY. It is NOT a diagnostic tool.**

- Does NOT provide medical diagnosis
- Does NOT replace professional medical advice
- ALWAYS consult qualified healthcare providers
- NOT for medical decision-making

## 🚀 Features

### Lab Report Analysis
- Upload PDF, images, or text files
- AI-powered text extraction (OCR)
- Simplified explanations in plain language
- Visual indicators: 🟢 Normal | 🟡 Slightly abnormal | 🔴 Significantly abnormal
- Interactive health metrics charts
- Personalized recommendations
- Diet and lifestyle education
- Deterministic caching for faster results

### X-Ray Analysis
- Upload X-ray images (PNG/JPG)
- AI vision analysis with region detection
- Annotated image viewer
- Severity indicators (normal, mild, moderate, severe)
- Medical glossary in plain language
- Medicine education (NOT prescriptions)
- Confidence scores for findings

### Safety & Privacy
- Row-Level Security (RLS) on all data
- SHA-256 hash-based caching
- Encrypted file storage
- Strong medical disclaimers everywhere
- Non-referral doctor consultation platforms

## 🛠️ Tech Stack

### Frontend
- **React** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn/ui** - Component library
- **Framer Motion** - Animations
- **Recharts** - Data visualization
- **Vite** - Build tool

### Backend
- **Base44** - Backend as a Service
- Secure file storage
- Row Level Security (RLS)
- RESTful API

### AI
- **Core.InvokeLLM** - AI analysis
- Structured JSON schema enforcement
- Vision + OCR support
- Temperature: 0.3 for consistency

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Base44 account and API credentials
- AI API credentials (Core.InvokeLLM)

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd medisimplify
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
VITE_BASE44_API_URL=https://api.base44.io
VITE_BASE44_PROJECT_ID=your_project_id
VITE_BASE44_API_KEY=your_api_key
VITE_AI_API_URL=https://api.core.ai
VITE_AI_API_KEY=your_ai_api_key
```

4. **Set up database tables** (see Database Setup below)

5. **Run development server**
```bash
npm run dev
```

6. **Build for production**
```bash
npm run build
npm run preview
```

## 🗄️ Database Setup

### Table 1: medical_reports

```sql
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

-- Row Level Security
ALTER TABLE medical_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own reports"
  ON medical_reports
  FOR ALL
  USING (user_id = current_user_id());

-- Indexes
CREATE INDEX idx_medical_reports_user_id ON medical_reports(user_id);
CREATE INDEX idx_medical_reports_input_hash ON medical_reports(input_hash);
CREATE INDEX idx_medical_reports_created_at ON medical_reports(created_at DESC);
```

### Table 2: xray_analysis

```sql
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

-- Row Level Security
ALTER TABLE xray_analysis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own X-rays"
  ON xray_analysis
  FOR ALL
  USING (user_id = current_user_id());

-- Indexes
CREATE INDEX idx_xray_analysis_user_id ON xray_analysis(user_id);
CREATE INDEX idx_xray_analysis_created_at ON xray_analysis(created_at DESC);
```

## 📊 Data Flow

### Lab Report Workflow
1. User uploads file (PDF/Image/TXT)
2. File saved to Base44 storage
3. Metadata saved to `medical_reports` table
4. Text extraction (OCR if needed)
5. Text normalization + SHA-256 hash generation
6. Cache check by hash
   - If cached: Reuse previous analysis
   - If new: Call AI for analysis
7. AI analyzes with structured JSON schema
8. Calculate indicators (🟢🟡🔴) based on ranges
9. Save complete analysis
10. Display results with charts and warnings

### X-Ray Workflow
1. User uploads image (PNG/JPG)
2. User selects image type
3. Image saved to Base44 storage
4. Metadata saved to `xray_analysis` table
5. AI vision analysis with Core.InvokeLLM
6. Extract findings with coordinates
7. Generate medicine education + glossary
8. Save complete analysis
9. Display interactive viewer with annotations

## 🎨 Component Structure

```
src/
├── components/
│   ├── shared/
│   │   ├── DoctorWarning.tsx      # Red warning banner
│   │   └── Layout.tsx              # Header/footer wrapper
│   ├── reports/
│   │   ├── HealthMetricsChart.tsx  # Recharts visualization
│   │   ├── AlertsSection.tsx       # Orange alerts
│   │   ├── RecommendationsSection.tsx
│   │   └── DietPlanGenerator.tsx   # Diet education
│   ├── xray/
│   │   ├── XRayViewer.tsx          # Interactive image viewer
│   │   ├── MedicineInformation.tsx # Medicine education
│   │   └── MedicalTermsGlossary.tsx
│   ├── appointments/
│   │   └── AppointmentSuggestions.tsx # Doctor platforms
│   └── ui/                         # Shadcn components
├── pages/
│   ├── Home.tsx
│   ├── Dashboard.tsx
│   ├── UploadReport.tsx
│   ├── UploadXRay.tsx
│   ├── MyReports.tsx
│   ├── ViewReport.tsx
│   └── ViewXRay.tsx
├── services/
│   ├── base44.ts                   # Backend API
│   └── ai.ts                       # AI service
├── types/
│   └── index.ts                    # TypeScript types
└── lib/
    └── utils.ts                    # Helper functions
```

## 🔒 Security Features

1. **Row-Level Security (RLS)**: Users can only access their own data
2. **Input Validation**: File type and size checks
3. **Hash-based Caching**: SHA-256 for deterministic results
4. **Encrypted Storage**: All files encrypted at rest
5. **No PII Exposure**: Minimal personal data collection
6. **Medical Disclaimers**: Prominent warnings throughout

## 🎯 Indicator Logic

```typescript
function calculateIndicator(value, min, max) {
  if (value >= min && value <= max) return '🟢' // Normal
  
  const deviation = Math.abs((value - closest_bound) / closest_bound) * 100
  
  if (deviation <= 15) return '🟡' // Slightly abnormal
  return '🔴' // Significantly abnormal
}
```

## 📱 Pages

- **Home** - Landing page with features
- **Dashboard** - Overview of reports and stats
- **Upload Report** - Lab report upload with progress
- **Upload X-Ray** - X-ray image upload with type selection
- **My Reports** - List of all reports and X-rays
- **View Report** - Detailed report with tabs (Overview, Findings, Charts, Diet, Appointments)
- **View X-Ray** - Detailed X-ray with tabs (Viewer, Findings, Medicine, Glossary, Appointments)

## 🚨 Safety Compliance

### Medical Disclaimers
- Red warning banners on every page
- "NOT a diagnostic tool" messaging
- "Consult a doctor" recommendations
- Educational purpose statements

### Medicine Information
- Clearly marked as educational only
- NOT prescriptions
- Strong warnings against self-medication
- Side effects and safety information

### Doctor Consultation
- Non-referral platform suggestions (Zocdoc, Healthgrades, WebMD)
- Urgency-based recommendations
- No affiliate relationships disclosed

## 🧪 Testing

```bash
# Run linter
npm run lint

# Type check
npx tsc --noEmit

# Build test
npm run build
```

## 📄 License

This is an educational project. Consult legal counsel before deploying for public use.

## ⚖️ Legal Notice

This application is for educational purposes only. It does not provide medical advice, diagnosis, or treatment. Always seek the advice of qualified health providers with any questions regarding medical conditions.

## 🤝 Contributing

This is a demonstration project. For production use:
1. Add comprehensive error handling
2. Implement user authentication
3. Add audit logging
4. Conduct security audit
5. Obtain legal review
6. Add HIPAA compliance (if applicable)
7. Implement rate limiting
8. Add monitoring and analytics

## 📞 Support

For issues or questions, please consult the documentation or contact your development team.

---

**Built with ❤️ for medical education**
