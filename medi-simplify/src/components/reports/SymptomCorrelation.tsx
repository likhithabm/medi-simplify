import { motion } from 'framer-motion'
import { AlertCircle, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { SymptomCorrelationData } from '@/types'

interface SymptomCorrelationProps {
  data: SymptomCorrelationData
}

export function SymptomCorrelation({ data }: SymptomCorrelationProps) {
  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-purple-200 bg-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-900">
            <Activity className="h-5 w-5" />
            Symptom Correlation Checker
          </CardTitle>
          <p className="text-sm text-purple-700 mt-2">
            Educational information about how common symptoms may sometimes relate to lab parameters.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.selected_symptoms.length > 0 && (
            <div className="bg-white p-3 rounded-lg border border-purple-200">
              <p className="text-sm font-semibold text-purple-900 mb-2">Common Symptoms Analyzed:</p>
              <div className="flex flex-wrap gap-2">
                {data.selected_symptoms.map((symptom, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          )}

          {data.correlations.map((correlation, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 rounded-lg border border-purple-200"
            >
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-purple-900 text-lg">{correlation.symptom}</h4>
                <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getConfidenceColor(correlation.confidence)}`}>
                  {correlation.confidence} confidence
                </span>
              </div>
              
              <p className="text-sm text-gray-700 mb-3">
                {correlation.possible_association}
              </p>

              {correlation.related_parameters.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-gray-600 mb-1">Related Parameters:</p>
                  <div className="flex flex-wrap gap-2">
                    {correlation.related_parameters.map((param, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs border border-blue-200"
                      >
                        {param}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                <p className="text-xs text-yellow-900">
                  💡 {correlation.note}
                </p>
              </div>
            </motion.div>
          ))}

          <div className="bg-red-100 border border-red-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-900 mb-1">Important Disclaimer</p>
                <p className="text-xs text-red-800">
                  {data.strong_disclaimer}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
