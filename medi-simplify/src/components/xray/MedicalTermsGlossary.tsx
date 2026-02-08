import { BookOpen } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { GlossaryTerm } from '@/types'

interface MedicalTermsGlossaryProps {
  terms: GlossaryTerm[]
}

export function MedicalTermsGlossary({ terms }: MedicalTermsGlossaryProps) {
  return (
    <Card className="border-purple-200 bg-purple-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-purple-900">
          <BookOpen className="h-5 w-5" />
          Medical Terms Glossary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {terms.map((term, index) => (
            <div key={index} className="bg-white p-4 rounded-lg border border-purple-200">
              <h4 className="font-bold text-purple-900 mb-2">{term.term}</h4>
              <p className="text-sm text-purple-800 mb-3">{term.definition}</p>
              {term.relatedTerms.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs text-purple-600 font-semibold">Related:</span>
                  {term.relatedTerms.map((related, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded"
                    >
                      {related}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="bg-blue-100 border border-blue-300 rounded-lg p-3">
            <p className="text-sm text-blue-900">
              📚 These definitions are simplified for educational purposes. Consult medical professionals for accurate clinical interpretations.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
