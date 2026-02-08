import type { MedicalReport, XRayAnalysis } from '@/types'
import { mockBackend } from './mockBackend'

const API_URL = import.meta.env.VITE_BASE44_API_URL
const PROJECT_ID = import.meta.env.VITE_BASE44_PROJECT_ID
const API_KEY = import.meta.env.VITE_BASE44_API_KEY
const USE_MOCK = import.meta.env.VITE_USE_MOCK_MODE === 'true' || !API_URL || API_URL.includes('undefined')

class Base44Service {
  private headers = {
    'Content-Type': 'application/json',
    'X-Project-ID': PROJECT_ID,
    'Authorization': `Bearer ${API_KEY}`
  }

  constructor() {
    if (USE_MOCK) {
      console.log('🔧 [Base44] Running in MOCK MODE - No external API required')
    } else {
      console.log('🌐 [Base44] Running in PRODUCTION MODE - Using external API:', API_URL)
    }
  }

  async uploadFile(file: File, userId: string): Promise<string> {
    if (USE_MOCK) {
      return mockBackend.uploadFile(file, userId)
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('user_id', userId)

    const response = await fetch(`${API_URL}/storage/upload`, {
      method: 'POST',
      headers: {
        'X-Project-ID': PROJECT_ID,
        'Authorization': `Bearer ${API_KEY}`
      },
      body: formData
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Upload failed:', response.status, errorText)
      throw new Error(`File upload failed: ${response.status} ${errorText}`)
    }
    const data = await response.json()
    return data.url
  }

  async createMedicalReport(report: Partial<MedicalReport>): Promise<MedicalReport> {
    if (USE_MOCK) {
      return mockBackend.createMedicalReport(report)
    }

    const response = await fetch(`${API_URL}/tables/medical_reports`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(report)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Create report failed:', response.status, errorText)
      throw new Error(`Failed to create report: ${response.status} ${errorText}`)
    }
    return response.json()
  }

  async updateMedicalReport(id: string, updates: Partial<MedicalReport>): Promise<MedicalReport> {
    if (USE_MOCK) {
      return mockBackend.updateMedicalReport(id, updates)
    }

    const response = await fetch(`${API_URL}/tables/medical_reports/${id}`, {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify(updates)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Update report failed:', response.status, errorText)
      throw new Error(`Failed to update report: ${response.status} ${errorText}`)
    }
    return response.json()
  }

  async getMedicalReport(id: string): Promise<MedicalReport> {
    if (USE_MOCK) {
      return mockBackend.getMedicalReport(id)
    }

    const response = await fetch(`${API_URL}/tables/medical_reports/${id}`, {
      headers: this.headers
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Get report failed:', response.status, errorText)
      throw new Error(`Failed to fetch report: ${response.status} ${errorText}`)
    }
    return response.json()
  }

  async getMedicalReportByHash(hash: string, userId: string): Promise<MedicalReport | null> {
    if (USE_MOCK) {
      return mockBackend.getMedicalReportByHash(hash, userId)
    }

    const response = await fetch(
      `${API_URL}/tables/medical_reports?input_hash=${hash}&user_id=${userId}`,
      { headers: this.headers }
    )

    if (!response.ok) return null
    const data = await response.json()
    return data.length > 0 ? data[0] : null
  }

  async getUserMedicalReports(userId: string): Promise<MedicalReport[]> {
    if (USE_MOCK) {
      return mockBackend.getUserMedicalReports(userId)
    }

    const response = await fetch(
      `${API_URL}/tables/medical_reports?user_id=${userId}&order=created_at.desc`,
      { headers: this.headers }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Get user reports failed:', response.status, errorText)
      throw new Error(`Failed to fetch reports: ${response.status} ${errorText}`)
    }
    return response.json()
  }

  async createXRayAnalysis(analysis: Partial<XRayAnalysis>): Promise<XRayAnalysis> {
    if (USE_MOCK) {
      return mockBackend.createXRayAnalysis(analysis)
    }

    const response = await fetch(`${API_URL}/tables/xray_analysis`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(analysis)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Create X-ray analysis failed:', response.status, errorText)
      throw new Error(`Failed to create X-ray analysis: ${response.status} ${errorText}`)
    }
    return response.json()
  }

  async updateXRayAnalysis(id: string, updates: Partial<XRayAnalysis>): Promise<XRayAnalysis> {
    if (USE_MOCK) {
      return mockBackend.updateXRayAnalysis(id, updates)
    }

    const response = await fetch(`${API_URL}/tables/xray_analysis/${id}`, {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify(updates)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Update X-ray analysis failed:', response.status, errorText)
      throw new Error(`Failed to update X-ray analysis: ${response.status} ${errorText}`)
    }
    return response.json()
  }

  async getXRayAnalysis(id: string): Promise<XRayAnalysis> {
    if (USE_MOCK) {
      return mockBackend.getXRayAnalysis(id)
    }

    const response = await fetch(`${API_URL}/tables/xray_analysis/${id}`, {
      headers: this.headers
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Get X-ray analysis failed:', response.status, errorText)
      throw new Error(`Failed to fetch X-ray analysis: ${response.status} ${errorText}`)
    }
    return response.json()
  }

  async getUserXRayAnalyses(userId: string): Promise<XRayAnalysis[]> {
    if (USE_MOCK) {
      return mockBackend.getUserXRayAnalyses(userId)
    }

    const response = await fetch(
      `${API_URL}/tables/xray_analysis?user_id=${userId}&order=created_at.desc`,
      { headers: this.headers }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Base44] Get user X-ray analyses failed:', response.status, errorText)
      throw new Error(`Failed to fetch X-ray analyses: ${response.status} ${errorText}`)
    }
    return response.json()
  }
}

export const base44 = new Base44Service()
