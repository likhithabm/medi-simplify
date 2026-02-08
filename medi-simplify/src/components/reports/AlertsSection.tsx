import { AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { motion } from 'framer-motion'

interface AlertsSectionProps {
  alerts: string[]
}

export function AlertsSection({ alerts }: AlertsSectionProps) {
  if (alerts.length === 0) return null

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-900">
          <AlertTriangle className="h-5 w-5" />
          Important Alerts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.map((alert, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 rounded-lg border border-orange-200"
            >
              <p className="text-sm text-orange-900">{alert}</p>
            </motion.div>
          ))}
          <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg">
            <p className="text-sm font-semibold text-red-900">
              ⚠️ Please consult your doctor to discuss these findings.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
