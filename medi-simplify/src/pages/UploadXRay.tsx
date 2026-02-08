import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, Image as ImageIcon, Loader2 } from 'lucide-react'
import { Layout } from '@/components/shared/Layout'
import { DoctorWarning } from '@/components/shared/DoctorWarning'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { base44 } from '@/services/base44'
import { aiService } from '@/services/ai'
import { formatFileSize } from '@/lib/utils'

export default function UploadXRay() {
  const [file, setFile] = useState<File | null>(null)
  const [imageType, setImageType] = useState('chest')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')
  const navigate = useNavigate()
  const { toast } = useToast()

  const userId = 'demo-user-123' // In production, get from auth

  const imageTypes = [
    { value: 'chest', label: 'Chest X-Ray' },
    { value: 'hand', label: 'Hand X-Ray' },
    { value: 'foot', label: 'Foot X-Ray' },
    { value: 'spine', label: 'Spine X-Ray' },
    { value: 'skull', label: 'Skull X-Ray' },
    { value: 'abdomen', label: 'Abdomen X-Ray' },
    { value: 'other', label: 'Other' }
  ]

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      const validTypes = ['image/png', 'image/jpeg']
      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: 'Invalid file type',
          description: 'Please upload PNG or JPG images only',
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
    let detectedImageType = imageType // Start with user selection
    
    try {
      console.log('=== STARTING X-RAY UPLOAD ===')
      console.log('File:', file.name, file.size, 'bytes', file.type)
      console.log('Image Type (user selected):', imageType)
      console.log('User ID:', userId)
      
      setProgress('Uploading image...')
      console.log('Step 1: Uploading file to storage...')
      const imageUrl = await base44.uploadFile(file, userId)
      console.log('✓ File uploaded:', imageUrl)
      
      // CRITICAL: Verify image URL is not null
      if (!imageUrl) {
        throw new Error('CRITICAL: Image upload failed - URL is null')
      }

      // Step 2: Auto-detect body part type (NO GUESSING)
      setProgress('Detecting body part...')
      console.log('Step 2: Classifying image type...')
      const classification = await aiService.classifyImageType(imageUrl)
      console.log('✓ Classification:', classification)
      console.log('  - Detected type:', classification.detected_image_type)
      console.log('  - Confidence:', classification.confidence)
      console.log('  - Reasoning:', classification.visual_reasoning)
      
      // Use detected type if confidence is medium or high
      if (classification.confidence === 'high' || classification.confidence === 'medium') {
        detectedImageType = classification.detected_image_type
        console.log('✓ Using detected type:', detectedImageType)
      } else {
        // Low confidence - keep user selection or mark as uncertain
        detectedImageType = classification.detected_image_type === 'uncertain' ? 'uncertain' : imageType
        console.log('⚠ Low confidence - using:', detectedImageType)
      }

      setProgress('Creating analysis record...')
      console.log('Step 3: Creating X-ray analysis record with type:', detectedImageType)
      const analysis = await base44.createXRayAnalysis({
        user_id: userId,
        image_url: imageUrl,
        image_type: detectedImageType,
        processing_status: 'analyzing',
        findings: [],
        medicine_info: [],
        glossary: [],
        recommendations: []
      })
      console.log('✓ Analysis record created:', analysis.id)

      setProgress('Analyzing X-ray with AI...')
      console.log('Step 4: Analyzing X-ray with AI...')
      const aiAnalysis = await aiService.analyzeXRay({
        imageUrl,
        imageType: detectedImageType
      })
      console.log('✓ AI analysis complete:', aiAnalysis)

      setProgress('Saving results...')
      console.log('Step 5: Updating analysis with results...')
      await base44.updateXRayAnalysis(analysis.id, {
        findings: aiAnalysis.findings,
        medicine_info: aiAnalysis.medicineInfo,
        glossary: aiAnalysis.glossary,
        recommendations: aiAnalysis.recommendations,
        follow_up_suggestions: aiAnalysis.followUpSuggestions,
        reminder_templates: aiAnalysis.reminderTemplates,
        processing_status: 'completed'
      })
      console.log('✓ Results saved successfully with ALL fields')
      console.log('=== UPLOAD COMPLETE ===')

      toast({
        title: 'Success!',
        description: 'Your X-ray has been analyzed successfully'
      })

      navigate(`/xray/${analysis.id}`)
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
          <h1 className="text-4xl font-bold mb-2">Upload X-Ray Image</h1>
          <p className="text-gray-600">Upload your X-ray for AI-powered educational analysis</p>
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
                <ImageIcon className="h-5 w-5 text-purple-600" />
                Select Your X-Ray Image
              </CardTitle>
              <CardDescription>
                Supported formats: PNG, JPG (Max 10MB)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="block text-sm font-semibold mb-2">X-Ray Type</label>
                <select
                  value={imageType}
                  onChange={(e) => setImageType(e.target.value)}
                  disabled={uploading}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {imageTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-500 transition-colors">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-semibold mb-2">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {file ? formatFileSize(file.size) : 'PNG or JPG up to 10MB'}
                  </p>
                </label>
              </div>

              {file && !uploading && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-sm text-purple-900">
                    <span className="font-semibold">Selected:</span> {file.name} ({formatFileSize(file.size)})
                  </p>
                </div>
              )}

              {uploading && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-purple-900">{progress}</p>
                      <p className="text-xs text-purple-700 mt-1">Please wait, this may take a moment...</p>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="w-full"
                size="lg"
                variant="secondary"
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Analyze X-Ray
                  </>
                )}
              </Button>

              <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4">
                <p className="text-sm text-yellow-900">
                  <span className="font-semibold">Privacy Note:</span> Your X-ray images are encrypted and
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
          <Card className="bg-gradient-to-r from-purple-50 to-pink-50">
            <CardHeader>
              <CardTitle>What you'll receive:</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="text-purple-600">•</span>
                  <p className="text-sm">Interactive X-ray viewer with annotated regions</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-600">•</span>
                  <p className="text-sm">Educational findings with severity indicators</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-600">•</span>
                  <p className="text-sm">Medical terms glossary in plain language</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-600">•</span>
                  <p className="text-sm">Medicine information (educational, not prescriptions)</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-600">•</span>
                  <p className="text-sm">Doctor consultation recommendations</p>
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  )
}
