import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Loader2, ArrowLeft, Download, Info, BarChart3, Lightbulb, MoreHorizontal } from 'lucide-react'
import { Layout } from '@/components/shared/Layout'
import { DoctorWarning } from '@/components/shared/DoctorWarning'
import { HealthMetricsChart } from '@/components/reports/HealthMetricsChart'
import { AlertsSection } from '@/components/reports/AlertsSection'
import { RecommendationsSection } from '@/components/reports/RecommendationsSection'
import { DietPlanGenerator } from '@/components/reports/DietPlanGenerator'
import { SymptomCorrelation } from '@/components/reports/SymptomCorrelation'
import { TestImportance } from '@/components/reports/TestImportance'
import { BMIChecker } from '@/components/reports/BMIChecker'
import { LifestyleCoach } from '@/components/reports/LifestyleCoach'
import { PersonalizedGuidance } from '@/components/reports/PersonalizedGuidance'
import { AppointmentSuggestions } from '@/components/appointments/AppointmentSuggestions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { base44 } from '@/services/base44'
import { formatDate } from '@/lib/utils'
import type { MedicalReport } from '@/types'

export default function ViewReport() {
  const { id } = useParams<{ id: string }>()
  const [report, setReport] = useState<MedicalReport | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      loadReport(id)
    }
  }, [id])

  const loadReport = async (reportId: string) => {
    try {
      const data = await base44.getMedicalReport(reportId)
      setReport(data)
    } catch (error) {
      console.error('Failed to load report:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
        </div>
      </Layout>
    )
  }

  if (!report) {
    return (
      <Layout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600 mb-4">Report not found</p>
            <Link to="/my-reports">
              <Button>Back to My Reports</Button>
            </Link>
          </CardContent>
        </Card>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link to="/my-reports">
            <Button variant="ghost" size="sm" className="mb-4 gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Reports
            </Button>
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">{report.file_name}</h1>
              <p className="text-gray-600">{report.report_type || 'Lab Report'}</p>
              <p className="text-sm text-gray-500 mt-1">{formatDate(report.created_at)}</p>
            </div>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
        </motion.div>

        <DoctorWarning />

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="overview" className="gap-2">
              <Info className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="details" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Details
            </TabsTrigger>
            <TabsTrigger value="guidance" className="gap-2">
              <Lightbulb className="h-4 w-4" />
              Guidance
            </TabsTrigger>
            <TabsTrigger value="more" className="gap-2">
              <MoreHorizontal className="h-4 w-4" />
              More
            </TabsTrigger>
          </TabsList>

          {/* OVERVIEW SECTION */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            <DoctorWarning />
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Report Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Report Type</p>
                    <p className="font-semibold">{report.report_type || 'Lab Report'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Date</p>
                    <p className="font-semibold">{formatDate(report.created_at)}</p>
                  </div>
                  {report.patient_age && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Patient Age</p>
                      <p className="font-semibold">{report.patient_age} years</p>
                    </div>
                  )}
                  {report.patient_sex && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Patient Sex</p>
                      <p className="font-semibold">{report.patient_sex}</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">Test Parameters</p>
                  <div className="flex gap-2 flex-wrap">
                    {report.findings.map((finding, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 rounded-full text-sm flex items-center gap-1"
                      >
                        <span>{finding.indicator}</span>
                        <span>{finding.parameter}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {report.alerts.length > 0 && <AlertsSection alerts={report.alerts} />}
            <RecommendationsSection recommendations={report.recommendations} />
          </TabsContent>

          {/* DETAILS SECTION */}
          <TabsContent value="details" className="mt-6 space-y-6">
            <DoctorWarning />
            
            {/* Findings Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="h-6 w-6 text-blue-600" />
                Detailed Findings
              </h2>
              {report.findings.map((finding, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={
                    finding.indicator === '🟢' ? 'border-green-200 bg-green-50' :
                    finding.indicator === '🟡' ? 'border-yellow-200 bg-yellow-50' :
                    'border-red-200 bg-red-50'
                  }>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <span className="text-2xl">{finding.indicator}</span>
                        {finding.parameter}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Your Value</p>
                          <p className="font-bold text-lg">{finding.value}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Normal Range</p>
                          <p className="font-semibold">{finding.range}</p>
                        </div>
                      </div>
                      <div className="pt-3 border-t">
                        <p className="text-sm font-semibold mb-1">What this means:</p>
                        <p className="text-sm">{finding.explanation}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Charts Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-blue-600" />
                Visual Charts
              </h2>
              {report.chart_data.length > 0 ? (
                <HealthMetricsChart data={report.chart_data} />
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-600">No chart data available</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Symptoms Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Symptom Correlation</h2>
              {report.symptom_correlation ? (
                <SymptomCorrelation data={report.symptom_correlation} />
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-600 mb-2">Symptom correlation analysis is being generated...</p>
                    <p className="text-sm text-gray-500">Please refresh the page if this persists.</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Learning Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Understanding Your Tests</h2>
              {report.test_importance && report.test_importance.length > 0 ? (
                <TestImportance tests={report.test_importance} />
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-600 mb-2">Test importance information is being generated...</p>
                    <p className="text-sm text-gray-500">Please refresh the page if this persists.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* GUIDANCE SECTION */}
          <TabsContent value="guidance" className="mt-6 space-y-6">
            <DoctorWarning />
            
            {/* Diet Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Diet Plan</h2>
              <DietPlanGenerator context="General wellness based on lab results" findings={report.findings} />
            </div>

            {/* Lifestyle Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Lifestyle Coach</h2>
              {report.lifestyle_coach ? (
                <LifestyleCoach data={report.lifestyle_coach} />
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-600 mb-2">Lifestyle guidance is being generated...</p>
                    <p className="text-sm text-gray-500">Please refresh the page if this persists.</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* BMI Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">BMI Checker</h2>
              {report.bmi_checker ? (
                <BMIChecker data={report.bmi_checker} />
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-600 mb-2">BMI analysis is being generated...</p>
                    <p className="text-sm text-gray-500">Please refresh the page if this persists.</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Follow-Up Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Follow-Up & Reminders</h2>
              {report.follow_up_suggestions && report.reminder_templates ? (
                <div className="space-y-6">
                  {/* Follow-Up Suggestions */}
                  <Card className="border-purple-200 bg-purple-50">
                    <CardHeader>
                      <CardTitle className="text-purple-900">Follow-Up Suggestions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {report.follow_up_suggestions.items.map((item, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg border border-purple-200">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-purple-900 capitalize">{item.type.replace('_', ' ')}</h4>
                            <span className="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded">
                              {item.timeline}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 mb-2">{item.message}</p>
                          <p className="text-xs text-gray-500">Confidence: {item.confidence}</p>
                        </div>
                      ))}
                      <div className="bg-red-100 border border-red-300 rounded-lg p-3">
                        <p className="text-xs font-semibold text-red-900">
                          ⚠️ {report.follow_up_suggestions.doctor_warning}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Reminder Options */}
                  {report.follow_up_suggestions.reminder_support.enabled && (
                    <Card className="border-green-200 bg-green-50">
                      <CardHeader>
                        <CardTitle className="text-green-900">Set Reminder (Optional)</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-green-900">
                          You can set a reminder to follow up on these suggestions. Reminders are optional and require your consent.
                        </p>
                        
                        <div className="space-y-3">
                          {report.follow_up_suggestions.reminder_support.options.includes('app_notification') && (
                            <div className="bg-white p-4 rounded-lg border border-green-200">
                              <h4 className="font-semibold text-green-900 mb-2">📱 App Notification</h4>
                              <p className="text-sm text-gray-700 mb-2">{report.reminder_templates.app_notification.message}</p>
                              <Button variant="outline" size="sm" className="w-full">
                                Set App Reminder
                              </Button>
                              <p className="text-xs text-gray-500 mt-2">{report.reminder_templates.app_notification.doctor_warning}</p>
                            </div>
                          )}
                          
                          {report.follow_up_suggestions.reminder_support.options.includes('email') && (
                            <div className="bg-white p-4 rounded-lg border border-green-200">
                              <h4 className="font-semibold text-green-900 mb-2">📧 Email Reminder</h4>
                              <p className="text-sm text-gray-700 mb-2">{report.reminder_templates.email.message}</p>
                              <Button variant="outline" size="sm" className="w-full">
                                Set Email Reminder
                              </Button>
                              <p className="text-xs text-gray-500 mt-2">{report.reminder_templates.email.doctor_warning}</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-600 mb-2">Follow-up suggestions are being generated...</p>
                    <p className="text-sm text-gray-500">Please refresh the page if this persists.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* MORE SECTION */}
          <TabsContent value="more" className="mt-6 space-y-6">
            <DoctorWarning />
            
            {/* Personalized Guidance Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">What Does This Mean for Me?</h2>
              {report.personalized_guidance ? (
                <PersonalizedGuidance data={report.personalized_guidance} />
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-600 mb-2">Personalized guidance is being generated...</p>
                    <p className="text-sm text-gray-500">Please refresh the page if this persists.</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Appointments Subsection */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Doctor Appointments</h2>
              <AppointmentSuggestions findings={report.findings} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
