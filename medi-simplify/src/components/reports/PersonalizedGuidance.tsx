import { motion } from 'framer-motion'
import { User, Target, GraduationCap, Briefcase, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { PersonalizedGuidance as PersonalizedGuidanceType } from '@/types'

interface PersonalizedGuidanceProps {
  data: PersonalizedGuidanceType
}

export function PersonalizedGuidance({ data }: PersonalizedGuidanceProps) {
  const getProfileIcon = () => {
    switch (data.user_profile) {
      case 'student': return <GraduationCap className="h-6 w-6" />
      case 'working adult': return <Briefcase className="h-6 w-6" />
      case 'elderly': return <Users className="h-6 w-6" />
      default: return <User className="h-6 w-6" />
    }
  }

  const getProfileColor = () => {
    switch (data.user_profile) {
      case 'student': return 'from-blue-500 to-cyan-500'
      case 'working adult': return 'from-purple-500 to-pink-500'
      case 'elderly': return 'from-green-500 to-teal-500'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getProfileLabel = () => {
    switch (data.user_profile) {
      case 'student': return 'Student'
      case 'working adult': return 'Working Adult'
      case 'elderly': return 'Elderly'
      default: return 'User'
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-violet-200 bg-violet-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-violet-900">
            <User className="h-5 w-5" />
            What Does This Mean for Me?
          </CardTitle>
          <p className="text-sm text-violet-700 mt-2">
            Personalized educational guidance based on your lifestyle profile.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Profile Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`bg-gradient-to-r ${getProfileColor()} p-6 rounded-lg text-white text-center`}
          >
            <div className="flex justify-center mb-3">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                {getProfileIcon()}
              </div>
            </div>
            <p className="text-2xl font-bold">{getProfileLabel()}</p>
            <p className="text-sm opacity-90 mt-1">Your personalized health insights</p>
          </motion.div>

          {/* Personalized Explanation */}
          <div className="bg-white p-4 rounded-lg border border-violet-200">
            <h4 className="font-bold text-violet-900 mb-3 flex items-center gap-2">
              <span className="text-xl">💡</span>
              Understanding Your Results
            </h4>
            <div className="space-y-3">
              {data.personalized_explanation.map((point, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 p-3 bg-violet-50 rounded-lg"
                >
                  <span className="flex-shrink-0 w-6 h-6 bg-violet-200 text-violet-900 rounded-full flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </span>
                  <p className="text-sm text-gray-700">{point}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Focus Areas */}
          <div className="bg-white p-4 rounded-lg border border-violet-200">
            <h4 className="font-bold text-violet-900 mb-3 flex items-center gap-2">
              <Target className="h-5 w-5" />
              Key Focus Areas for You
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {data.focus_areas.map((area, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className="flex items-center gap-2 p-2 bg-violet-50 rounded-lg"
                >
                  <span className="text-violet-600">✓</span>
                  <span className="text-sm text-gray-700">{area}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Profile Disclaimer */}
          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4">
            <p className="text-xs text-yellow-900">
              <span className="font-semibold">👤 Personalization Note:</span> {data.profile_disclaimer}
            </p>
          </div>

          {/* Action Encouragement */}
          <div className="bg-gradient-to-r from-violet-100 to-purple-100 border border-violet-200 rounded-lg p-4 text-center">
            <p className="text-sm font-semibold text-violet-900 mb-1">🎯 Take Action</p>
            <p className="text-xs text-violet-800">
              Use these insights to have more informed conversations with your healthcare provider. They can help you create a personalized wellness plan that fits your lifestyle.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
