export type ProcessingStatus = 'extracting' | 'analyzing' | 'completed' | 'error'

export type Indicator = '🟢' | '🟡' | '🔴'

export interface Finding {
  parameter: string
  value: string
  range: string
  indicator: Indicator
  explanation: string
}

export interface MedicalReport {
  id: string
  user_id: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  extracted_text: string | null
  normalized_text: string | null
  input_hash: string
  report_type: string | null
  patient_age: number | null
  patient_sex: string | null
  findings: Finding[]
  recommendations: string[]
  alerts: string[]
  chart_data: ChartDataPoint[]
  processing_status: ProcessingStatus
  created_at: string
}

export interface ChartDataPoint {
  parameter: string
  value: number
  normalMin: number
  normalMax: number
  unit: string
}

export interface XRayFinding {
  region: string
  observation: string
  severity: 'normal' | 'mild' | 'moderate' | 'severe'
  confidence: number
  coordinates?: { x: number; y: number; width: number; height: number }
}

export interface MedicineInfo {
  name: string
  purpose: string
  commonUses: string[]
  sideEffects: string[]
  warning: string
}

export interface GlossaryTerm {
  term: string
  definition: string
  relatedTerms: string[]
}

export interface FollowUpItem {
  type: 'retest' | 'doctor_visit' | 'next_test' | 'lifestyle'
  message: string
  timeline: string
  confidence: 'low' | 'medium' | 'high'
}

export interface ReminderTemplate {
  title?: string  // For app notifications
  subject?: string  // For email
  message: string
  doctor_warning: string
}

export interface FollowUpSuggestions {
  items: FollowUpItem[]
  reminder_support: {
    enabled: boolean
    options: string[]
  }
  doctor_warning: string
}

export interface XRayAnalysis {
  id: string
  user_id: string
  image_url: string
  image_type: string
  findings: XRayFinding[]
  medicine_info: MedicineInfo[]
  glossary: GlossaryTerm[]
  recommendations: string[]
  follow_up_suggestions?: FollowUpSuggestions
  reminder_templates?: {
    app_notification: ReminderTemplate
    email: ReminderTemplate
  }
  processing_status: ProcessingStatus
  created_at: string
}

export interface MedicalReport {
  id: string
  user_id: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  extracted_text: string | null
  normalized_text: string | null
  input_hash: string
  report_type: string | null
  patient_age: number | null
  patient_sex: string | null
  findings: Finding[]
  recommendations: string[]
  alerts: string[]
  chart_data: ChartDataPoint[]
  follow_up_suggestions?: FollowUpSuggestions
  reminder_templates?: {
    app_notification: ReminderTemplate
    email: ReminderTemplate
  }
  symptom_correlation?: SymptomCorrelationData
  test_importance?: TestImportance[]
  bmi_checker?: BMIChecker
  lifestyle_coach?: LifestyleCoach
  personalized_guidance?: PersonalizedGuidance
  processing_status: ProcessingStatus
  created_at: string
}

export interface AIAnalysisRequest {
  text: string
  reportType?: string
  patientAge?: number
  patientSex?: string
}

export interface AIVisionRequest {
  imageUrl: string
  imageType: string
}

export interface SymptomCorrelation {
  symptom: string
  possible_association: string
  related_parameters: string[]
  confidence: 'low' | 'medium' | 'high'
  note: string
}

export interface SymptomCorrelationData {
  selected_symptoms: string[]
  correlations: SymptomCorrelation[]
  strong_disclaimer: string
}

export interface TestImportance {
  test_name: string
  why_test_exists: string
  what_it_affects: string
  learning_note: string
}

export interface BMIChecker {
  gender: 'male' | 'female'
  bmi_value: number
  bmi_category: 'underweight' | 'typical range' | 'higher than typical range'
  simple_explanation: string
  bmi_disclaimer: string
}

export interface LifestyleCoach {
  sleep_suggestions: string[]
  activity_suggestions: string[]
  stress_management_tips: string[]
  lifestyle_disclaimer: string
}

export interface PersonalizedGuidance {
  user_profile: 'student' | 'working adult' | 'elderly'
  personalized_explanation: string[]
  focus_areas: string[]
  profile_disclaimer: string
}
