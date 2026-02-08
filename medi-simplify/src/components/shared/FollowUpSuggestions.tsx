import { useState, useEffect } from 'react'
import { Calendar, Bell, Activity, Heart, Loader2, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { aiService } from '@/services/ai'

interface FollowUpSuggestionsProps {
  type: 'lab_report' | 'xray'
  findings: any[]
}

export function FollowUpSuggestions({ type, findings }: FollowUpSuggestionsProps) {
  const [loading, setLoading] = useState(true)
  const [analysis, setAnalysis] = useState<any>(null)
  const [showReminders, setShowReminders] = useState(false)

  useEffect(() => {
    loadFollowUpAnalysis()
  }, [type, findings])

  const loadFollowUpAnalysis = async () => {
    try {
      const result = await aiService.generateFollowUpAnalysis({ type, findings })
      setAnalysis(result)
    } catch (error) {
      console.error('Failed to generate follow-up analysis:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeIcon = (followUpType: string) => {
    switch (followUpType) {
      case 'retest': return <Activity className="h-5 w-5" />
      case 'doctor_visit': return <Heart className="h-5 w-5" />
      case 'next_test': return <Activity className="h-5 w-5" />
      case 'lifestyle': return <Heart className="h-5 w-5" />
      default: return <Calendar className="h-5 w-5" />
    }
  }

  const getTypeColor = (followUpType: string) => {
    switch (followUpType) {
      case 'retest': return 'bg-blue-50 border-blue-200 text-blue-900'
      case 'doctor_visit': return 'bg-purple-50 border-purple-200 text-purple-900'
      case 'next_test': return 'bg-green-50 border-green-200 text-green-900'
      case 'lifestyle': return 'bg-orange-50 border-orange-200 text-orange-900'
      default: return 'bg-gray-50 border-gray-200 text-gray-900'
    }
  }

  const getTimelineColor = (timeline: string) => {
    if (timeline.includes('immediate')) return 'text-red-600 font-semibold'
    if (timeline.includes('1 month')) return 'text-orange-600 font-semibold'
    return 'text-gray-600'
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-gray-600">Generating follow-up suggestions...</p>
        </CardContent>
      </Card>
    )
  }

  if (!analysis) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-600">Unable to generate follow-up suggestions</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Educational Analysis */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-900">Educational Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-blue-900">{analysis.educational_analysis.summary}</p>
          
          <div className="space-y-3">
            {analysis.educational_analysis.key_observations.map((obs: any, index: number) => (
              <div key={index} className="bg-white p-3 rounded-lg border border-blue-200">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-blue-900">{obs.label}</h4>
                  <span className={`text-xs px-2 py-1 rounded ${
                    obs.status.includes('typical') || obs.status.includes('common') 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {obs.status}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{obs.observation}</p>
                <p className="text-xs text-gray-500 mt-1">Confidence: {obs.confidence}</p>
              </div>
            ))}
          </div>

          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3">
            <p className="text-xs font-semibold text-yellow-900">
              ⚠️ {analysis.educational_analysis.doctor_warning}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Follow-Up Suggestions */}
      <Card className="border-purple-200 bg-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-900">
            <Calendar className="h-5 w-5" />
            Smart Follow-Up Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-purple-900">{analysis.follow_up_suggestions.follow_up_summary}</p>

          <div className="space-y-3">
            {analysis.follow_up_suggestions.recommended_follow_ups.map((followUp: any, index: number) => (
              <div key={index} className={`p-4 rounded-lg border ${getTypeColor(followUp.type)}`}>
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getTypeIcon(followUp.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-1">{followUp.message}</p>
                    <div className="flex items-center gap-4 text-xs">
                      <span className={getTimelineColor(followUp.suggested_timeline)}>
                        Timeline: {followUp.suggested_timeline}
                      </span>
                      <span className="text-gray-600">
                        Confidence: {followUp.confidence_level}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-red-100 border border-red-300 rounded-lg p-3">
            <p className="text-xs font-semibold text-red-900">
              ⚠️ {analysis.follow_up_suggestions.doctor_warning}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Reminder Templates (Opt-in) */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-900">
            <Bell className="h-5 w-5" />
            Optional Reminder Templates
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white p-4 rounded-lg border border-green-200">
            <div className="flex items-start gap-2 mb-3">
              <AlertCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-900">
                <p className="font-semibold mb-1">These are templates only</p>
                <p>Reminders are NOT automatically sent. You must opt-in and set them up manually if desired.</p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReminders(!showReminders)}
              className="w-full"
            >
              {showReminders ? 'Hide' : 'View'} Reminder Templates
            </Button>
          </div>

          {showReminders && (
            <div className="space-y-3">
              {/* App Notification Template */}
              <div className="bg-white p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  App Notification Template
                </h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Title:</span>
                    <p className="text-gray-900">{analysis.reminder_templates.app_notification.title}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Message:</span>
                    <p className="text-gray-900">{analysis.reminder_templates.app_notification.message}</p>
                  </div>
                  <div className="bg-yellow-100 border border-yellow-300 rounded p-2 mt-2">
                    <p className="text-xs text-yellow-900">
                      {analysis.reminder_templates.app_notification.doctor_warning}
                    </p>
                  </div>
                </div>
              </div>

              {/* Email Template */}
              <div className="bg-white p-4 rounded-lg border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Email Template
                </h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Subject:</span>
                    <p className="text-gray-900">{analysis.reminder_templates.email.subject}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Message:</span>
                    <p className="text-gray-900">{analysis.reminder_templates.email.message}</p>
                  </div>
                  <div className="bg-yellow-100 border border-yellow-300 rounded p-2 mt-2">
                    <p className="text-xs text-yellow-900">
                      {analysis.reminder_templates.email.doctor_warning}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-orange-100 border border-orange-300 rounded-lg p-3">
            <p className="text-xs font-semibold text-orange-900">
              💡 Note: You can copy these templates to set up your own reminders using your calendar or reminder app.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
