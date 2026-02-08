# MediSimplify - Testing Guide

Comprehensive testing guide for MediSimplify application.

## Testing Strategy

### Test Pyramid
```
        /\
       /  \      E2E Tests (10%)
      /____\
     /      \    Integration Tests (30%)
    /________\
   /          \  Unit Tests (60%)
  /____________\
```

## Manual Testing Checklist

### 1. Lab Report Upload Flow

#### Test Case 1.1: Upload PDF Report
- [ ] Navigate to "Upload Lab Report"
- [ ] Select a PDF file (< 10MB)
- [ ] Verify file name displays
- [ ] Click "Analyze Report"
- [ ] Verify progress messages appear
- [ ] Wait for completion
- [ ] Verify redirect to report view
- [ ] Check all tabs load correctly

**Expected Result**: Report analyzed successfully with indicators

#### Test Case 1.2: Upload Image Report
- [ ] Navigate to "Upload Lab Report"
- [ ] Select PNG/JPG image (< 10MB)
- [ ] Verify OCR extraction works
- [ ] Complete upload process
- [ ] Verify text extracted correctly

**Expected Result**: Text extracted from image and analyzed

#### Test Case 1.3: Upload Text Report
- [ ] Create test file with lab values
- [ ] Upload TXT file
- [ ] Verify immediate processing
- [ ] Check analysis results

**Expected Result**: Direct analysis without OCR

#### Test Case 1.4: Invalid File Upload
- [ ] Try uploading .docx file
- [ ] Verify error message appears
- [ ] Try uploading 15MB file
- [ ] Verify size limit error

**Expected Result**: Appropriate error messages

#### Test Case 1.5: Cache Testing
- [ ] Upload same report twice
- [ ] Verify second upload is faster
- [ ] Check both reports show same analysis
- [ ] Verify hash matching works

**Expected Result**: Cached results reused

### 2. X-Ray Upload Flow

#### Test Case 2.1: Upload Chest X-Ray
- [ ] Navigate to "Upload X-Ray"
- [ ] Select "Chest X-Ray" type
- [ ] Upload PNG/JPG image
- [ ] Verify upload progress
- [ ] Wait for AI analysis
- [ ] Check findings appear
- [ ] Verify interactive viewer works

**Expected Result**: X-ray analyzed with regions highlighted

#### Test Case 2.2: Different X-Ray Types
- [ ] Test each X-ray type:
  - [ ] Chest
  - [ ] Hand
  - [ ] Foot
  - [ ] Spine
  - [ ] Skull
  - [ ] Abdomen
  - [ ] Other
- [ ] Verify type-specific analysis

**Expected Result**: Appropriate analysis for each type

#### Test Case 2.3: Interactive Viewer
- [ ] Hover over highlighted regions
- [ ] Click on regions
- [ ] Verify finding details appear
- [ ] Check severity colors
- [ ] Verify confidence scores

**Expected Result**: Interactive annotations work

### 3. Report Viewing

#### Test Case 3.1: View Lab Report Tabs
- [ ] Overview tab shows summary
- [ ] Findings tab shows all parameters
- [ ] Charts tab displays visualization
- [ ] Diet tab shows recommendations
- [ ] Appointments tab shows platforms

**Expected Result**: All tabs functional

#### Test Case 3.2: View X-Ray Tabs
- [ ] Viewer tab shows image
- [ ] Findings tab lists observations
- [ ] Medicine tab shows education
- [ ] Glossary tab shows terms
- [ ] Appointments tab shows platforms

**Expected Result**: All tabs functional

#### Test Case 3.3: Indicator Display
- [ ] Verify 🟢 for normal values
- [ ] Verify 🟡 for slightly abnormal
- [ ] Verify 🔴 for significantly abnormal
- [ ] Check color coding matches

**Expected Result**: Correct indicators displayed

### 4. Navigation & UI

#### Test Case 4.1: Header Navigation
- [ ] Click "Home" - goes to home page
- [ ] Click "Dashboard" - goes to dashboard
- [ ] Click "Lab Report" - goes to upload
- [ ] Click "X-Ray" - goes to upload
- [ ] Click "My Reports" - goes to list

**Expected Result**: All navigation works

#### Test Case 4.2: Responsive Design
- [ ] Test on desktop (1920x1080)
- [ ] Test on tablet (768x1024)
- [ ] Test on mobile (375x667)
- [ ] Verify layout adapts
- [ ] Check touch interactions

**Expected Result**: Responsive on all devices

