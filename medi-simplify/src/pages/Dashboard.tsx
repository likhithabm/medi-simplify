import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Image, Upload, TrendingUp } from 'lucide-react'
import { Layout } from '@/components/shared/Layout'
import { DoctorWarning } from '@/components/shared/DoctorWarning'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { base44 } from '@/services/base44'
import type { MedicalReport, XRayAnalysis } from '@/types'

export default function Dashboard() {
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

  const stats = [
    {
      title: 'Lab Reports',
      value: reports.length,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'X-Ray Analyses',
      value: xrays.length,
      icon: Image,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Total Uploads',
      value: reports.length + xrays.length,
      icon: Upload,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Insights Generated',
      value: reports.length + xrays.length,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ]

  return (
    <Layout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-600">Overview of your medical reports and analyses</p>
        </motion.div>

        <DoctorWarning />

        <div className="grid md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Recent Lab Reports
                </CardTitle>
                <CardDescription>Your latest lab report analyses</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-gray-500">Loading...</p>
                ) : reports.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">No lab reports yet</p>
                    <Link to="/upload-report">
                      <Button size="sm">Upload Your First Report</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reports.slice(0, 3).map((report) => (
                      <Link key={report.id} to={`/report/${report.id}`}>
                        <div className="p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors border border-blue-200">
                          <p className="font-semibold text-blue-900">{report.file_name}</p>
                          <p className="text-sm text-blue-700">{report.report_type || 'Lab Report'}</p>
                          <p className="text-xs text-blue-600 mt-1">
                            {new Date(report.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>
                    ))}
                    {reports.length > 3 && (
                      <Link to="/my-reports">
                        <Button variant="outline" size="sm" className="w-full">
                          View All Reports
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Image className="h-5 w-5 text-purple-600" />
                  Recent X-Ray Analyses
                </CardTitle>
                <CardDescription>Your latest X-ray analyses</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-gray-500">Loading...</p>
                ) : xrays.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">No X-ray analyses yet</p>
                    <Link to="/upload-xray">
                      <Button size="sm" variant="secondary">Upload Your First X-Ray</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {xrays.slice(0, 3).map((xray) => (
                      <Link key={xray.id} to={`/xray/${xray.id}`}>
                        <div className="p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors border border-purple-200">
                          <p className="font-semibold text-purple-900">{xray.image_type} X-Ray</p>
                          <p className="text-sm text-purple-700">{xray.findings.length} findings</p>
                          <p className="text-xs text-purple-600 mt-1">
                            {new Date(xray.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>
                    ))}
                    {xrays.length > 3 && (
                      <Link to="/my-reports">
                        <Button variant="outline" size="sm" className="w-full">
                          View All X-Rays
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="grid md:grid-cols-2 gap-6"
        >
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle>Upload Lab Report</CardTitle>
              <CardDescription>Analyze blood tests, urine tests, and more</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/upload-report">
                <Button className="w-full">Upload Now</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-purple-200 bg-purple-50">
            <CardHeader>
              <CardTitle>Upload X-Ray</CardTitle>
              <CardDescription>Get educational insights from X-ray images</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/upload-xray">
                <Button className="w-full" variant="secondary">Upload Now</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  )
}
