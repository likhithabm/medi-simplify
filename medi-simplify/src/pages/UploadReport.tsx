import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, FileText, Loader2 } from 'lucide-react'
import { Layout } from '@/components/shared/Layout'
import { DoctorWarning } from '@/components/shared/DoctorWarning'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { base44 } from '@/services/base44'
import { aiService } from '@/services/ai'
import { generateHash, normalizeText, formatFileSize } from '@/lib/utils'

export default function UploadReport() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')
  const navigate = useNavigate()
  const { toast } = useToast()

  const userId = 'demo-user-123' // In production, get from auth

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'text/plain']
      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: 'Invalid file type',
          description: 'Please upload PDF, PNG, JPG, or TXT files only',
          variant: 'destructive'
        })
        return
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Please upload files smaller than 10MB',
          variant: 'destructive'
        })
        return
      }
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    try {
      console.log('=== STARTING LAB REPORT UPLOAD ===')
      console.log('File:', file.name, file.size, 'bytes', file.type)
      console.log('User ID:', userId)
      
      setProgress('Uploading file...')
      console.log('Step 1: Uploading file to storage...')
      const fileUrl = await base44.uploadFile(file, userId)
      console.log('✓ File uploaded:', fileUrl)

      setProgress('Creating report record...')
      console.log('Step 2: Creating medical report record...')
      const report = await base44.createMedicalReport({
        user_id: userId,
        file_name: file.name,
        file_url: fileUrl,
        file_type: file.type,
        file_size: file.size,
        processing_status: 'extracting',
        findings: [],
        recommendations: [],
        alerts: [],
        chart_data: [],
        input_hash: ''
      })
      console.log('✓ Report record created:', report.id)

      setProgress('Extracting text...')
      console.log('Step 3: Extracting text from file...')
      let extractedText = ''
      if (file.type.startsWith('image/')) {
        extractedText = await aiService.extractTextFromImage(fileUrl)
      } else if (file.type === 'text/plain') {
        extractedText = await file.text()
      } else {
        extractedText = await file.text()
      }
      console.log('✓ Text extracted, length:', extractedText.length)

      const normalized = normalizeText(extractedText)
      const hash = await generateHash(normalized)
      console.log('✓ Text normalized and hashed:', hash)

      await base44.updateMedicalReport(report.id, {
        extracted_text: extractedText,
        normalized_text: normalized,
        input_hash: hash
      })
      console.log('✓ Report updated with extracted text')

      setProgress('Checking cache...')
      console.log('Step 4: Checking for cached analysis...')
      const cached = await base44.getMedicalReportByHash(hash, userId)
      
      if (cached && cached.id !== report.id && cached.processing_status === 'completed') {
        console.log('✓ Found cached analysis, reusing results')
        setProgress('Using cached analysis...')
        await base44.updateMedicalReport(report.id, {
          report_type: cached.report_type,
          findings: cached.findings,
          recommendations: cached.recommendations,
          alerts: cached.alerts,
          chart_data: cached.chart_data,
          processing_status: 'completed'
        })
      } else {
        console.log('No cache found, performing new analysis')
        setProgress('Analyzing with AI...')
        await base44.updateMedicalReport(report.id, {
          processing_status: 'analyzing'
        })

        console.log('Step 5: Analyzing with AI...')
        const analysis = await aiService.analyzeLabReport({
          text: extractedText
        })
        console.log('✓ AI analysis complete:', analysis)

        setProgress('Saving results...')
        console.log('Step 6: Saving analysis results...')
        await base44.updateMedicalReport(report.id, {
          report_type: analysis.reportType,
          findings: analysis.findings,
          recommendations: analysis.recommendations,
          alerts: analysis.alerts,
          chart_data: analysis.chartData,
          follow_up_suggestions: analysis.followUpSuggestions,
          reminder_templates: analysis.reminderTemplates,
          symptom_correlation: analysis.symptomCorrelation,
          test_importance: analysis.testImportance,
          bmi_checker: analysis.bmiChecker,
          lifestyle_coach: analysis.lifestyleCoach,
          personalized_guidance: analysis.personalizedGuidance,
          processing_status: 'completed'
        })
        console.log('✓ Results saved successfully with all features including BMI, lifestyle, and personalized guidance')
      }
      
      console.log('=== UPLOAD COMPLETE ===')

      toast({
        title: 'Success!',
        description: 'Your report has been analyzed successfully'
      })

      navigate(`/report/${report.id}`)
    } catch (error) {
      console.error('=== UPLOAD FAILED ===')
      console.error('Error details:', error)
      console.error('Error message:', error instanceof Error ? error.message : String(error))
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      
      toast({
        title: 'Upload failed',
        description: `Error: ${errorMessage}. Check console for details.`,
        variant: 'destructive'
      })
    } finally {
      setUploading(false)
      setProgress('')
    }
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold mb-2">Upload Lab Report</h1>
          <p className="text-gray-600">Upload your lab report for AI-powered simplification</p>
        </motion.div>

        <DoctorWarning />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Select Your Lab Report
              </CardTitle>
              <CardDescription>
                Supported formats: PDF, PNG, JPG, TXT (Max 10MB)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg,.txt"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-semibold mb-2">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {file ? formatFileSize(file.size) : 'PDF, PNG, JPG, or TXT up to 10MB'}
                  </p>
                </label>
              </div>

              {file && !uploading && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">
                    <span className="font-semibold">Selected:</span> {file.name} ({formatFileSize(file.size)})
                  </p>
                </div>
              )}

              {uploading && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-blue-900">{progress}</p>
                      <p className="text-xs text-blue-700 mt-1">Please wait, this may take a moment...</p>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="w-full"
                size="lg"
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Analyze Report
                  </>
                )}
              </Button>

              <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4">
                <p className="text-sm text-yellow-900">
                  <span className="font-semibold">Privacy Note:</span> Your reports are encrypted and
                  protected with row-level security. Only you can access your data.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardHeader>
              <CardTitle>What happens next?</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</span>
                  <p className="text-sm">Your file is securely uploaded and encrypted</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</span>
                  <p className="text-sm">AI extracts and analyzes the medical data</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</span>
                  <p className="text-sm">Results are simplified with 🟢🟡🔴 indicators</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</span>
                  <p className="text-sm">You receive charts, explanations, and recommendations</p>
                </li>
              </ol>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  )
}
