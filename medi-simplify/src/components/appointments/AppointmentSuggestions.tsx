import { Calendar, ExternalLink, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Finding, XRayFinding } from '@/types'

interface AppointmentSuggestionsProps {
  findings?: Finding[]
  xrayFindings?: XRayFinding[]
}

export function AppointmentSuggestions({ findings, xrayFindings }: AppointmentSuggestionsProps) {
  const hasAbnormalFindings = findings?.some(f => f.indicator === '🔴') || 
                              xrayFindings?.some(f => f.severity === 'severe' || f.severity === 'moderate')

  const urgencyLevel = hasAbnormalFindings ? 'high' : 'routine'

  const platforms = [
    {
      name: 'Zocdoc',
      url: 'https://www.zocdoc.com',
      description: 'Find and book appointments with doctors near you'
    },
    {
      name: 'Healthgrades',
      url: 'https://www.healthgrades.com',
      description: 'Search for doctors and read patient reviews'
    },
    {
      name: 'WebMD',
      url: 'https://doctor.webmd.com',
      description: 'Find healthcare providers and specialists'
    }
  ]

  return (
    <Card className={urgencyLevel === 'high' ? 'border-red-200 bg-red-50' : 'border-blue-200 bg-blue-50'}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${urgencyLevel === 'high' ? 'text-red-900' : 'text-blue-900'}`}>
          <Calendar className="h-5 w-5" />
          Doctor Consultation Platforms
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {urgencyLevel === 'high' && (
            <div className="bg-red-100 border-2 border-red-500 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-900">
                  <p className="font-bold mb-1">⚠️ IMPORTANT</p>
                  <p>
                    Some of your results show significant deviations from normal ranges.
                    We strongly recommend scheduling an appointment with a healthcare provider soon.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-3">Find a Doctor Near You:</h4>
            <div className="space-y-3">
              {platforms.map((platform, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{platform.name}</p>
                    <p className="text-sm text-gray-600">{platform.description}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => window.open(platform.url, '_blank')}
                  >
                    Visit
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3">
            <p className="text-sm text-yellow-900">
              <span className="font-semibold">Non-Referral Disclaimer:</span> These are independent
              platforms for finding healthcare providers. MediSimplify does not endorse or receive
              compensation from these services. Always verify credentials and choose providers based
              on your specific needs.
            </p>
          </div>

          <div className="bg-blue-100 border border-blue-300 rounded-lg p-3">
            <p className="text-sm text-blue-900">
              💡 <span className="font-semibold">Tip:</span> When booking an appointment, bring your
              original test results and any questions you have about the findings.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