#### Test Case 4.3: Animations
- [ ] Verify page transitions smooth
- [ ] Check card hover effects
- [ ] Verify loading animations
- [ ] Check Framer Motion effects

**Expected Result**: Smooth animations

### 5. Safety & Disclaimers

#### Test Case 5.1: Warning Banners
- [ ] Verify red warning on every page
- [ ] Check disclaimer text accurate
- [ ] Verify emergency guidance present
- [ ] Check "NOT diagnostic" messaging

**Expected Result**: Warnings prominent everywhere

#### Test Case 5.2: Medicine Warnings
- [ ] Check red borders on medicine cards
- [ ] Verify "NOT prescription" text
- [ ] Check self-medication warnings
- [ ] Verify educational disclaimers

**Expected Result**: Strong medicine warnings

#### Test Case 5.3: Doctor Consultation
- [ ] Verify platform links work
- [ ] Check non-referral disclaimer
- [ ] Verify urgency indicators
- [ ] Check external links open correctly

**Expected Result**: Consultation info clear

### 6. Error Handling

#### Test Case 6.1: Network Errors
- [ ] Disconnect internet
- [ ] Try uploading file
- [ ] Verify error message
- [ ] Reconnect and retry

**Expected Result**: Graceful error handling

#### Test Case 6.2: API Errors
- [ ] Use invalid API key
- [ ] Verify error message
- [ ] Check user-friendly text
- [ ] Verify no crash

**Expected Result**: User-friendly error messages

#### Test Case 6.3: Invalid Data
- [ ] Upload corrupted file
- [ ] Verify error handling
- [ ] Upload empty file
- [ ] Check validation

**Expected Result**: Validation prevents issues

### 7. Performance

#### Test Case 7.1: Load Times
- [ ] Measure home page load (< 2s)
- [ ] Measure dashboard load (< 3s)
- [ ] Measure report view load (< 2s)
- [ ] Check image loading

**Expected Result**: Fast load times

#### Test Case 7.2: AI Processing
- [ ] Time lab report analysis (< 30s)
- [ ] Time X-ray analysis (< 45s)
- [ ] Verify progress indicators
- [ ] Check timeout handling

**Expected Result**: Reasonable processing times

#### Test Case 7.3: Large Files
- [ ] Upload 9MB PDF
- [ ] Upload 9MB image
- [ ] Verify processing works
- [ ] Check memory usage

**Expected Result**: Handles large files

### 8. Data Persistence

#### Test Case 8.1: Report Storage
- [ ] Upload report
- [ ] Refresh page
- [ ] Navigate to "My Reports"
- [ ] Verify report appears
- [ ] Click to view
- [ ] Verify data persists

**Expected Result**: Data saved correctly

#### Test Case 8.2: Multiple Reports
- [ ] Upload 5 different reports
- [ ] Verify all appear in list
- [ ] Check sorting (newest first)
- [ ] Verify each opens correctly

**Expected Result**: Multiple reports managed

### 9. Security

#### Test Case 9.1: RLS Testing
- [ ] Create test user 1
- [ ] Upload report as user 1
- [ ] Switch to test user 2
- [ ] Verify user 2 can't see user 1's report
- [ ] Verify database isolation

**Expected Result**: Users isolated

#### Test Case 9.2: Input Sanitization
- [ ] Try SQL injection in file name
- [ ] Try XSS in text input
- [ ] Verify sanitization works
- [ ] Check no code execution

**Expected Result**: Inputs sanitized

#### Test Case 9.3: File Validation
- [ ] Try uploading .exe file
- [ ] Try uploading .php file
- [ ] Verify rejection
- [ ] Check MIME type validation

**Expected Result**: Only allowed file types

### 10. Accessibility

#### Test Case 10.1: Keyboard Navigation
- [ ] Tab through all interactive elements
- [ ] Verify focus indicators visible
- [ ] Test Enter/Space on buttons
- [ ] Check Escape closes modals

**Expected Result**: Fully keyboard accessible

#### Test Case 10.2: Screen Reader
- [ ] Test with NVDA/JAWS
- [ ] Verify alt text on images
- [ ] Check ARIA labels
- [ ] Verify semantic HTML

**Expected Result**: Screen reader friendly

#### Test Case 10.3: Color Contrast
- [ ] Check text contrast ratios
- [ ] Verify indicator visibility
- [ ] Test with color blindness simulator
- [ ] Check focus indicators

**Expected Result**: WCAG AA compliant

