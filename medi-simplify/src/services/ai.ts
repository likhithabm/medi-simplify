import type { AIAnalysisRequest, AIVisionRequest, Finding, XRayFinding, MedicineInfo, GlossaryTerm } from '@/types'
import { calculateIndicator } from '@/lib/utils'
import { mockAI } from './mockBackend'

const AI_API_URL = import.meta.env.VITE_AI_API_URL
const AI_API_KEY = import.meta.env.VITE_AI_API_KEY
const USE_MOCK = import.meta.env.VITE_USE_MOCK_MODE === 'true' || !AI_API_URL || AI_API_URL.includes('undefined')

interface LabReportAnalysisResult {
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
}

interface XRayAnalysisResult {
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
}

interface ImageClassificationResult {
  detected_image_type: string
  confidence: 'low' | 'medium' | 'high'
  visual_reasoning: string
  warning: string
}

interface DietPlanResult {
  foods_to_include: Array<{ food: string; reason: string }>
  foods_to_limit: Array<{ food: string; reason: string }>
  nutrients: Array<{ name: string; benefit: string }>
  disclaimer: string
}

interface FollowUpAnalysisResult {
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
}

class AIService {
  constructor() {
    if (USE_MOCK) {
      console.log('🤖 [AI Service] Running in MOCK MODE - Using simulated AI responses')
    } else {
      console.log('🌐 [AI Service] Running in PRODUCTION MODE - Using external AI API:', AI_API_URL)
    }
  }

