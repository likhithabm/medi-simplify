import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { XRayFinding } from '@/types'
import { mockBackend } from '@/services/mockBackend'

interface XRayViewerProps {
  imageUrl: string
  findings: XRayFinding[]
}

export function XRayViewer({ imageUrl, findings }: XRayViewerProps) {
  const [selectedFinding, setSelectedFinding] = useState<XRayFinding | null>(null)
  const [displayUrl, setDisplayUrl] = useState<string>('')
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    // Handle mock:// URLs by converting to base64
    if (imageUrl.startsWith('mock://')) {
      const base64Data = mockBackend.getFileData(imageUrl)
      if (base64Data) {
        setDisplayUrl(base64Data)
      } else {
        console.error('Mock image data not found for:', imageUrl)
        setImageError(true)
      }
    } else {
      // Use URL directly for production
      setDisplayUrl(imageUrl)
    }
  }, [imageUrl])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'normal': return 'bg-green-500'
      case 'mild': return 'bg-yellow-500'
      case 'moderate': return 'bg-orange-500'
      case 'severe': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>X-Ray Image Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="relative bg-black rounded-lg overflow-hidden min-h-[400px] flex items-center justify-center">
            {imageError ? (
              <div className="text-center p-8">
                <p className="text-white mb-2">Unable to load image</p>
                <p className="text-gray-400 text-sm">Image URL: {imageUrl}</p>
              </div>
            ) : displayUrl ? (
              <>
                <img
                  src={displayUrl}
                  alt="X-Ray"
                  className="w-full h-auto max-h-[600px] object-contain"
                  onError={() => {
                    console.error('Image failed to load:', displayUrl)
                    setImageError(true)
                  }}
                />
                {findings.map((finding, index) => (
                  finding.coordinates && (
                    <div
                      key={index}
                      className={`absolute border-2 cursor-pointer transition-all ${
                        selectedFinding === finding ? 'border-blue-500 border-4' : 'border-yellow-400'
                      }`}
                      style={{
                        left: `${finding.coordinates.x}%`,
                        top: `${finding.coordinates.y}%`,
                        width: `${finding.coordinates.width}%`,
                        height: `${finding.coordinates.height}%`,
                      }}
                      onClick={() => setSelectedFinding(finding)}
                      onMouseEnter={() => setSelectedFinding(finding)}
                      onMouseLeave={() => setSelectedFinding(null)}
                    />
                  )
                ))}
              </>
            ) : (
              <div className="text-white">Loading image...</div>
            )}
          </div>

          {selectedFinding && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">{selectedFinding.region}</h4>
              <p className="text-sm text-blue-800 mb-2">{selectedFinding.observation}</p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Severity:</span>
                  <span className={`px-2 py-1 rounded text-white ${getSeverityColor(selectedFinding.severity)}`}>
                    {selectedFinding.severity}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Confidence:</span>
                  <span className="font-semibold">{(selectedFinding.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3">
            <p className="text-sm font-semibold text-yellow-900">
              💡 {findings.some(f => f.coordinates) ? 'Click on highlighted regions to see detailed observations.' : 'Visual description provided below.'} This is for educational purposes only.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
