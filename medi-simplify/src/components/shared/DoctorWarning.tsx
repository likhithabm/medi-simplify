import { AlertTriangle } from 'lucide-react'
import { motion } from 'framer-motion'

export function DoctorWarning() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-red-50 border-2 border-red-500 rounded-lg p-4 mb-6"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="text-red-900 font-bold text-lg mb-2">
            ⚠️ IMPORTANT MEDICAL DISCLAIMER
          </h3>
          <div className="text-red-800 space-y-2 text-sm">
            <p className="font-semibold">
              This is an EDUCATIONAL platform only. It is NOT a diagnostic tool.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>This information does NOT replace professional medical advice</li>
              <li>ALWAYS consult a qualified healthcare provider for diagnosis and treatment</li>
              <li>Do NOT use this for medical decisions or self-diagnosis</li>
              <li>In case of emergency, call your local emergency services immediately</li>
            </ul>
            <p className="font-bold mt-3 text-red-900">
              Consult your doctor before making any health-related decisions.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
