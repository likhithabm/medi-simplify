import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Image, Calendar, Loader2 } from 'lucide-react'
import { Layout } from '@/components/shared/Layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { base44 } from '@/services/base44'
import { formatDate } from '@/lib/utils'
import type { MedicalReport, XRayAnalysis } from '@/types'

export default function MyReports() {
  const [reports, setReports] = useState<MedicalReport[]>([])
  const [xrays, setXrays] = useState<XRayAnalysis[]>([])
  const [loading, setLoading] = useState(true)

  const userId = 'demo-user-123' // In production, get from auth

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [reportsData, xraysData] = await Promise.all([
        base44.getUserMedicalReports(userId),
        base44.getUserXRayAnalyses(userId)
      ])
      setReports(reportsData)
      setXrays(xraysData)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      analyzing: 'bg-blue-100 text-blue-800',
      extracting: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800'
    }
    return colors[status as keyof typeof colors] || colors.completed
  }

  return (
    <Layout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold mb-2">My Reports</h1>
          <p className="text-gray-600">View all your lab reports and X-ray analyses</p>
        </motion.div>

        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="reports" className="gap-2">
              <FileText className="h-4 w-4" />
              Lab Reports ({reports.length})
            </TabsTrigger>
            <TabsTrigger value="xrays" className="gap-2">
              <Image className="h-4 w-4" />
              X-Rays ({xrays.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reports" className="mt-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : reports.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No lab reports yet</h3>
                  <p className="text-gray-600 mb-6">Upload your first lab report to get started</p>
                  <Link to="/upload-report">
                    <Button>Upload Lab Report</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reports.map((report, index) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link to={`/report/${report.id}`}>
                      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-blue-200">
                        <CardHeader>
                          <div className="flex items-start justify-between mb-2">
                            <FileText className="h-8 w-8 text-blue-600" />
                            <span className={`text-xs px-2 py-1 rounded ${getStatusBadge(report.processing_status)}`}>
                              {report.processing_status}
                            </span>
                          </div>
                          <CardTitle className="text-lg line-clamp-2">{report.file_name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <p className="text-gray-600">
                              <span className="font-semibold">Type:</span> {report.report_type || 'Lab Report'}
                            </p>
                            <p className="text-gray-600 flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              {formatDate(report.created_at)}
                            </p>
                            {report.findings.length > 0 && (
                              <div className="flex gap-1 mt-3">
                                {report.findings.slice(0, 5).map((f, i) => (
                                  <span key={i} className="text-lg">{f.indicator}</span>
                                ))}
                                {report.findings.length > 5 && (
                                  <span className="text-xs text-gray-500 self-center">+{report.findings.length - 5}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="xrays" className="mt-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
              </div>
            ) : xrays.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Image className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No X-ray analyses yet</h3>
                  <p className="text-gray-600 mb-6">Upload your first X-ray to get started</p>
                  <Link to="/upload-xray">
                    <Button variant="secondary">Upload X-Ray</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {xrays.map((xray, index) => (
                  <motion.div
                    key={xray.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link to={`/xray/${xray.id}`}>
                      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-purple-200">
                        <CardHeader>
                          <div className="flex items-start justify-between mb-2">
                            <Image className="h-8 w-8 text-purple-600" />
                            <span className={`text-xs px-2 py-1 rounded ${getStatusBadge(xray.processing_status)}`}>
                              {xray.processing_status}
                            </span>
                          </div>
                          <CardTitle className="text-lg">{xray.image_type} X-Ray</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <p className="text-gray-600">
                              <span className="font-semibold">Findings:</span> {xray.findings.length}
                            </p>
                            <p className="text-gray-600 flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              {formatDate(xray.created_at)}
                            </p>
                            {xray.image_url && (
                              <div className="mt-3 rounded overflow-hidden">
                                <img
                                  src={xray.image_url}
                                  alt="X-Ray preview"
                                  className="w-full h-32 object-cover"
                                />
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
