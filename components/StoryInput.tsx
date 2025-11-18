'use client'

import { useState } from 'react'

interface StoryInputProps {
  onStartVoting: (story: string) => void
}

export default function StoryInput({ onStartVoting }: StoryInputProps) {
  const [story, setStory] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (story.trim()) {
      onStartVoting(story.trim())
      setStory('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-700 mb-2">Start New Story</h2>
      <input
        type="text"
        value={story}
        onChange={(e) => setStory(e.target.value)}
        placeholder="Enter story description..."
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
      />
      <button
        type="submit"
        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
      >
        Start Voting
      </button>
    </form>
  )
}

