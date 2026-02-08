import { motion } from 'framer-motion'
import { Heart, Moon, Activity, Brain } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { LifestyleCoach as LifestyleCoachType } from '@/types'

interface LifestyleCoachProps {
  data: LifestyleCoachType
}

export function LifestyleCoach({ data }: LifestyleCoachProps) {
  return (
    <div className="space-y-6">
      <Card className="border-pink-200 bg-pink-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-pink-900">
            <Heart className="h-5 w-5" />
            Lifestyle Coach
          </CardTitle>
          <p className="text-sm text-pink-700 mt-2">
            General wellness suggestions for sleep, activity, and stress management.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Sleep Suggestions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-4 rounded-lg border border-pink-200"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Moon className="h-5 w-5 text-purple-600" />
              </div>
              <h4 className="font-bold text-pink-900">Sleep Habits</h4>
            </div>
            <ul className="space-y-2">
              {data.sleep_suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-purple-600 mt-0.5">•</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Activity Suggestions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-4 rounded-lg border border-pink-200"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Activity className="h-5 w-5 text-green-600" />
              </div>
              <h4 className="font-bold text-pink-900">Physical Activity</h4>
            </div>
            <ul className="space-y-2">
              {data.activity_suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-green-600 mt-0.5">•</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Stress Management */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-4 rounded-lg border border-pink-200"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Brain className="h-5 w-5 text-blue-600" />
              </div>
              <h4 className="font-bold text-pink-900">Stress Management</h4>
            </div>
            <ul className="space-y-2">
              {data.stress_management_tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Disclaimer */}
          <div className="bg-pink-100 border border-pink-300 rounded-lg p-4">
            <p className="text-xs text-pink-900">
              <span className="font-semibold">💡 Remember:</span> {data.lifestyle_disclaimer}
            </p>
          </div>

          {/* Encouragement */}
          <div className="bg-gradient-to-r from-pink-100 to-purple-100 border border-pink-200 rounded-lg p-4 text-center">
            <p className="text-sm font-semibold text-pink-900 mb-1">🌟 Small Steps, Big Impact</p>
            <p className="text-xs text-pink-800">
              Consistency matters more than perfection. Choose one or two suggestions to start with, and build from there!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
