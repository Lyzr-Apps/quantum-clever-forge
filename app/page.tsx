'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Copy, Download, Share2, Loader2 } from 'lucide-react'
import parseLLMJson from '@/utils/jsonParser'

const MOODS = [
  { value: 'happy', label: 'Happy' },
  { value: 'sad', label: 'Sad' },
  { value: 'romantic', label: 'Romantic' },
  { value: 'mysterious', label: 'Mysterious' },
  { value: 'haiku', label: 'Haiku' },
  { value: 'philosophical', label: 'Philosophical' },
  { value: 'whimsical', label: 'Whimsical' },
  { value: 'dark', label: 'Dark' },
]

interface PoemResponse {
  poem: string
  title: string
  mood: string
  line_count: number
  confidence: number
}

export default function HomePage() {
  const [topic, setTopic] = useState('')
  const [mood, setMood] = useState('happy')
  const [loading, setLoading] = useState(false)
  const [poem, setPoem] = useState<PoemResponse | null>(null)
  const [error, setError] = useState('')

  async function handleGeneratePoem(e: React.FormEvent) {
    e.preventDefault()
    if (!topic.trim()) return

    setLoading(true)
    setError('')
    setPoem(null)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate a ${mood} poem about: ${topic}`,
          agent_id: '68fcf850a39d463331e036a9',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate poem')
      }

      const result = await response.json()
      const poemData = parseLLMJson(result.response || result.data || '', null)

      if (poemData && poemData.poem) {
        setPoem(poemData)
      } else {
        setError('Failed to parse poem response')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    if (!poem) return
    const text = `${poem.title}\n\n${poem.poem}`
    navigator.clipboard.writeText(text)
  }

  function handleDownload() {
    if (!poem) return
    const text = `${poem.title}\n\n${poem.poem}`
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text))
    element.setAttribute('download', `${poem.title || 'poem'}.txt`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  function handleShare() {
    if (!poem) return
    const text = `${poem.title}\n\n${poem.poem}`
    if (navigator.share) {
      navigator.share({
        title: poem.title,
        text: text,
      }).catch(() => {})
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-serif font-bold text-slate-900 mb-2">
            Poem Generator
          </h1>
          <p className="text-lg text-slate-600">
            Create beautiful poems with a single click
          </p>
        </div>

        {/* Input Panel */}
        <Card className="shadow-lg border-0 bg-white mb-8">
          <CardHeader className="pb-4">
            <CardTitle className="text-slate-900">Create Your Poem</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGeneratePoem} className="space-y-5">
              <div>
                <label htmlFor="topic" className="block text-sm font-medium text-slate-700 mb-2">
                  Topic or Theme
                </label>
                <Input
                  id="topic"
                  type="text"
                  placeholder="e.g., autumn leaves, love, hope..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="h-12 text-base border-slate-200 focus:border-slate-400 focus:ring-slate-400"
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="mood" className="block text-sm font-medium text-slate-700 mb-2">
                  Mood or Style
                </label>
                <Select value={mood} onValueChange={setMood} disabled={loading}>
                  <SelectTrigger id="mood" className="h-12 text-base border-slate-200 focus:border-slate-400 focus:ring-slate-400">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-slate-200">
                    {MOODS.map((m) => (
                      <SelectItem key={m.value} value={m.value} className="text-slate-900">
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                disabled={loading || !topic.trim()}
                className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-base rounded-lg transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Poem'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg mb-8">
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Poem Display */}
        {poem && (
          <Card className="shadow-lg border-0 bg-white">
            <CardHeader className="pb-6 border-b border-slate-100">
              <CardTitle className="text-3xl font-serif text-slate-900">
                {poem.title}
              </CardTitle>
              <p className="text-sm text-slate-500 mt-2">
                {poem.mood} • {poem.line_count} lines
              </p>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="font-serif text-lg text-slate-800 whitespace-pre-wrap leading-relaxed mb-8">
                {poem.poem}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-center pt-6 border-t border-slate-100">
                <Button
                  onClick={handleCopy}
                  variant="outline"
                  className="flex items-center gap-2 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                  title="Copy poem"
                >
                  <Copy className="h-4 w-4" />
                  <span className="hidden sm:inline">Copy</span>
                </Button>
                <Button
                  onClick={handleDownload}
                  variant="outline"
                  className="flex items-center gap-2 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                  title="Download as text file"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Download</span>
                </Button>
                <Button
                  onClick={handleShare}
                  variant="outline"
                  className="flex items-center gap-2 border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                  title="Share poem"
                >
                  <Share2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Share</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