  private async invokeLLM(prompt: string, schema: any): Promise<any> {
    const response = await fetch(`${AI_API_URL}/invoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_API_KEY}`
      },
      body: JSON.stringify({
        prompt,
        schema,
        temperature: 0.3,
        max_tokens: 4000
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[AI Service] LLM invocation failed:', response.status, errorText)
      throw new Error(`AI analysis failed: ${response.status} ${errorText}`)
    }

    return response.json()
  }

  async analyzeLabReport(request: AIAnalysisRequest): Promise<LabReportAnalysisResult> {
    if (USE_MOCK) {
      return mockAI.analyzeLabReport(request.text)
    }
    const schema = {
      type: 'object',
      properties: {
        reportType: { type: 'string' },
        parameters: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              value: { type: 'number' },
              unit: { type: 'string' },
              normalMin: { type: 'number' },
              normalMax: { type: 'number' },
              range: { type: 'string' }
            },
            required: ['name', 'value', 'unit', 'normalMin', 'normalMax', 'range']
          }
        },
        recommendations: {
          type: 'array',
          items: { type: 'string' }
        },
        alerts: {
          type: 'array',
          items: { type: 'string' }
        },
        followUpSuggestions: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['retest', 'doctor_visit', 'next_test', 'lifestyle'] },
                  message: { type: 'string' },
                  timeline: { type: 'string' },
                  confidence: { type: 'string', enum: ['low', 'medium', 'high'] }
                },
                required: ['type', 'message', 'timeline', 'confidence']
              }
            },
            reminder_support: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                options: { type: 'array', items: { type: 'string' } }
              },
              required: ['enabled', 'options']
            },
            doctor_warning: { type: 'string' }
          },
          required: ['items', 'reminder_support', 'doctor_warning']
        },
        reminderTemplates: {
          type: 'object',
          properties: {
            app_notification: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                message: { type: 'string' },
                doctor_warning: { type: 'string' }
              },
              required: ['title', 'message', 'doctor_warning']
            },
            email: {
              type: 'object',
              properties: {
                subject: { type: 'string' },
                message: { type: 'string' },
                doctor_warning: { type: 'string' }
              },
              required: ['subject', 'message', 'doctor_warning']
            }
          },
          required: ['app_notification', 'email']
        },
        symptomCorrelation: {
          type: 'object',
          properties: {
            selected_symptoms: {
              type: 'array',
              items: { type: 'string' }
            },
            correlations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  symptom: { type: 'string' },
                  possible_association: { type: 'string' },
                  related_parameters: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
                  note: { type: 'string' }
                },
                required: ['symptom', 'possible_association', 'related_parameters', 'confidence', 'note']
              }
            },
            strong_disclaimer: { type: 'string' }
          },
          required: ['selected_symptoms', 'correlations', 'strong_disclaimer']
        },
        testImportance: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              test_name: { type: 'string' },
              why_test_exists: { type: 'string' },
              what_it_affects: { type: 'string' },
              learning_note: { type: 'string' }
            },
            required: ['test_name', 'why_test_exists', 'what_it_affects', 'learning_note']
          }
        },
        bmiChecker: {
          type: 'object',
          properties: {
            gender: { type: 'string', enum: ['male', 'female'] },
            bmi_value: { type: 'number' },
            bmi_category: { type: 'string', enum: ['underweight', 'typical range', 'higher than typical range'] },
            simple_explanation: { type: 'string' },
            bmi_disclaimer: { type: 'string' }
          },
          required: ['gender', 'bmi_value', 'bmi_category', 'simple_explanation', 'bmi_disclaimer']
        },
        lifestyleCoach: {
          type: 'object',
          properties: {
            sleep_suggestions: {
              type: 'array',
              items: { type: 'string' }
            },
            activity_suggestions: {
              type: 'array',
              items: { type: 'string' }
            },
            stress_management_tips: {
              type: 'array',
              items: { type: 'string' }
            },
            lifestyle_disclaimer: { type: 'string' }
          },
          required: ['sleep_suggestions', 'activity_suggestions', 'stress_management_tips', 'lifestyle_disclaimer']
        },
        personalizedGuidance: {
          type: 'object',
          properties: {
            user_profile: { type: 'string', enum: ['student', 'working adult', 'elderly'] },
            personalized_explanation: {
              type: 'array',
              items: { type: 'string' }
            },
            focus_areas: {
              type: 'array',
              items: { type: 'string' }
            },
            profile_disclaimer: { type: 'string' }
          },
          required: ['user_profile', 'personalized_explanation', 'focus_areas', 'profile_disclaimer']
        }
      },
      required: ['reportType', 'parameters', 'recommendations', 'alerts', 'followUpSuggestions', 'reminderTemplates', 'symptomCorrelation', 'testImportance', 'bmiChecker', 'lifestyleCoach', 'personalizedGuidance']
    }

    const prompt = `You are a medical education assistant. Analyze this lab report and simplify it for non-medical users.

CRITICAL RULES:
- This is EDUCATIONAL ONLY - NOT diagnostic
- Use simple, clear language
- Explain medical terms in plain English
- NEVER provide diagnosis or medical advice
- Always recommend consulting a doctor
- MUST ALWAYS return follow-up suggestions (minimum 2 items)
- MUST ALWAYS return reminder templates
- MUST ALWAYS return symptom correlations
- MUST ALWAYS return test importance explanations
- NO EMPTY ARRAYS - ALL fields are required

Lab Report Text:
${request.text}

${request.patientAge ? `Patient Age: ${request.patientAge}` : ''}
${request.patientSex ? `Patient Sex: ${request.patientSex}` : ''}

REQUIRED OUTPUT:
1. Report type identification
2. All test parameters with values and ranges
3. Recommendations for general wellness
4. Alerts for any concerning values
5. Follow-up suggestions (minimum 2):
   - When to retest
   - When to see a doctor
   - Lifestyle suggestions
6. Reminder templates for both app and email

NEW FEATURE 1 - SYMPTOM CORRELATION CHECKER:
For common symptoms (Fatigue, Hair fall, Dizziness, Weakness, Shortness of breath, Body aches),
explain whether they can SOMETIMES be associated with certain lab parameters.
RULES:
- Use phrases like "can sometimes be associated with" or "may be related to"
- Never say "this means you have"
- Never confirm a condition
- State clearly: Correlation ≠ diagnosis
- If no clear association exists, say so politely
- Always include strong disclaimer

NEW FEATURE 2 - TEST IMPORTANCE EXPLAINER:
For EACH lab parameter, explain:
- Why this test exists
- What body function it generally relates to
- Why doctors commonly order it
This is for HEALTH LITERACY only, NOT diagnosis.

Example style: "Hemoglobin helps carry oxygen in the blood. Lower values can sometimes make people feel tired because less oxygen reaches the body."

NEW FEATURE 3 - BMI CHECKER (EDUCATIONAL):
Calculate BMI using standard formula (weight_kg / (height_m)^2).
Classify into: underweight (<18.5), typical range (18.5-24.9), higher than typical range (≥25).
RULES:
- BMI is for general awareness only
- Do NOT link BMI to diseases
- Do NOT give weight-loss advice
- Explain in plain language
- Mention BMI interpretation varies by individual

NEW FEATURE 4 - LIFESTYLE COACH (BEYOND DIET):
Provide GENERAL lifestyle guidance (NON-MEDICAL, NON-FOOD):
- Sleep habits (3 suggestions)
- Physical activity (4 suggestions - walking, stretching, yoga)
- Stress management (4 tips - breaks, breathing, routines)
RULES:
- No exercise prescriptions
- No medical claims
- Use "can be helpful", "may support"
- Keep practical and gentle

NEW FEATURE 5 - PERSONALIZED GUIDANCE:
Based on user profile (student/working adult/elderly), provide:
- Profile-specific educational explanation (4 points)
- Key focus areas (5 items)
RULES:
- No diagnosis
- No age-related disease claims
- Personalization is CONTEXTUAL, not medical

Return structured JSON matching the schema.`

    const result = await this.invokeLLM(prompt, schema)

    const findings: Finding[] = result.parameters.map((param: any) => {
      const indicator = calculateIndicator(param.value, param.normalMin, param.normalMax)
      
      let explanation = ''
      if (indicator === '🟢') {
        explanation = `Your ${param.name} is within the normal range. This is a good sign.`
      } else if (indicator === '🟡') {
        explanation = `Your ${param.name} is slightly outside the normal range. Consult your doctor for interpretation.`
      } else {
        explanation = `Your ${param.name} is significantly outside the normal range. Please consult your doctor promptly.`
      }

      return {
        parameter: param.name,
        value: `${param.value} ${param.unit}`,
        range: param.range,
        indicator,
        explanation
      }
    })

    const chartData = result.parameters.map((param: any) => ({
      parameter: param.name,
      value: param.value,
      normalMin: param.normalMin,
      normalMax: param.normalMax,
      unit: param.unit
    }))

    return {
      reportType: result.reportType,
      findings,
      recommendations: result.recommendations,
      alerts: result.alerts,
      chartData,
      followUpSuggestions: result.followUpSuggestions,
      reminderTemplates: result.reminderTemplates,
      symptomCorrelation: result.symptomCorrelation,
      testImportance: result.testImportance,
      bmiChecker: result.bmiChecker,
      lifestyleCoach: result.lifestyleCoach,
      personalizedGuidance: result.personalizedGuidance
    }
  }

  async analyzeXRay(request: AIVisionRequest): Promise<XRayAnalysisResult> {
    if (USE_MOCK) {
      return mockAI.analyzeXRay(request.imageType)
    }
    const schema = {
      type: 'object',
      properties: {
        findings: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              region: { type: 'string' },
              observation: { type: 'string' },
              severity: { type: 'string', enum: ['normal', 'mild', 'moderate', 'severe'] },
              confidence: { type: 'number', minimum: 0, maximum: 1 }
            },
            required: ['region', 'observation', 'severity', 'confidence']
          }
        },
        medicineInfo: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              purpose: { type: 'string' },
              commonUses: { type: 'array', items: { type: 'string' } },
              sideEffects: { type: 'array', items: { type: 'string' } },
              warning: { type: 'string' }
            },
            required: ['name', 'purpose', 'commonUses', 'sideEffects', 'warning']
          }
        },
        glossary: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              term: { type: 'string' },
              definition: { type: 'string' },
              relatedTerms: { type: 'array', items: { type: 'string' } }
            },
            required: ['term', 'definition', 'relatedTerms']
          }
        },
        recommendations: {
          type: 'array',
          items: { type: 'string' }
        },
        followUpSuggestions: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['retest', 'doctor_visit', 'next_test', 'lifestyle'] },
                  message: { type: 'string' },
                  timeline: { type: 'string' },
                  confidence: { type: 'string', enum: ['low', 'medium', 'high'] }
                },
                required: ['type', 'message', 'timeline', 'confidence']
              }
            },
            reminder_support: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                options: { type: 'array', items: { type: 'string' } }
              },
              required: ['enabled', 'options']
            },
            doctor_warning: { type: 'string' }
          },
          required: ['items', 'reminder_support', 'doctor_warning']
        },
        reminderTemplates: {
          type: 'object',
          properties: {
            app_notification: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                message: { type: 'string' },
                doctor_warning: { type: 'string' }
              },
              required: ['title', 'message', 'doctor_warning']
            },
            email: {
              type: 'object',
              properties: {
                subject: { type: 'string' },
                message: { type: 'string' },
                doctor_warning: { type: 'string' }
              },
              required: ['subject', 'message', 'doctor_warning']
            }
          },
          required: ['app_notification', 'email']
        }
      },
      required: ['findings', 'medicineInfo', 'glossary', 'recommendations', 'followUpSuggestions', 'reminderTemplates']
    }

    const prompt = `You are an AI visual education assistant.

STRICT RULES:
• You are NOT a medical professional
• You are NOT analyzing or interpreting medical images
• You are ONLY describing visible visual patterns
• This is for EDUCATIONAL and DEMONSTRATION purposes only
• Do NOT diagnose, name diseases, or give medical advice
• Use simple, everyday language
• MUST ALWAYS return findings (minimum 2)
• MUST ALWAYS return medicine info (minimum 2)
• MUST ALWAYS return glossary terms (minimum 3)
• MUST ALWAYS return follow-up suggestions (minimum 2)
• MUST ALWAYS return reminder templates
• NO EMPTY ARRAYS - ALL fields are required

TASK:
Look at the provided ${request.imageType} image and describe what is VISIBLY PRESENT in a general, non-medical way.
Do NOT say this is an X-ray analysis.
Treat it as a grayscale body image used for learning visuals.

TARGET USER:
Someone with no medical background.

HOW TO RESPOND:
• Describe shapes, spacing, alignment, and symmetry
• Say "appears common" instead of "normal"
• Say "looks different than usual" instead of "abnormal"
• If unsure, clearly say "not certain"
• Encourage doctor consultation at the end

For each observation:
1. Describe the visible area/region
2. Note what visually appears common or uncommon
3. Use confidence levels (0.0 to 1.0)
4. Include educational context only

Also provide:
- Educational information about general health topics (NOT prescriptions) - minimum 2 medicines
- Simple explanations of medical terms - minimum 3 terms
- Clear message that a qualified doctor should review medical images
- Follow-up suggestions for educational purposes - minimum 2 items
- Reminder templates for both app and email

IMPORTANT: Frame all observations as visual descriptions, not medical interpretations.

Return structured JSON matching the schema.`

    const result = await this.invokeLLM(prompt, schema)

    return {
      findings: result.findings,
      medicineInfo: result.medicineInfo,
      glossary: result.glossary,
      recommendations: result.recommendations,
      followUpSuggestions: result.followUpSuggestions,
      reminderTemplates: result.reminderTemplates
    }
  }

  async extractTextFromImage(imageUrl: string): Promise<string> {
    if (USE_MOCK) {
      return mockAI.extractTextFromImage(imageUrl)
    }

    const response = await fetch(`${AI_API_URL}/ocr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_API_KEY}`
      },
      body: JSON.stringify({ imageUrl })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[AI Service] OCR extraction failed:', response.status, errorText)
      throw new Error(`OCR extraction failed: ${response.status} ${errorText}`)
    }

    const result = await response.json()
    return result.text
  }

  async classifyImageType(imageUrl: string): Promise<ImageClassificationResult> {
    if (USE_MOCK) {
      return mockAI.classifyImageType(imageUrl)
    }

    const schema = {
      type: 'object',
      properties: {
        detected_image_type: {
          type: 'string',
          enum: ['knee', 'chest', 'hand', 'foot', 'spine', 'skull', 'abdomen', 'dental', 'other', 'uncertain']
        },
        confidence: {
          type: 'string',
          enum: ['low', 'medium', 'high']
        },
        visual_reasoning: { type: 'string' },
        warning: { type: 'string' }
      },
      required: ['detected_image_type', 'confidence', 'visual_reasoning', 'warning']
    }

    const prompt = `You are an AI visual classification assistant.

STRICT RULES:
• You are NOT performing medical analysis
• You are NOT diagnosing anything
• You must NOT guess if uncertain
• This is for EDUCATIONAL visual understanding only

TASK:
Look at the provided image and determine what BODY PART it MOST LIKELY represents based ONLY on visible structures and shapes.

DO NOT rely on:
• File name
• User-selected type
• Previous assumptions

ONLY rely on:
• Visible shapes
• Bone structure patterns
• Joint layout
• Relative positioning
• Overall silhouette

BODY PART OPTIONS:
- knee: Joint with rounded bone ends, patella visible
- chest: Ribcage pattern, lung fields, heart shadow
- hand: Multiple small bones, finger structure
- foot: Similar to hand but different proportions
- spine: Vertebrae stacked vertically
- skull: Rounded cranium, jaw structure
- abdomen: Soft tissue, pelvis visible
- dental: Teeth, jaw close-up
- other: Recognizable body part not in above list
- uncertain: Cannot confidently identify

If the image does NOT clearly match a known body part, return "uncertain".

CONFIDENCE LEVELS:
- high: Clear, unmistakable body part identification
- medium: Likely this body part but some ambiguity
- low: Very uncertain, multiple possibilities

Return structured JSON matching the schema.

IMPORTANT: The warning field must always say: "This is a visual guess for education only, not a medical classification"`

    const result = await this.invokeLLM(prompt, schema)

    return {
      detected_image_type: result.detected_image_type,
      confidence: result.confidence,
      visual_reasoning: result.visual_reasoning,
      warning: result.warning
    }
  }

  async generateDietPlan(context: string): Promise<DietPlanResult> {
    if (USE_MOCK) {
      return mockAI.generateDietPlan(context)
    }

    const schema = {
      type: 'object',
      properties: {
        foods_to_include: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              food: { type: 'string' },
              reason: { type: 'string' }
            },
            required: ['food', 'reason']
          }
        },
        foods_to_limit: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              food: { type: 'string' },
              reason: { type: 'string' }
            },
            required: ['food', 'reason']
          }
        },
        nutrients: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              benefit: { type: 'string' }
            },
            required: ['name', 'benefit']
          }
        },
        disclaimer: { type: 'string' }
      },
      required: ['foods_to_include', 'foods_to_limit', 'nutrients', 'disclaimer']
    }

    const prompt = `You are a general health education assistant.

STRICT RULES:
• This is NOT medical advice
• This is NOT dietary treatment
• This is general wellness education only
• Do NOT diagnose conditions
• Do NOT prescribe diets

TASK:
Suggest general food habits that support overall bone and joint health.

Context: ${context}

Provide:
1. Foods to include (with simple reasons)
2. Foods to limit (with simple reasons)
3. Key nutrients (with benefits)
4. Clear disclaimer

Use simple, everyday language.
Focus on general wellness, not treatment.

Return structured JSON matching the schema.

IMPORTANT: The disclaimer must say: "This is general nutrition guidance only, NOT medical or dietary advice. Always consult a registered dietitian or doctor for personalized nutrition recommendations."`

    const result = await this.invokeLLM(prompt, schema)

    return {
      foods_to_include: result.foods_to_include,
      foods_to_limit: result.foods_to_limit,
      nutrients: result.nutrients,
      disclaimer: result.disclaimer
    }
  }

  async generateFollowUpAnalysis(data: { type: 'lab_report' | 'xray'; findings: any[] }): Promise<FollowUpAnalysisResult> {
    if (USE_MOCK) {
      return mockAI.generateFollowUpAnalysis(data)
    }

    const schema = {
      type: 'object',
      properties: {
        educational_analysis: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            key_observations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  observation: { type: 'string' },
                  status: { type: 'string' },
                  confidence: { type: 'string' }
                },
                required: ['label', 'observation', 'status', 'confidence']
              }
            },
            doctor_warning: { type: 'string' }
          },
          required: ['summary', 'key_observations', 'doctor_warning']
        },
        follow_up_suggestions: {
          type: 'object',
          properties: {
            follow_up_summary: { type: 'string' },
            recommended_follow_ups: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  message: { type: 'string' },
                  suggested_timeline: { type: 'string' },
                  confidence_level: { type: 'string' }
                },
                required: ['type', 'message', 'suggested_timeline', 'confidence_level']
              }
            },
            doctor_warning: { type: 'string' }
          },
          required: ['follow_up_summary', 'recommended_follow_ups', 'doctor_warning']
        },
        reminder_templates: {
          type: 'object',
          properties: {
            app_notification: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                message: { type: 'string' },
                doctor_warning: { type: 'string' }
              },
              required: ['title', 'message', 'doctor_warning']
            },
            email: {
              type: 'object',
              properties: {
                subject: { type: 'string' },
                message: { type: 'string' },
                doctor_warning: { type: 'string' }
              },
              required: ['subject', 'message', 'doctor_warning']
            }
          },
          required: ['app_notification', 'email']
        }
      },
      required: ['educational_analysis', 'follow_up_suggestions', 'reminder_templates']
    }

    const prompt = `You are a health education assistant inside an educational medical app.

IMPORTANT GLOBAL SAFETY RULES:
• You are NOT a doctor
• You must NOT diagnose, confirm diseases, or prescribe treatment
• All content is EDUCATIONAL and PREVENTIVE only
• Use simple, calm, non-alarming language
• Always encourage consulting a qualified doctor
• Never act autonomously — user consent is required for reminders

INPUT CONTEXT:
The user has completed an educational analysis of a ${data.type === 'lab_report' ? 'lab report' : 'medical image (X-ray)'}.
Your task is to guide the user in understanding the data and knowing what to do next, WITHOUT giving medical advice.

Data: ${JSON.stringify(data.findings)}

TASK 1: EDUCATIONAL EXPLANATION
Create a simple explanation of what the data shows.
Rules:
• For lab reports: explain values in plain language
• For images: describe visible patterns only
• Use phrases like "within typical range", "outside typical range", or "looks different than usual"
• Do NOT name diseases
• Do NOT give treatment advice

TASK 2: SMART FOLLOW-UP SUGGESTIONS
Based on the educational explanation, suggest safe next steps that help the user stay informed.
You MAY suggest:
• When a test could be rechecked
• When consulting a doctor may be helpful
• Optional next tests for better understanding
• Lifestyle follow-ups (diet, habits)

You MUST NOT:
• Confirm conditions
• Give emergency instructions
• Use alarming or authoritative language

TASK 3: REMINDER MESSAGE TEMPLATE (NOT AUTO-SENT)
Prepare reminder message templates that can be used ONLY IF the USER opts in.
Rules:
• These are templates, not commands
• Do NOT schedule or send reminders
• Keep messages short and friendly
• Always include a medical disclaimer

Return structured JSON matching the schema.`

    const result = await this.invokeLLM(prompt, schema)

    return result
  }
}

export const aiService = new AIService()