## Automated Testing

### Unit Tests (To Implement)

```typescript
// Example: utils.test.ts
describe('calculateIndicator', () => {
  it('returns green for normal values', () => {
    expect(calculateIndicator(15, 13, 17)).toBe('🟢')
  })
  
  it('returns yellow for slightly abnormal', () => {
    expect(calculateIndicator(18, 13, 17)).toBe('🟡')
  })
  
  it('returns red for significantly abnormal', () => {
    expect(calculateIndicator(25, 13, 17)).toBe('🔴')
  })
})

describe('generateHash', () => {
  it('generates consistent SHA-256 hash', async () => {
    const hash1 = await generateHash('test')
    const hash2 = await generateHash('test')
    expect(hash1).toBe(hash2)
  })
})
```

### Integration Tests (To Implement)

```typescript
// Example: upload.test.ts
describe('Lab Report Upload', () => {
  it('uploads and analyzes report', async () => {
    const file = new File(['test content'], 'test.txt')
    const result = await uploadReport(file, 'user-123')
    expect(result.processing_status).toBe('completed')
    expect(result.findings.length).toBeGreaterThan(0)
  })
})
```

### E2E Tests (To Implement)

```typescript
// Example: e2e.test.ts using Playwright
test('complete lab report flow', async ({ page }) => {
  await page.goto('/')
  await page.click('text=Upload Lab Report')
  await page.setInputFiles('input[type="file"]', 'test-report.pdf')
  await page.click('text=Analyze Report')
  await page.waitForSelector('text=completed')
  await expect(page).toHaveURL(/\/report\//)
})
```

## Test Data

### Sample Lab Report Text
```
COMPLETE BLOOD COUNT (CBC)
Patient: Test Patient
Date: 2026-02-08

Hemoglobin: 14.5 g/dL (Normal: 13.5-17.5)
WBC Count: 7.2 K/uL (Normal: 4.5-11.0)
Platelet Count: 250 K/uL (Normal: 150-400)
Glucose: 95 mg/dL (Normal: 70-100)
Cholesterol: 180 mg/dL (Normal: 125-200)
```

### Sample Abnormal Report
```
LIPID PANEL
Patient: Test Patient
Date: 2026-02-08

Total Cholesterol: 280 mg/dL (Normal: 125-200)
LDL: 180 mg/dL (Normal: <100)
HDL: 35 mg/dL (Normal: >40)
Triglycerides: 220 mg/dL (Normal: <150)
```

## Bug Reporting Template

```markdown
### Bug Report

**Title**: [Brief description]

**Severity**: Critical / High / Medium / Low

**Steps to Reproduce**:
1. Go to...
2. Click on...
3. See error

**Expected Behavior**:
[What should happen]

**Actual Behavior**:
[What actually happens]

**Screenshots**:
[If applicable]

**Environment**:
- Browser: Chrome 120
- OS: Windows 11
- Screen: 1920x1080

**Console Errors**:
```
[Paste console errors]
```

**Additional Context**:
[Any other relevant information]
```

## Performance Benchmarks

### Target Metrics
- **Page Load**: < 2 seconds
- **Time to Interactive**: < 3 seconds
- **Lab Report Analysis**: < 30 seconds
- **X-Ray Analysis**: < 45 seconds
- **API Response**: < 500ms
- **Database Query**: < 100ms

### Monitoring Tools
- Lighthouse for performance audits
- Chrome DevTools for profiling
- Network tab for API timing
- React DevTools for component profiling

## Security Testing

### Checklist
- [ ] SQL injection prevention
- [ ] XSS prevention
- [ ] CSRF protection
- [ ] File upload validation
- [ ] API authentication
- [ ] RLS enforcement
- [ ] Input sanitization
- [ ] Output encoding
- [ ] Secure headers
- [ ] HTTPS enforcement

## Regression Testing

After each deployment:
1. Run full manual test suite
2. Verify critical paths work
3. Check recent bug fixes
4. Test new features
5. Verify no breaking changes

## Test Coverage Goals

- Unit Tests: 80%+ coverage
- Integration Tests: Key workflows
- E2E Tests: Critical user paths
- Manual Tests: Full feature set

## Continuous Testing

### Pre-commit
- Run linter
- Type check
- Unit tests

### Pre-push
- Full test suite
- Build verification

### CI/CD Pipeline
- Automated tests
- Security scans
- Performance tests
- Deployment verification

---

**Last Updated**: 2026-02-08
