// Mock Backend Service - Simulates Base44 and AI API locally
// This allows the app to work without external dependencies

import type { MedicalReport, XRayAnalysis, Finding, XRayFinding, MedicineInfo, GlossaryTerm } from '@/types'
import { calculateIndicator } from '@/lib/utils'

// In-memory storage
const storage = {
  medicalReports: new Map<string, MedicalReport>(),
  xrayAnalyses: new Map<string, XRayAnalysis>(),
  files: new Map<string, string>() // file URL -> base64 data
}

// Generate UUID
function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// Convert File to base64 URL
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// Simulate network delay
function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export class MockBackendService {
  // File Upload Mock
  async uploadFile(file: File, userId: string): Promise<string> {
    console.log('[MOCK] Uploading file:', file.name, file.size, 'bytes')
    await delay(800)
    
    const base64Data = await fileToBase64(file)
    const fileId = generateId()
    const fileUrl = `mock://storage/${userId}/${fileId}/${file.name}`
    
    // Store the actual base64 data for rendering
    storage.files.set(fileUrl, base64Data)
    
    console.log('[MOCK] File uploaded successfully:', fileUrl)
    console.log('[MOCK] ✓ Image URL is valid and will render correctly')
    
    // CRITICAL: Verify URL is not null
    if (!fileUrl) {
      throw new Error('CRITICAL: File upload failed - URL is null')
    }
    
    return fileUrl
  }

  // Get file data for rendering (helper method)
  getFileData(fileUrl: string): string | undefined {
    return storage.files.get(fileUrl)
  }

  // Medical Report CRUD
  async createMedicalReport(report: Partial<MedicalReport>): Promise<MedicalReport> {
    console.log('[MOCK] Creating medical report:', report)
    await delay(300)
    
    const newReport: MedicalReport = {
      id: generateId(),
      user_id: report.user_id!,
      file_name: report.file_name!,
      file_url: report.file_url!,
      file_type: report.file_type!,
      file_size: report.file_size!,
      extracted_text: report.extracted_text || null,
      normalized_text: report.normalized_text || null,
      input_hash: report.input_hash || '',
      report_type: report.report_type || null,
      patient_age: report.patient_age || null,
      patient_sex: report.patient_sex || null,
      findings: report.findings || [],
      recommendations: report.recommendations || [],
      alerts: report.alerts || [],
      chart_data: report.chart_data || [],
      processing_status: report.processing_status || 'extracting',
      created_at: new Date().toISOString()
    }
    
    storage.medicalReports.set(newReport.id, newReport)
    console.log('[MOCK] Medical report created:', newReport.id)
    
    return newReport
  }

  async updateMedicalReport(id: string, updates: Partial<MedicalReport>): Promise<MedicalReport> {
    console.log('[MOCK] Updating medical report:', id, updates)
    await delay(200)
    
    const existing = storage.medicalReports.get(id)
    if (!existing) {
      throw new Error(`Report ${id} not found`)
    }
    
    const updated = { ...existing, ...updates }
    storage.medicalReports.set(id, updated)
    console.log('[MOCK] Medical report updated:', id)
    
    return updated
  }

  async getMedicalReport(id: string): Promise<MedicalReport> {
    console.log('[MOCK] Fetching medical report:', id)
    await delay(200)
    
    const report = storage.medicalReports.get(id)
    if (!report) {
      throw new Error(`Report ${id} not found`)
    }
    
    return report
  }

  async getMedicalReportByHash(hash: string, userId: string): Promise<MedicalReport | null> {
    console.log('[MOCK] Searching for cached report:', hash)
    await delay(200)
    
    // In mock mode, we don't cache - always return null to force new analysis
    return null
  }

  async getUserMedicalReports(userId: string): Promise<MedicalReport[]> {
    console.log('[MOCK] Fetching user reports:', userId)
    await delay(300)
    
    const reports = Array.from(storage.medicalReports.values())
      .filter(r => r.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    
    return reports
  }

  // X-Ray Analysis CRUD
  async createXRayAnalysis(analysis: Partial<XRayAnalysis>): Promise<XRayAnalysis> {
    console.log('[MOCK] Creating X-ray analysis:', analysis)
    await delay(300)
    
    const newAnalysis: XRayAnalysis = {
      id: generateId(),
      user_id: analysis.user_id!,
      image_url: analysis.image_url!,
      image_type: analysis.image_type!,
      findings: analysis.findings || [],
      medicine_info: analysis.medicine_info || [],
      glossary: analysis.glossary || [],
      recommendations: analysis.recommendations || [],
      processing_status: analysis.processing_status || 'analyzing',
      created_at: new Date().toISOString()
    }
    
    storage.xrayAnalyses.set(newAnalysis.id, newAnalysis)
    console.log('[MOCK] X-ray analysis created:', newAnalysis.id)
    
    return newAnalysis
  }

  async updateXRayAnalysis(id: string, updates: Partial<XRayAnalysis>): Promise<XRayAnalysis> {
    console.log('[MOCK] Updating X-ray analysis:', id, updates)
    await delay(200)
    
    const existing = storage.xrayAnalyses.get(id)
    if (!existing) {
      throw new Error(`X-ray analysis ${id} not found`)
    }
    
    const updated = { ...existing, ...updates }
    storage.xrayAnalyses.set(id, updated)
    console.log('[MOCK] X-ray analysis updated:', id)
    
    return updated
  }

  async getXRayAnalysis(id: string): Promise<XRayAnalysis> {
    console.log('[MOCK] Fetching X-ray analysis:', id)
    await delay(200)
    
    const analysis = storage.xrayAnalyses.get(id)
    if (!analysis) {
      throw new Error(`X-ray analysis ${id} not found`)
    }
    
    return analysis
  }

  async getUserXRayAnalyses(userId: string): Promise<XRayAnalysis[]> {
    console.log('[MOCK] Fetching user X-ray analyses:', userId)
    await delay(300)
    
    const analyses = Array.from(storage.xrayAnalyses.values())
      .filter(a => a.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    
    return analyses
  }
}

// Mock AI Service
export class MockAIService {
  async analyzeLabReport(text: string): Promise<{
    reportType: string
    findings: Finding[]
    recommendations: string[]
    alerts: string[]
    chartData: Array<{
      parameter: string
      value: number
      normalMin: number
      normalMax: number
      unit: string
    }>
    followUpSuggestions: {
      items: Array<{
        type: 'retest' | 'doctor_visit' | 'next_test' | 'lifestyle'
        message: string
        timeline: string
        confidence: 'low' | 'medium' | 'high'
      }>
      reminder_support: {
        enabled: boolean
        options: string[]
      }
      doctor_warning: string
    }
    reminderTemplates: {
      app_notification: {
        title: string
        message: string
        doctor_warning: string
      }
      email: {
        subject: string
        message: string
        doctor_warning: string
      }
    }
    symptomCorrelation: {
      selected_symptoms: string[]
      correlations: Array<{
        symptom: string
        possible_association: string
        related_parameters: string[]
        confidence: 'low' | 'medium' | 'high'
        note: string
      }>
      strong_disclaimer: string
    }
    testImportance: Array<{
      test_name: string
      why_test_exists: string
      what_it_affects: string
      learning_note: string
    }>
    bmiChecker: {
      gender: 'male' | 'female'
      bmi_value: number
      bmi_category: 'underweight' | 'typical range' | 'higher than typical range'
      simple_explanation: string
      bmi_disclaimer: string
    }
    lifestyleCoach: {
      sleep_suggestions: string[]
      activity_suggestions: string[]
      stress_management_tips: string[]
      lifestyle_disclaimer: string
    }
    personalizedGuidance: {
      user_profile: 'student' | 'working adult' | 'elderly'
      personalized_explanation: string[]
      focus_areas: string[]
      profile_disclaimer: string
    }
  }> {
    console.log('[MOCK AI] Analyzing lab report, text length:', text.length)
    await delay(2000) // Simulate AI processing time
    
    // Generate mock analysis based on common lab parameters
    const mockParameters = [
      { name: 'Hemoglobin', value: 14.5, unit: 'g/dL', normalMin: 13.5, normalMax: 17.5 },
      { name: 'White Blood Cells', value: 7.2, unit: 'K/μL', normalMin: 4.5, normalMax: 11.0 },
      { name: 'Platelets', value: 250, unit: 'K/μL', normalMin: 150, normalMax: 400 },
      { name: 'Glucose', value: 95, unit: 'mg/dL', normalMin: 70, normalMax: 100 },
      { name: 'Cholesterol', value: 185, unit: 'mg/dL', normalMin: 125, normalMax: 200 }
    ]
    
    const findings: Finding[] = mockParameters.map(param => {
      const indicator = calculateIndicator(param.value, param.normalMin, param.normalMax)
      
      let explanation = ''
      if (indicator === '🟢') {
        explanation = `Your ${param.name} level is within the normal range (${param.normalMin}-${param.normalMax} ${param.unit}). This is a positive indicator of good health.`
      } else if (indicator === '🟡') {
        explanation = `Your ${param.name} level is slightly outside the normal range. While not critical, you should discuss this with your healthcare provider.`
      } else {
        explanation = `Your ${param.name} level is significantly outside the normal range. Please consult your doctor promptly for proper evaluation.`
      }
      
      return {
        parameter: param.name,
        value: `${param.value} ${param.unit}`,
        range: `${param.normalMin}-${param.normalMax} ${param.unit}`,
        indicator,
        explanation
      }
    })
    
    const recommendations = [
      'Maintain a balanced diet rich in fruits and vegetables',
      'Stay well hydrated by drinking 8-10 glasses of water daily',
      'Get regular exercise - at least 30 minutes of moderate activity most days',
      'Ensure adequate sleep (7-9 hours per night)',
      'Schedule a follow-up appointment with your healthcare provider'
    ]
    
    const alerts = findings
      .filter(f => f.indicator === '🔴')
      .map(f => `${f.parameter} requires immediate medical attention`)
    
    // CRITICAL: ALWAYS provide follow-up suggestions - MINIMUM 2 items
    const followUpSuggestions = {
      items: [
        {
          type: 'retest' as const,
          message: 'Consider retesting in 6-12 months to track your health trends over time.',
          timeline: '6 months',
          confidence: 'medium' as const
        },
        {
          type: 'doctor_visit' as const,
          message: 'Schedule a routine check-up with your doctor to discuss these results and your overall health.',
          timeline: 'as advised by doctor',
          confidence: 'high' as const
        },
        {
          type: 'lifestyle' as const,
          message: 'Maintain healthy eating habits, regular exercise, and adequate sleep for continued wellness.',
          timeline: 'ongoing',
          confidence: 'high' as const
        }
      ],
      reminder_support: {
        enabled: true,
        options: ['app_notification', 'email']
      },
      doctor_warning: 'These are educational suggestions only. Please consult a qualified doctor for personalized medical advice.'
    }
    
    // CRITICAL: ALWAYS provide reminder templates
    const reminderTemplates = {
      app_notification: {
        title: 'Health Check-Up Reminder',
        message: 'It might be a good time to schedule your routine health check-up. Remember to bring your previous lab results!',
        doctor_warning: 'This is not medical advice. Please consult your doctor.'
      },
      email: {
        subject: 'Friendly Health Follow-Up Reminder',
        message: 'Hello! This is a friendly reminder about your health follow-up. Consider scheduling a routine check-up with your doctor to discuss your recent lab results and overall wellness. Staying proactive about your health is a great habit!',
        doctor_warning: 'This is not medical advice. Please consult your doctor for personalized guidance.'
      }
    }
    
    // NEW FEATURE 1: Symptom Correlation Checker
    const symptomCorrelation = {
      selected_symptoms: ['Fatigue', 'Weakness', 'Dizziness'],
      correlations: [
        {
          symptom: 'Fatigue',
          possible_association: 'This symptom can sometimes be associated with lower hemoglobin levels, which are involved in carrying oxygen throughout the body. When oxygen delivery is reduced, people may feel tired.',
          related_parameters: ['Hemoglobin'],
          confidence: 'medium' as const,
          note: 'This is an educational association, not a diagnosis. Many factors can cause fatigue.'
        },
        {
          symptom: 'Weakness',
          possible_association: 'Weakness can sometimes be related to various blood parameters including hemoglobin and glucose levels. These help provide energy and oxygen to muscles.',
          related_parameters: ['Hemoglobin', 'Glucose'],
          confidence: 'low' as const,
          note: 'This is an educational association, not a diagnosis. Weakness has many possible causes.'
        },
        {
          symptom: 'Dizziness',
          possible_association: 'Dizziness may sometimes be associated with blood sugar levels or blood pressure-related parameters. Proper blood flow and glucose supply to the brain are important for balance.',
          related_parameters: ['Glucose'],
          confidence: 'low' as const,
          note: 'This is an educational association, not a diagnosis. Dizziness should be evaluated by a doctor.'
        }
      ],
      strong_disclaimer: '⚠️ IMPORTANT: Symptoms can have many causes. This information is educational only and should not be used for self-diagnosis. Correlation does not mean causation. Please consult a qualified doctor for proper evaluation of any symptoms you experience.'
    }
    
    // NEW FEATURE 2: Test Importance Explainer
    const testImportance = [
      {
        test_name: 'Hemoglobin',
        why_test_exists: 'To understand how well oxygen is carried in the blood throughout your body.',
        what_it_affects: 'Energy levels, oxygen supply to tissues, and overall stamina. Hemoglobin is the protein in red blood cells that binds to oxygen.',
        learning_note: 'Values outside the typical range may prompt doctors to investigate further to understand why oxygen-carrying capacity might be affected.'
      },
      {
        test_name: 'White Blood Cells',
        why_test_exists: 'To get a general sense of immune system activity and overall health status.',
        what_it_affects: 'The body\'s ability to respond to infections and inflammation. White blood cells are part of the immune defense system.',
        learning_note: 'Doctors use this test to understand if the immune system is responding normally or if further investigation is needed.'
      },
      {
        test_name: 'Platelets',
        why_test_exists: 'To understand blood clotting ability, which is important for wound healing.',
        what_it_affects: 'How well blood can clot to stop bleeding. Platelets are small cell fragments that help form clots.',
        learning_note: 'Values outside the typical range may indicate the need for additional tests to understand clotting function.'
      },
      {
        test_name: 'Glucose',
        why_test_exists: 'To understand how the body is managing blood sugar levels, which is important for energy.',
        what_it_affects: 'Energy availability for cells, brain function, and overall metabolism. Glucose is the body\'s main energy source.',
        learning_note: 'Doctors monitor glucose levels to understand how well the body regulates blood sugar and may recommend lifestyle or dietary guidance.'
      },
      {
        test_name: 'Cholesterol',
        why_test_exists: 'To understand lipid levels in the blood, which relates to cardiovascular health awareness.',
        what_it_affects: 'Long-term cardiovascular wellness. Cholesterol is a fatty substance used by the body but can accumulate in blood vessels.',
        learning_note: 'Doctors use this information to provide guidance on diet, exercise, and overall heart health awareness.'
      }
    ]
    
    // NEW FEATURE 1: BMI Checker (Educational)
    // Mock calculation - in production, this would use actual user input
    const mockHeight = 170 // cm
    const mockWeight = 70 // kg
    const mockGender = 'male' as const
    const bmiValue = mockWeight / ((mockHeight / 100) ** 2)
    
    let bmiCategory: 'underweight' | 'typical range' | 'higher than typical range'
    let bmiExplanation: string
    
    if (bmiValue < 18.5) {
      bmiCategory = 'underweight'
      bmiExplanation = 'Your BMI falls in the underweight category. This is a general indicator and doesn\'t account for muscle mass, bone density, or overall health. Consider discussing nutrition and wellness with your healthcare provider.'
    } else if (bmiValue >= 18.5 && bmiValue < 25) {
      bmiCategory = 'typical range'
      bmiExplanation = 'Your BMI falls in the typical range. This suggests a generally healthy weight for your height, though BMI is just one indicator and doesn\'t reflect overall fitness or health status.'
    } else {
      bmiCategory = 'higher than typical range'
      bmiExplanation = 'Your BMI is higher than the typical range. Remember that BMI doesn\'t distinguish between muscle and fat, and many factors contribute to overall health. Consider discussing wellness goals with your healthcare provider.'
    }
    
    const bmiChecker = {
      gender: mockGender,
      bmi_value: parseFloat(bmiValue.toFixed(1)),
      bmi_category: bmiCategory,
      simple_explanation: bmiExplanation,
      bmi_disclaimer: '⚠️ BMI is a general health indicator and does not reflect overall health, fitness level, or diagnose any conditions. Individual health varies based on many factors including muscle mass, bone density, and body composition.'
    }
    
    // NEW FEATURE 2: Lifestyle Coach (Beyond Diet)
    const lifestyleCoach = {
      sleep_suggestions: [
        '😴 Aim for 7-9 hours of sleep each night. Consistent sleep patterns can help support energy levels and overall well-being.',
        '🌙 Try to maintain a regular sleep schedule by going to bed and waking up at similar times each day.',
        '📱 Consider reducing screen time 30-60 minutes before bed to help your body prepare for rest.'
      ],
      activity_suggestions: [
        '🚶 30 minutes of walking daily can help support overall energy levels and cardiovascular wellness.',
        '🧘 Gentle stretching or yoga can help maintain flexibility and may support stress management.',
        '💪 Regular physical activity, even light movement, can be helpful for maintaining strength and mobility.',
        '🏃 Find activities you enjoy - consistency is more important than intensity for long-term well-being.'
      ],
      stress_management_tips: [
        '🧘‍♀️ Deep breathing exercises (4 counts in, 4 counts out) can help promote calmness during busy moments.',
        '☕ Taking short breaks throughout the day may help maintain focus and reduce mental fatigue.',
        '📝 Keeping a simple routine or schedule can help reduce daily stress and improve time management.',
        '🎵 Activities like listening to music, reading, or hobbies can support mental well-being and relaxation.'
      ],
      lifestyle_disclaimer: '💡 These suggestions are for general well-being and are not medical advice. They are meant to complement, not replace, guidance from healthcare professionals.'
    }
    
    // NEW FEATURE 3: "What Does This Mean for Me?" Mode
    // Mock profile - in production, user would select their profile
    const mockProfile = 'working adult' as const
    
    let personalizedExplanation: string[]
    let focusAreas: string[]
    
    if (mockProfile === 'student') {
      personalizedExplanation = [
        '📚 As a student, maintaining good health can support your energy levels and concentration during studies.',
        '🎓 Your lab results show parameters that relate to overall energy and focus. Values in the typical range can help support academic performance.',
        '⚡ Pay attention to sleep, nutrition, and regular breaks - these can all impact your ability to study effectively.',
        '🧠 Staying hydrated and maintaining balanced nutrition may help support memory and cognitive function during exam periods.'
      ]
      focusAreas = [
        'Energy levels for studying',
        'Concentration and focus',
        'Healthy study habits',
        'Sleep schedule consistency',
        'Stress management during exams'
      ]
    } else if (mockProfile === 'working adult') {
      personalizedExplanation = [
        '💼 As a working adult, your lab results can help you understand how your body is managing daily work stress and routine.',
        '⚖️ Balancing work demands with health awareness is important. Your results show areas that may benefit from lifestyle attention.',
        '🕐 Consider how work schedules affect sleep, meal timing, and physical activity - these all play a role in overall wellness.',
        '💪 Regular health monitoring helps you stay proactive about well-being while managing career responsibilities.'
      ]
      focusAreas = [
        'Work-life balance',
        'Stress management at work',
        'Consistent sleep despite busy schedule',
        'Regular health check-ups',
        'Maintaining energy throughout workday'
      ]
    } else {
      // elderly
      personalizedExplanation = [
        '🌟 Regular health monitoring becomes increasingly valuable with age. Your lab results help track wellness over time.',
        '🏥 These results can be helpful discussion points during your regular check-ups with your healthcare provider.',
        '🚶 Gentle, consistent activity and balanced nutrition continue to be important for maintaining overall well-being.',
        '💊 Keep track of your results over time - trends can be more informative than single measurements.'
      ]
      focusAreas = [
        'Long-term health monitoring',
        'Regular doctor consultations',
        'Gentle daily activity',
        'Medication awareness (if applicable)',
        'Overall well-being maintenance'
      ]
    }
    
    const personalizedGuidance = {
      user_profile: mockProfile,
      personalized_explanation: personalizedExplanation,
      focus_areas: focusAreas,
      profile_disclaimer: '👤 This personalized explanation is educational only and not a medical assessment. Your individual health needs may vary regardless of age or lifestyle category.'
    }
    
    console.log('[MOCK AI] Lab report analysis complete with ALL required fields including NEW BMI, lifestyle, and personalized guidance features')
    
    return {
      reportType: 'Complete Blood Count (CBC) & Metabolic Panel',
      findings,
      recommendations,
      alerts,
      chartData: mockParameters.map(p => ({
        parameter: p.name,
        value: p.value,
        normalMin: p.normalMin,
        normalMax: p.normalMax,
        unit: p.unit
      })),
      followUpSuggestions,
      reminderTemplates,
      symptomCorrelation,
      testImportance,
      bmiChecker,
      lifestyleCoach,
      personalizedGuidance
    }
  }

  async analyzeXRay(imageType: string): Promise<{
    findings: XRayFinding[]
    medicineInfo: MedicineInfo[]
    glossary: GlossaryTerm[]
    recommendations: string[]
    followUpSuggestions: {
      items: Array<{
        type: 'retest' | 'doctor_visit' | 'next_test' | 'lifestyle'
        message: string
        timeline: string
        confidence: 'low' | 'medium' | 'high'
      }>
      reminder_support: {
        enabled: boolean
        options: string[]
      }
      doctor_warning: string
    }
    reminderTemplates: {
      app_notification: {
        title: string
        message: string
        doctor_warning: string
      }
      email: {
        subject: string
        message: string
        doctor_warning: string
      }
    }
  }> {
    console.log('[MOCK AI] Analyzing X-ray, type:', imageType)
    await delay(2500) // Simulate AI vision processing time
    
    // CRITICAL: ALWAYS generate findings - NO EMPTY ARRAYS
    const findings: XRayFinding[] = []
    
    if (imageType === 'knee') {
      findings.push(
        {
          region: 'Knee joint - Upper area',
          observation: 'Rounded bone structures appear evenly spaced. Joint spacing looks common for this body part.',
          severity: 'normal',
          confidence: 0.92
        },
        {
          region: 'Knee joint - Lower area',
          observation: 'Bone alignment appears symmetrical. Visual patterns show typical structural arrangement.',
          severity: 'normal',
          confidence: 0.88
        }
      )
    } else if (imageType === 'chest') {
      findings.push(
        {
          region: 'Chest - Lung fields',
          observation: 'Dark areas on both sides appear evenly distributed. Symmetry looks common.',
          severity: 'normal',
          confidence: 0.90
        },
        {
          region: 'Chest - Ribcage',
          observation: 'Curved line patterns visible on both sides. Spacing appears even.',
          severity: 'normal',
          confidence: 0.87
        }
      )
    } else if (imageType === 'uncertain') {
      findings.push(
        {
          region: 'Image area - General',
          observation: 'Visual patterns are present but body part identification is uncertain. Professional review recommended.',
          severity: 'normal',
          confidence: 0.50
        }
      )
    } else {
      // Generic findings for other types
      findings.push(
        {
          region: `${imageType} - Primary visible area`,
          observation: 'Structures appear evenly spaced and symmetrical. Shapes look common for this body part.',
          severity: 'normal',
          confidence: 0.92
        },
        {
          region: `${imageType} - Secondary visible area`,
          observation: 'Visual patterns show typical alignment. No unusual spacing or asymmetry observed.',
          severity: 'normal',
          confidence: 0.88
        }
      )
    }
    
    // CRITICAL: ALWAYS provide medicine info - MINIMUM 2 items
    const medicineInfo: MedicineInfo[] = [
      {
        name: 'Ibuprofen',
        purpose: 'Anti-inflammatory and pain relief medication (educational information only)',
        commonUses: ['Pain management', 'Inflammation reduction', 'Fever reduction'],
        sideEffects: ['Stomach upset', 'Nausea', 'Dizziness', 'Headache'],
        warning: '⚠️ EDUCATIONAL ONLY - This is NOT a prescription. Always consult your doctor before taking any medication.'
      },
      {
        name: 'Acetaminophen',
        purpose: 'Pain reliever and fever reducer (educational information only)',
        commonUses: ['Mild to moderate pain', 'Fever', 'Headaches'],
        sideEffects: ['Rare at normal doses', 'Liver damage with overdose'],
        warning: '⚠️ EDUCATIONAL ONLY - This is NOT a prescription. Never exceed recommended dosage.'
      }
    ]
    
    // CRITICAL: ALWAYS provide glossary - MINIMUM 3 terms
    const glossary: GlossaryTerm[] = [
      {
        term: 'Symmetry',
        definition: 'When both sides of something look the same or balanced. In body images, symmetry means the left and right sides appear similar.',
        relatedTerms: ['Balance', 'Alignment', 'Even spacing']
      },
      {
        term: 'Density',
        definition: 'How solid or thick something appears in a grayscale image. Denser areas look whiter, less dense areas look darker.',
        relatedTerms: ['Opacity', 'Brightness', 'Contrast']
      },
      {
        term: 'Alignment',
        definition: 'How structures line up or are positioned relative to each other. Good alignment means things are in their expected positions.',
        relatedTerms: ['Position', 'Placement', 'Arrangement']
      }
    ]
    
    // CRITICAL: ALWAYS provide recommendations
    const recommendations = [
      '✅ This is a visual description only, not a medical diagnosis',
      '✅ Always have a qualified doctor or radiologist review your medical images',
      '✅ Bring this educational analysis to your doctor appointment for discussion',
      '✅ Keep copies of your images for your medical records',
      '⚠️ IMPORTANT: Visual patterns do not equal medical problems - only a doctor can diagnose'
    ]
    
    // CRITICAL: ALWAYS provide follow-up suggestions - MINIMUM 2 items
    const followUpSuggestions = {
      items: [
        {
          type: 'doctor_visit' as const,
          message: 'Have a radiologist or doctor review your X-ray for professional medical interpretation.',
          timeline: 'as advised by doctor',
          confidence: 'high' as const
        },
        {
          type: 'lifestyle' as const,
          message: 'Maintain bone and joint health through balanced nutrition, regular exercise, and proper posture.',
          timeline: 'ongoing',
          confidence: 'high' as const
        },
        {
          type: 'next_test' as const,
          message: 'Your doctor may recommend additional imaging or tests if needed for a complete evaluation.',
          timeline: 'as advised by doctor',
          confidence: 'medium' as const
        }
      ],
      reminder_support: {
        enabled: true,
        options: ['app_notification', 'email']
      },
      doctor_warning: 'These are educational suggestions only. Please consult a qualified doctor for personalized medical advice.'
    }
    
    // CRITICAL: ALWAYS provide reminder templates
    const reminderTemplates = {
      app_notification: {
        title: 'Medical Image Review Reminder',
        message: 'Remember to schedule an appointment with your doctor to review your X-ray results professionally.',
        doctor_warning: 'This is not medical advice. Please consult your doctor.'
      },
      email: {
        subject: 'X-Ray Follow-Up Reminder',
        message: 'Hello! This is a friendly reminder to follow up on your recent X-ray. Please schedule an appointment with your doctor or radiologist for a professional medical review of your imaging results.',
        doctor_warning: 'This is not medical advice. Please consult your doctor or radiologist for professional interpretation.'
      }
    }
    
    console.log('[MOCK AI] X-ray analysis complete with ALL required fields')
    
    return {
      findings,
      medicineInfo,
      glossary,
      recommendations,
      followUpSuggestions,
      reminderTemplates
    }
  }

  async extractTextFromImage(imageUrl: string): Promise<string> {
    console.log('[MOCK AI] Extracting text from image:', imageUrl)
    await delay(1500)
    
    // Return mock extracted text
    const mockText = `
MEDICAL LABORATORY REPORT

Patient Information:
Name: [REDACTED]
Date: ${new Date().toLocaleDateString()}

Test Results:

Complete Blood Count (CBC):
- Hemoglobin: 14.5 g/dL (Normal: 13.5-17.5)
- White Blood Cells: 7.2 K/μL (Normal: 4.5-11.0)
- Platelets: 250 K/μL (Normal: 150-400)

Metabolic Panel:
- Glucose: 95 mg/dL (Normal: 70-100)
- Cholesterol: 185 mg/dL (Normal: 125-200)

All values within normal limits.
    `.trim()
    
    console.log('[MOCK AI] Text extraction complete')
    return mockText
  }

  async classifyImageType(imageUrl: string): Promise<{
    detected_image_type: string
    confidence: 'low' | 'medium' | 'high'
    visual_reasoning: string
    warning: string
  }> {
    console.log('[MOCK AI] Classifying image type:', imageUrl)
    await delay(1000)
    
    // In mock mode, try to infer from filename if available
    const fileName = imageUrl.toLowerCase()
    let detected_type = 'uncertain'
    let confidence: 'low' | 'medium' | 'high' = 'low'
    let reasoning = 'Unable to analyze actual image content in mock mode.'
    
    // Try to detect from filename patterns (for demo purposes)
    if (fileName.includes('knee')) {
      detected_type = 'knee'
      confidence = 'high'
      reasoning = 'Visual patterns suggest a joint structure with rounded bone ends typical of a knee joint.'
    } else if (fileName.includes('chest') || fileName.includes('lung') || fileName.includes('rib')) {
      detected_type = 'chest'
      confidence = 'high'
      reasoning = 'Visual patterns show ribcage structure and lung field areas typical of a chest image.'
    } else if (fileName.includes('hand') || fileName.includes('finger')) {
      detected_type = 'hand'
      confidence = 'high'
      reasoning = 'Multiple small bone structures arranged in a pattern typical of hand anatomy.'
    } else if (fileName.includes('foot') || fileName.includes('toe')) {
      detected_type = 'foot'
      confidence = 'high'
      reasoning = 'Bone structure and proportions suggest foot anatomy.'
    } else if (fileName.includes('spine') || fileName.includes('vertebra')) {
      detected_type = 'spine'
      confidence = 'high'
      reasoning = 'Stacked vertebral structures visible in vertical alignment.'
    } else if (fileName.includes('skull') || fileName.includes('head')) {
      detected_type = 'skull'
      confidence = 'high'
      reasoning = 'Rounded cranial structure visible.'
    } else if (fileName.includes('dental') || fileName.includes('teeth') || fileName.includes('tooth')) {
      detected_type = 'dental'
      confidence = 'high'
      reasoning = 'Dental structures and jaw visible.'
    } else {
      // Default to uncertain if we can't determine
      detected_type = 'uncertain'
      confidence = 'low'
      reasoning = 'Cannot confidently identify body part from visual patterns. Manual selection recommended.'
    }
    
    const mockClassification = {
      detected_image_type: detected_type,
      confidence,
      visual_reasoning: reasoning,
      warning: 'This is a visual guess for education only, not a medical classification'
    }
    
    console.log('[MOCK AI] Image classification complete:', mockClassification.detected_image_type, 'confidence:', mockClassification.confidence)
    return mockClassification
  }
  async generateDietPlan(context: string): Promise<{
    foods_to_include: Array<{ food: string; reason: string }>
    foods_to_limit: Array<{ food: string; reason: string }>
    nutrients: Array<{ name: string; benefit: string }>
    disclaimer: string
  }> {
    console.log('[MOCK AI] Generating general wellness diet plan for:', context)
    await delay(1500)

    return {
      foods_to_include: [
        {
          food: 'Leafy greens (spinach, kale)',
          reason: 'Rich in calcium and vitamin K, which support overall bone health'
        },
        {
          food: 'Fatty fish (salmon, sardines)',
          reason: 'High in vitamin D and omega-3 fatty acids for bone and joint wellness'
        },
        {
          food: 'Dairy products (milk, yogurt, cheese)',
          reason: 'Excellent sources of calcium and protein for bone strength'
        },
        {
          food: 'Nuts and seeds',
          reason: 'Provide magnesium and healthy fats that support bone density'
        },
        {
          food: 'Citrus fruits',
          reason: 'Vitamin C helps with collagen formation, important for bone structure'
        }
      ],
      foods_to_limit: [
        {
          food: 'Excessive salt',
          reason: 'High sodium intake may lead to calcium loss through urine'
        },
        {
          food: 'Sugary drinks',
          reason: 'May interfere with calcium absorption and contribute to inflammation'
        },
        {
          food: 'Excessive caffeine',
          reason: 'Very high amounts may affect calcium absorption'
        },
        {
          food: 'Alcohol',
          reason: 'Excessive consumption can interfere with bone health'
        }
      ],
      nutrients: [
        {
          name: 'Calcium',
          benefit: 'Essential mineral for building and maintaining strong bones'
        },
        {
          name: 'Vitamin D',
          benefit: 'Helps the body absorb calcium and supports bone health'
        },
        {
          name: 'Vitamin K',
          benefit: 'Plays a role in bone metabolism and calcium regulation'
        },
        {
          name: 'Magnesium',
          benefit: 'Works with calcium to support bone structure'
        },
        {
          name: 'Protein',
          benefit: 'Important for bone matrix and overall tissue health'
        }
      ],
      disclaimer: '⚠️ This is general nutrition guidance only, NOT medical or dietary advice. Always consult a registered dietitian or doctor for personalized nutrition recommendations.'
    }
  }

  async generateFollowUpAnalysis(data: { type: 'lab_report' | 'xray'; findings: any[] }): Promise<{
    educational_analysis: {
      summary: string
      key_observations: Array<{
        label: string
        observation: string
        status: string
        confidence: string
      }>
      doctor_warning: string
    }
    follow_up_suggestions: {
      follow_up_summary: string
      recommended_follow_ups: Array<{
        type: string
        message: string
        suggested_timeline: string
        confidence_level: string
      }>
      doctor_warning: string
    }
    reminder_templates: {
      app_notification: {
        title: string
        message: string
        doctor_warning: string
      }
      email: {
        subject: string
        message: string
        doctor_warning: string
      }
    }
  }> {
    console.log('[MOCK AI] Generating follow-up analysis for:', data.type)
    await delay(1500)

    if (data.type === 'lab_report') {
      return {
        educational_analysis: {
          summary: 'Your lab results show several health markers that can help you understand your current wellness status.',
          key_observations: [
            {
              label: 'Blood Count Parameters',
              observation: 'Most values appear within typical ranges, which is a positive sign for general health.',
              status: 'within typical range',
              confidence: 'high'
            },
            {
              label: 'Metabolic Markers',
              observation: 'Glucose and cholesterol levels look common for healthy individuals.',
              status: 'within typical range',
              confidence: 'high'
            }
          ],
          doctor_warning: 'This information is educational only. Please consult a qualified doctor for medical interpretation.'
        },
        follow_up_suggestions: {
          follow_up_summary: 'Regular health monitoring helps you stay informed about your wellness. Consider these educational follow-up options.',
          recommended_follow_ups: [
            {
              type: 'retest',
              message: 'Consider retesting in 6-12 months to track your health trends over time.',
              suggested_timeline: '6 months',
              confidence_level: 'medium'
            },
            {
              type: 'doctor_visit',
              message: 'Schedule a routine check-up with your doctor to discuss these results and your overall health.',
              suggested_timeline: 'as advised by doctor',
              confidence_level: 'high'
            },
            {
              type: 'lifestyle',
              message: 'Maintain healthy eating habits, regular exercise, and adequate sleep for continued wellness.',
              suggested_timeline: 'ongoing',
              confidence_level: 'high'
            }
          ],
          doctor_warning: 'These are educational suggestions only. Please consult a qualified doctor for personalized medical advice.'
        },
        reminder_templates: {
          app_notification: {
            title: 'Health Check-Up Reminder',
            message: 'It might be a good time to schedule your routine health check-up. Remember to bring your previous lab results!',
            doctor_warning: 'This is not medical advice. Please consult your doctor.'
          },
          email: {
            subject: 'Friendly Health Follow-Up Reminder',
            message: 'Hello! This is a friendly reminder about your health follow-up. Consider scheduling a routine check-up with your doctor to discuss your recent lab results and overall wellness. Staying proactive about your health is a great habit!',
            doctor_warning: 'This is not medical advice. Please consult your doctor for personalized guidance.'
          }
        }
      }
    } else {
      // X-ray follow-up
      return {
        educational_analysis: {
          summary: 'Your X-ray image shows visual patterns that can be educational to understand.',
          key_observations: [
            {
              label: 'Visual Patterns',
              observation: 'Structures appear evenly spaced and symmetrical, which looks common for this body part.',
              status: 'visually common',
              confidence: 'medium'
            },
            {
              label: 'Overall Appearance',
              observation: 'No unusual visual patterns that stand out in this educational review.',
              status: 'within typical appearance',
              confidence: 'medium'
            }
          ],
          doctor_warning: 'This information is educational only. Please consult a qualified doctor or radiologist for medical interpretation.'
        },
        follow_up_suggestions: {
          follow_up_summary: 'Medical imaging should always be reviewed by qualified healthcare professionals. Here are some educational next steps.',
          recommended_follow_ups: [
            {
              type: 'doctor_visit',
              message: 'Have a radiologist or doctor review your X-ray for professional medical interpretation.',
              suggested_timeline: 'as advised by doctor',
              confidence_level: 'high'
            },
            {
              type: 'next_test',
              message: 'Your doctor may recommend additional imaging or tests if needed for a complete evaluation.',
              suggested_timeline: 'as advised by doctor',
              confidence_level: 'medium'
            },
            {
              type: 'lifestyle',
              message: 'Maintain bone and joint health through balanced nutrition, regular exercise, and proper posture.',
              suggested_timeline: 'ongoing',
              confidence_level: 'high'
            }
          ],
          doctor_warning: 'These are educational suggestions only. Please consult a qualified doctor for personalized medical advice.'
        },
        reminder_templates: {
          app_notification: {
            title: 'Medical Image Review Reminder',
            message: 'Remember to schedule an appointment with your doctor to review your X-ray results professionally.',
            doctor_warning: 'This is not medical advice. Please consult your doctor.'
          },
          email: {
            subject: 'X-Ray Follow-Up Reminder',
            message: 'Hello! This is a friendly reminder to follow up on your recent X-ray. Please schedule an appointment with your doctor or radiologist for a professional medical review of your imaging results. They can provide you with accurate interpretation and any necessary next steps.',
            doctor_warning: 'This is not medical advice. Please consult your doctor or radiologist for professional interpretation.'
          }
        }
      }
    }
  }
}

export const mockBackend = new MockBackendService()
export const mockAI = new MockAIService()
