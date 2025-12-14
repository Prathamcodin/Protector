import { useState, useEffect, useRef } from 'react'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import Head from 'next/head'
import axios from 'axios'
import Link from 'next/link'
import { Download, AlertCircle, Clock, User, Loader2 } from 'lucide-react'

interface Detection {
  timestamp: number
  person_id: number
  bbox: number[]
  confidence: number
  event_label?: string
  frame_number: number
}

interface ResultsData {
  job_id: string
  status: string
  results: {
    detections: Detection[]
    processed_video_path: string
    total_frames: number
    fps: number
    duration: number
    suspect_matched: boolean
    suspect_matches?: Array<{
      person_id: number
      timestamp: number
      similarity: number
      bbox: number[]
    }>
  }
  created_at: string
  completed_at?: string
}

const ResultsPage: NextPage = () => {
  const router = useRouter()
  const { id } = router.query
  const [data, setData] = useState<ResultsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  useEffect(() => {
    if (id) {
      fetchResults()
      // Poll for updates if processing
      const interval = setInterval(() => {
        fetchResults()
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [id])

  const fetchResults = async () => {
    try {
      const response = await axios.get(`${API_URL}/results/${id}`)
      setData(response.data)
      setLoading(false)
      
      if (response.data.status === 'completed' && videoRef.current) {
        // Load processed video when ready
        const videoPath = response.data.results?.processed_video_path
        if (videoPath) {
          // Extract filename from path
          const filename = videoPath.split('/').pop() || `${id}_processed.mp4`
          videoRef.current.src = `${API_URL}/processed/${filename}`
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch results')
      setLoading(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const exportJSON = () => {
    if (!data?.results) return
    
    const jsonData = {
      job_id: data.job_id,
      detections: data.results.detections,
      summary: {
        total_detections: data.results.detections.length,
        suspect_matched: data.results.suspect_matched,
        duration: data.results.duration,
      },
    }
    
    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `safeye-report-${data.job_id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600 mb-4" />
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 mx-auto text-red-600 mb-4" />
          <p className="text-gray-600">{error || 'Results not found'}</p>
          <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
            Go to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const isProcessing = data.status === 'processing' || data.status === 'pending'
  const detections = data.results?.detections || []
  const theftDetections = detections.filter(d => d.event_label === 'theft-suspect')

  return (
    <>
      <Head>
        <title>Results - SafeEye</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <Link href="/dashboard" className="text-blue-600 hover:text-blue-700">
              ← Back to Dashboard
            </Link>
          </div>

          {isProcessing ? (
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600 mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Processing Video</h2>
              <p className="text-gray-600">
                Your video is being analyzed. This may take a few minutes...
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Analysis Results</h1>
                    <p className="text-gray-600">
                      Job ID: {data.job_id}
                    </p>
                  </div>
                  <button
                    onClick={exportJSON}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Export JSON
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="text-sm text-gray-600 mb-1">Total Detections</div>
                  <div className="text-2xl font-bold text-gray-900">{detections.length}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="text-sm text-gray-600 mb-1">Theft Suspects</div>
                  <div className="text-2xl font-bold text-red-600">{theftDetections.length}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="text-sm text-gray-600 mb-1">Duration</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {data.results ? formatTime(data.results.duration) : 'N/A'}
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <div className="text-sm text-gray-600 mb-1">Suspect Matched</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {data.results?.suspect_matched ? 'Yes' : 'No'}
                  </div>
                </div>
              </div>

              {/* Video Player */}
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Processed Video</h2>
                <div className="relative">
                  <video
                    ref={videoRef}
                    controls
                    className="w-full rounded-lg"
                    style={{ maxHeight: '600px' }}
                  >
                    Your browser does not support the video tag.
                  </video>
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              </div>

              {/* Detections List */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Detections</h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {detections.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No detections found</p>
                  ) : (
                    detections.map((detection, index) => (
                      <div
                        key={index}
                        className={`border rounded-lg p-4 ${
                          detection.event_label === 'theft-suspect'
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <User className="h-4 w-4 text-gray-600" />
                              <span className="font-semibold text-gray-900">
                                Person {detection.person_id}
                              </span>
                              {detection.event_label && (
                                <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                                  {detection.event_label.toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTime(detection.timestamp)}
                              </span>
                              <span>Confidence: {(detection.confidence * 100).toFixed(1)}%</span>
                              <span>Frame: {detection.frame_number}</span>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              BBox: [{detection.bbox.map(b => b.toFixed(1)).join(', ')}]
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  )
}

export default ResultsPage

