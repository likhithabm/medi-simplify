import { useState, useEffect } from 'react'
import { Apple, Info, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { aiService } from '@/services/ai'

interface DietPlanGeneratorProps {
  context: string
  findings?: Array<{ indicator: string }>
}

export function DietPlanGenerator({ context, findings }: DietPlanGeneratorProps) {
  const [loading, setLoading] = useState(true)
  const [dietPlan, setDietPlan] = useState<{
    foods_to_include: Array<{ food: string; reason: string }>
    foods_to_limit: Array<{ food: string; reason: string }>
    nutrients: Array<{ name: string; benefit: string }>
    disclaimer: string
  } | null>(null)

  useEffect(() => {
    loadDietPlan()
  }, [context])

  const loadDietPlan = async () => {
    try {
      const plan = await aiService.generateDietPlan(context)
      setDietPlan(plan)
    } catch (error) {
      console.error('Failed to generate diet plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const hasAbnormalFindings = findings?.some(f => f.indicator !== '🟢')

  if (loading) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-2" />
          <p className="text-green-900">Generating wellness guidance...</p>
        </CardContent>
      </Card>
    )
  }

  if (!dietPlan) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="py-12 text-center">
          <p className="text-green-900">Unable to generate diet plan</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-green-200 bg-green-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-900">
          <Apple className="h-5 w-5" />
          General Wellness Nutrition Education
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Foods to Include */}
          <div className="bg-white p-4 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-900 mb-3">Foods to Include:</h4>
            <ul className="space-y-2">
              {dietPlan.foods_to_include.map((item, index) => (
                <li key={index} className="text-sm text-green-900">
                  <span className="font-semibold">{item.food}:</span> {item.reason}
                </li>
              ))}
            </ul>
          </div>

          {/* Foods to Limit */}
          <div className="bg-white p-4 rounded-lg border border-orange-200">
            <h4 className="font-semibold text-orange-900 mb-3">Foods to Limit:</h4>
            <ul className="space-y-2">
              {dietPlan.foods_to_limit.map((item, index) => (
                <li key={index} className="text-sm text-orange-900">
                  <span className="font-semibold">{item.food}:</span> {item.reason}
                </li>
              ))}
            </ul>
          </div>

          {/* Key Nutrients */}
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-3">Key Nutrients:</h4>
            <ul className="space-y-2">
              {dietPlan.nutrients.map((item, index) => (
                <li key={index} className="text-sm text-blue-900">
                  <span className="font-semibold">{item.name}:</span> {item.benefit}
                </li>
              ))}
            </ul>
          </div>

          {hasAbnormalFindings && (
            <div className="bg-orange-100 border border-orange-300 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <Info className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-orange-900">
                  <p className="font-semibold mb-1">Important Note:</p>
                  <p>
                    Some of your test results are outside normal ranges. Please consult your doctor
                    or a registered dietitian for personalized dietary recommendations based on your
                    specific health needs.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-red-100 border border-red-300 rounded-lg p-3">
            <p className="text-sm font-semibold text-red-900">
              {dietPlan.disclaimer}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
