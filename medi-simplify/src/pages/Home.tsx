import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Image, Activity, Shield, Brain, Zap } from 'lucide-react'
import { Layout } from '@/components/shared/Layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Home() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced AI simplifies complex medical reports into plain language'
    },
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'Your data is secure with row-level security and encryption'
    },
    {
      icon: Zap,
      title: 'Instant Results',
      description: 'Get simplified explanations in seconds with smart caching'
    },
    {
      icon: Activity,
      title: 'Visual Indicators',
      description: 'Easy-to-understand 🟢🟡🔴 indicators for all test results'
    }
  ]

  return (
    <Layout>
      <div className="space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6"
        >
          <div className="flex justify-center">
            <Activity className="h-20 w-20 text-blue-600" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Welcome to MediSimplify
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your AI-powered medical education platform that transforms complex lab reports and X-rays
            into simple, understandable insights.
          </p>
          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-yellow-900">
              📚 Educational Platform Only - Not for Medical Diagnosis
            </p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-blue-200">
              <CardHeader>
                <FileText className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Lab Report Analysis</CardTitle>
                <CardDescription>
                  Upload your lab reports (PDF, images, or text) and get simplified explanations
                  with visual charts and health indicators.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link to="/upload-report">
                  <Button className="w-full">Upload Lab Report</Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-purple-200">
              <CardHeader>
                <Image className="h-12 w-12 text-purple-600 mb-4" />
                <CardTitle>X-Ray Analysis</CardTitle>
                <CardDescription>
                  Upload X-ray images and receive educational insights with annotated regions,
                  medical glossary, and medicine information.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link to="/upload-xray">
                  <Button className="w-full" variant="secondary">Upload X-Ray</Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
            >
              <Card className="text-center h-full">
                <CardHeader>
                  <feature.icon className="h-10 w-10 mx-auto text-blue-600 mb-2" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-white text-center"
        >
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg mb-6 opacity-90">
            Upload your first medical report and experience the power of AI-simplified healthcare education.
          </p>
          <Link to="/dashboard">
            <Button size="lg" variant="secondary">
              Go to Dashboard
            </Button>
          </Link>
        </motion.div>
      </div>
    </Layout>
  )
}
