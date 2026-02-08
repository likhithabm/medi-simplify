import { motion } from 'framer-motion'
import { Scale, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { BMIChecker as BMICheckerType } from '@/types'

interface BMICheckerProps {
  data: BMICheckerType
}

export function BMIChecker({ data }: BMICheckerProps) {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'underweight': return 'text-blue-600 bg-blue-100 border-blue-300'
      case 'typical range': return 'text-green-600 bg-green-100 border-green-300'
      case 'higher than typical range': return 'text-orange-600 bg-orange-100 border-orange-300'
      default: return 'text-gray-600 bg-gray-100 border-gray-300'
    }
  }

  const getBMIRangePosition = (bmi: number) => {
    // Calculate position on a scale from 15 to 35
    const min = 15
    const max = 35
    const position = ((bmi - min) / (max - min)) * 100
    return Math.max(0, Math.min(100, position))
  }

  return (
    <div className="space-y-6">
      <Card className="border-indigo-200 bg-indigo-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-900">
            <Scale className="h-5 w-5" />
            BMI Checker (Educational)
          </CardTitle>
          <p className="text-sm text-indigo-700 mt-2">
            Body Mass Index is a general health indicator based on height and weight.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* BMI Value Display */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-lg border-2 border-indigo-200 text-center"
          >
            <p className="text-sm text-gray-600 mb-2">Your BMI</p>
            <p className="text-5xl font-bold text-indigo-900 mb-3">{data.bmi_value}</p>
            <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold border-2 ${getCategoryColor(data.bmi_category)}`}>
              {data.bmi_category.charAt(0).toUpperCase() + data.bmi_category.slice(1)}
            </span>
          </motion.div>

          {/* BMI Scale Visualization */}
          <div className="bg-white p-4 rounded-lg border border-indigo-200">
            <p className="text-xs font-semibold text-gray-600 mb-3 text-center">BMI Scale</p>
            <div className="relative h-8 bg-gradient-to-r from-blue-300 via-green-300 to-orange-300 rounded-full">
              {/* Markers */}
              <div className="absolute top-0 left-0 w-full h-full flex justify-between items-center px-2">
                <span className="text-xs font-bold text-blue-800">15</span>
                <span className="text-xs font-bold text-green-800">18.5</span>
                <span className="text-xs font-bold text-green-800">25</span>
                <span className="text-xs font-bold text-orange-800">35</span>
              </div>
              {/* User's BMI Indicator */}
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-indigo-900 border-2 border-white rounded-full shadow-lg"
                style={{ left: `${getBMIRangePosition(data.bmi_value)}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-600">
              <span>Underweight</span>
              <span>Typical</span>
              <span>Higher</span>
            </div>
          </div>

          {/* Explanation */}
          <div className="bg-white p-4 rounded-lg border border-indigo-200">
            <p className="text-sm font-semibold text-indigo-900 mb-2">What This Means:</p>
            <p className="text-sm text-gray-700">
              {data.simple_explanation}
            </p>
          </div>

          {/* Gender Info */}
          <div className="bg-indigo-100 p-3 rounded-lg border border-indigo-200">
            <p className="text-xs text-indigo-900">
              <span className="font-semibold">Profile:</span> {data.gender === 'male' ? 'Male' : 'Female'}
            </p>
          </div>

          {/* Disclaimer */}
          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-yellow-900 mb-1">Important Note</p>
                <p className="text-xs text-yellow-800">
                  {data.bmi_disclaimer}
                </p>
              </div>
            </div>
          </div>

          {/* Educational Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-xs text-blue-900">
              <span className="font-semibold">💡 Did you know?</span> BMI doesn't account for muscle mass, bone density, or body composition. Athletes and very active individuals may have higher BMI due to muscle, which is healthy. Always discuss your results with a healthcare provider for personalized guidance.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
