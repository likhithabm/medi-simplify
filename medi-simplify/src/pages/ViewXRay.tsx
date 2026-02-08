import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Image as ImageIcon, Loader2, ArrowLeft, Download, Info, BarChart3, Lightbulb, MoreHorizontal } from 'lucide-react'
import { Layout } from '@/components/shared/Layout'
import { DoctorWarning } from '@/components/shared/DoctorWarning'
import { XRayViewer } from '@/components/xray/XRayViewer'
import { MedicineInformation } from '@/components/xray/MedicineInformation'
import { MedicalTermsGlossary } from '@/components/xray/MedicalTermsGlossary'
import { AppointmentSuggestions } from '@/components/appointments/AppointmentSuggestions'
import { DietPlanGenerator } from '@/components/reports/DietPlanGenerator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { base44 } from '@/services/base44'
import { formatDate } from '@/lib/utils'
import type { XRayAnalysis } from '@/types'

export default function ViewXRay() {
  const { id } = useParams<{ id: string }>()
  const [xray, setXray] = useState<XRayAnalysis | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      loadXRay(id)
    }
  }, [id])

  const loadXRay = async (xrayId: string) => {
    try {
      const data = await base44.getXRayAnalysis(xrayId)
      setXray(data)
    } catch (error) {
      console.error('Failed to load X-ray:', error)
    } finally {
      setLoading(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'normal': return 'text-green-600 bg-green-100'
      case 'mild': return 'text-yellow-600 bg-yellow-100'
      case 'moderate': return 'text-orange-600 bg-orange-100'
      case 'severe': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-purple-600" />
        </div>
      </Layout>
    )
  }

  if (!xray) {
    return (
      <Layout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600 mb-4">X-ray analysis not found</p>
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
              <h1 className="text-4xl font-bold mb-2">{xray.image_type} X-Ray Analysis</h1>
              <p className="text-gray-600">Educational X-ray interpretation</p>
              <p className="text-sm text-gray-500 mt-1">{formatDate(xray.created_at)}</p>
            </div>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
        </motion.div>

        <DoctorWarning />

        <Tabs defaultValue="viewer" className="w-full">
          <TabsList className="grid w-full max-w-4xl grid-cols-7">
            <TabsTrigger value="viewer">Viewer</TabsTrigger>
            <TabsTrigger value="findings">Findings</TabsTrigger>
            <TabsTrigger value="medicine">Medicine</TabsTrigger>
            <TabsTrigger value="glossary">Glossary</TabsTrigger>
            <TabsTrigger value="diet">Diet Plan</TabsTrigger>
            <TabsTrigger value="followup">Follow-Up</TabsTrigger>
            <TabsTrigger value="appointments">Doctors</TabsTrigger>
          </TabsList>

          <TabsContent value="viewer" className="mt-6 space-y-6">
            <XRayViewer imageUrl={xray.image_url} findings={xray.findings} />
            
            <Card>
              <CardHeader>
                <CardTitle>Quick Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Detected Image Type</p>
                    {xray.image_type === 'uncertain' ? (
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded">
                          Uncertain
                        </span>
                        <p className="text-xs text-gray-500">Visual classification unclear</p>
                      </div>
                    ) : (
                      <p className="font-semibold capitalize">{xray.image_type}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Findings</p>
                    <p className="font-semibold">{xray.findings.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Analysis Date</p>
                    <p className="font-semibold">{formatDate(xray.created_at)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {xray.recommendations.length > 0 && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-900">General Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {xray.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-blue-900">
                        <span className="text-blue-600 mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="findings" className="mt-6 space-y-4">
            {xray.findings.map((finding, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{finding.region}</CardTitle>
                      <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getSeverityColor(finding.severity)}`}>
                        {finding.severity}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold mb-1">Observation:</p>
                      <p className="text-sm text-gray-700">{finding.observation}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm pt-3 border-t">
                      <div>
                        <span className="text-gray-600">Confidence: </span>
                        <span className="font-semibold">{(finding.confidence * 100).toFixed(0)}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Severity: </span>
                        <span className={`font-semibold ${
                          finding.severity === 'normal' ? 'text-green-600' :
                          finding.severity === 'mild' ? 'text-yellow-600' :
                          finding.severity === 'moderate' ? 'text-orange-600' :
                          'text-red-600'
                        }`}>
                          {finding.severity}
                        </span>
                      </div>
                    </div>
                    <div className="bg-yellow-100 border border-yellow-300 rounded p-3 mt-3">
                      <p className="text-xs text-yellow-900">
                        💡 This is educational information. Consult a radiologist or doctor for accurate diagnosis.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </TabsContent>

          <TabsContent value="medicine" className="mt-6">
            {xray.medicine_info.length > 0 ? (
              <MedicineInformation medicines={xray.medicine_info} />
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-600">No medicine information available</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="glossary" className="mt-6">
            <MedicalTermsGlossary terms={xray.glossary} />
          </TabsContent>

          <TabsContent value="diet" className="mt-6">
            <DietPlanGenerator context={`General wellness for ${xray.image_type} health`} />
          </TabsContent>

          <TabsContent value="followup" className="mt-6">
            {xray.follow_up_suggestions && xray.reminder_templates ? (
              <div className="space-y-6">
                {/* Follow-Up Suggestions */}
                <Card className="border-purple-200 bg-purple-50">
                  <CardHeader>
                    <CardTitle className="text-purple-900">Follow-Up Suggestions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {xray.follow_up_suggestions.items.map((item, index) => (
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
                        ⚠️ {xray.follow_up_suggestions.doctor_warning}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Reminder Options */}
                {xray.follow_up_suggestions.reminder_support.enabled && (
                  <Card className="border-green-200 bg-green-50">
                    <CardHeader>
                      <CardTitle className="text-green-900">Set Reminder (Optional)</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-green-900">
                        You can set a reminder to follow up on these suggestions. Reminders are optional and require your consent.
                      </p>
                      
                      <div className="space-y-3">
                        {xray.follow_up_suggestions.reminder_support.options.includes('app_notification') && (
                          <div className="bg-white p-4 rounded-lg border border-green-200">
                            <h4 className="font-semibold text-green-900 mb-2">📱 App Notification</h4>
                            <p className="text-sm text-gray-700 mb-2">{xray.reminder_templates.app_notification.message}</p>
                            <Button variant="outline" size="sm" className="w-full">
                              Set App Reminder
                            </Button>
                            <p className="text-xs text-gray-500 mt-2">{xray.reminder_templates.app_notification.doctor_warning}</p>
                          </div>
                        )}
                        
                        {xray.follow_up_suggestions.reminder_support.options.includes('email') && (
                          <div className="bg-white p-4 rounded-lg border border-green-200">
                            <h4 className="font-semibold text-green-900 mb-2">📧 Email Reminder</h4>
                            <p className="text-sm text-gray-700 mb-2">{xray.reminder_templates.email.message}</p>
                            <Button variant="outline" size="sm" className="w-full">
                              Set Email Reminder
                            </Button>
                            <p className="text-xs text-gray-500 mt-2">{xray.reminder_templates.email.doctor_warning}</p>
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
          </TabsContent>

          <TabsContent value="appointments" className="mt-6">
            <AppointmentSuggestions xrayFindings={xray.findings} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
