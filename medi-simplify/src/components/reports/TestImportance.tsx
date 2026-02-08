import { motion } from 'framer-motion'
import { BookOpen, Lightbulb } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { TestImportance as TestImportanceType } from '@/types'

interface TestImportanceProps {
  tests: TestImportanceType[]
}

export function TestImportance({ tests }: TestImportanceProps) {
  return (
    <div className="space-y-6">
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <BookOpen className="h-5 w-5" />
            Understanding Your Tests
          </CardTitle>
          <p className="text-sm text-blue-700 mt-2">
            Learn why each test exists and what it helps doctors understand about your health.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {tests.map((test, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 rounded-lg border border-blue-200"
            >
              <h4 className="font-bold text-blue-900 text-lg mb-3 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-700">
                  {index + 1}
                </span>
                {test.test_name}
              </h4>
              
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                    <span className="text-blue-600">❓</span> Why This Test Exists
                  </p>
                  <p className="text-sm text-gray-700 pl-5">
                    {test.why_test_exists}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                    <span className="text-green-600">🎯</span> What It Affects
                  </p>
                  <p className="text-sm text-gray-700 pl-5">
                    {test.what_it_affects}
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-xs font-semibold text-blue-900 mb-1 flex items-center gap-1">
                    <Lightbulb className="h-3 w-3" />
                    Learning Note
                  </p>
                  <p className="text-xs text-blue-800">
                    {test.learning_note}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}

          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4">
            <p className="text-xs text-yellow-900">
              <span className="font-semibold">📚 Health Literacy:</span> Understanding what each test measures helps you have more informed conversations with your healthcare provider. This information is educational and does not replace professional medical interpretation.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
