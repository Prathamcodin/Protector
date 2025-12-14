import { useState, useEffect } from 'react'
import { NextPage } from 'next'
import Head from 'next/head'
import { useRouter } from 'next/router'
import axios from 'axios'
import Link from 'next/link'
import { BarChart3, Video, AlertCircle, Clock, Loader2, Upload, ArrowRight } from 'lucide-react'

interface Job {
  _id: string
  status: string
  video_filename: string
  created_at: string
  completed_at?: string
  results?: {
    detections: Array<{
      timestamp: number
      person_id: number
      event_label?: string
    }>
  }
}

const DashboardPage: NextPage = () => {
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    processing: 0,
    failed: 0,
    totalDetections: 0,
  })

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  useEffect(() => {
    fetchHistory()
    // Refresh every 5 seconds
    const interval = setInterval(fetchHistory, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/history`)
      setJobs(response.data.jobs || [])
      
      // Calculate stats
      const completed = response.data.jobs.filter((j: Job) => j.status === 'completed').length
      const processing = response.data.jobs.filter((j: Job) => 
        j.status === 'processing' || j.status === 'pending'
      ).length
      const failed = response.data.jobs.filter((j: Job) => j.status === 'failed').length
      
      const totalDetections = response.data.jobs.reduce((sum: number, j: Job) => {
        return sum + (j.results?.detections?.length || 0)
      }, 0)
      
      setStats({
        total: response.data.total || 0,
        completed,
        processing,
        failed,
        totalDetections,
      })
      
      setLoading(false)
    } catch (err) {
      console.error('Failed to fetch history:', err)
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'processing':
      case 'pending':
        return 'bg-blue-100 text-blue-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <>
      <Head>
        <title>Dashboard - SafeEye</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-gray-600">View your video analysis history and statistics</p>
              </div>
              <Link
                href="/upload"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
              >
                <Upload className="h-5 w-5" />
                Upload New Video
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-5 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-lg p-6 border border-blue-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-3 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-600 font-medium">Total Videos</div>
                  <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-lg p-6 border border-green-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3">
                <div className="bg-green-600 p-3 rounded-lg">
                  <Video className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-600 font-medium">Completed</div>
                  <div className="text-2xl font-bold text-green-700">{stats.completed}</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-100 rounded-xl shadow-lg p-6 border border-blue-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500 p-3 rounded-lg">
                  <Loader2 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-600 font-medium">Processing</div>
                  <div className="text-2xl font-bold text-blue-700">{stats.processing}</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl shadow-lg p-6 border border-red-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3">
                <div className="bg-red-600 p-3 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-600 font-medium">Failed</div>
                  <div className="text-2xl font-bold text-red-700">{stats.failed}</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-lg p-6 border border-purple-200 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3">
                <div className="bg-purple-600 p-3 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-600 font-medium">Total Detections</div>
                  <div className="text-2xl font-bold text-purple-700">{stats.totalDetections}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Jobs List */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
              <h2 className="text-2xl font-bold text-white">Recent Jobs</h2>
              <p className="text-blue-100 mt-1">Your video analysis history</p>
            </div>
            {loading ? (
              <div className="p-12 text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600 mb-4" />
                <p className="text-gray-600">Loading history...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="p-12 text-center">
                <Video className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 mb-4">No videos analyzed yet</p>
                <Link
                  href="/upload"
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  Upload your first video →
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {jobs.map((job) => (
                  <div
                    key={job._id}
                    className="p-6 hover:bg-gray-50 transition-all cursor-pointer border-b border-gray-100 last:border-b-0"
                    onClick={() => router.push(`/results/${job._id}`)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {job.video_filename}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                              job.status
                            )}`}
                          >
                            {job.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formatDate(job.created_at)}
                          </span>
                          {job.results?.detections && (
                            <span className="bg-gray-100 px-2 py-1 rounded">
                              {job.results.detections.length} detections
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-blue-600 font-semibold hover:text-blue-700 flex items-center gap-1">
                        View
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}

export default DashboardPage

