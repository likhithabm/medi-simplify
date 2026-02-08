import { Pill, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { MedicineInfo } from '@/types'

interface MedicineInformationProps {
  medicines: MedicineInfo[]
}

export function MedicineInformation({ medicines }: MedicineInformationProps) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-900">
          <Pill className="h-5 w-5" />
          Medicine Education (NOT Prescriptions)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-red-100 border-2 border-red-500 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-900">
                <p className="font-bold mb-1">⚠️ CRITICAL WARNING</p>
                <p>
                  This is EDUCATIONAL information only. This is NOT a prescription or medical advice.
                  NEVER take any medication without consulting a qualified healthcare provider.
                  Self-medication can be dangerous.
                </p>
              </div>
            </div>
          </div>

          {medicines.map((medicine, index) => (
            <div key={index} className="bg-white p-4 rounded-lg border border-red-200">
              <h4 className="font-bold text-red-900 mb-2">{medicine.name}</h4>
              
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold text-red-800 mb-1">Purpose:</p>
                  <p className="text-red-700">{medicine.purpose}</p>
                </div>

                <div>
                  <p className="font-semibold text-red-800 mb-1">Common Uses (Educational):</p>
                  <ul className="list-disc list-inside space-y-1 text-red-700">
                    {medicine.commonUses.map((use, idx) => (
                      <li key={idx}>{use}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-semibold text-red-800 mb-1">Possible Side Effects:</p>
                  <ul className="list-disc list-inside space-y-1 text-red-700">
                    {medicine.sideEffects.map((effect, idx) => (
                      <li key={idx}>{effect}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-yellow-100 border border-yellow-400 rounded p-2">
                  <p className="font-semibold text-yellow-900 text-xs">
                    ⚠️ {medicine.warning}
                  </p>
                </div>
              </div>
            </div>
          ))}

          <div className="bg-red-100 border-2 border-red-500 rounded-lg p-4">
            <p className="text-sm font-bold text-red-900 text-center">
              🚫 DO NOT use this information to self-medicate. Always consult your doctor or pharmacist.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
