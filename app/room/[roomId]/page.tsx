'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { io, Socket } from 'socket.io-client'
import PokerCard from '@/components/PokerCard'
import UserList from '@/components/UserList'
import StoryInput from '@/components/StoryInput'

interface User {
  id: string
  name: string
  vote: number | string | null
  hasVoted: boolean
}

interface RoomState {
  users: User[]
  currentStory: string
  showResults: boolean
  isVoting: boolean
}

const POKER_CARDS = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, '?', '☕']

export default function RoomPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const roomId = params.roomId as string
  const username = searchParams.get('username') || 'Anonymous'
  
  const [socket, setSocket] = useState<Socket | null>(null)
  const [roomState, setRoomState] = useState<RoomState>({
    users: [],
    currentStory: '',
    showResults: false,
    isVoting: false,
  })
  const [selectedCard, setSelectedCard] = useState<number | string | null>(null)
  const [userId, setUserId] = useState<string>('')
  const [isEditingStory, setIsEditingStory] = useState(false)
  const [newStory, setNewStory] = useState('')
  const [showShareLink, setShowShareLink] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    const newSocket = io({
      path: '/api/socket',
      transports: ['websocket'],
    })
    
    socketRef.current = newSocket
    setSocket(newSocket)

    newSocket.on('connect', () => {
      const id = newSocket.id
      setUserId(id)
      newSocket.emit('join-room', { roomId, username, userId: id })
    })

    newSocket.on('room-state', (state: RoomState) => {
      setRoomState(state)
      const currentUser = state.users.find(u => u.id === userId)
      if (currentUser?.hasVoted && state.isVoting) {
        setSelectedCard(currentUser.vote)
      } else if (!state.isVoting) {
        setSelectedCard(null)
      }
    })

    newSocket.on('user-joined', (user: User) => {
      setRoomState(prev => ({
        ...prev,
        users: [...prev.users, user],
      }))
    })

    newSocket.on('user-left', (userId: string) => {
      setRoomState(prev => ({
        ...prev,
        users: prev.users.filter(u => u.id !== userId),
      }))
    })

    newSocket.on('vote-received', (data: { userId: string; vote: number | string }) => {
      setRoomState(prev => ({
        ...prev,
        users: prev.users.map(u =>
          u.id === data.userId ? { ...u, vote: data.vote, hasVoted: true } : u
        ),
      }))
    })

    newSocket.on('results-shown', () => {
      setRoomState(prev => ({ ...prev, showResults: true }))
    })

    newSocket.on('new-round', () => {
      setRoomState(prev => ({
        ...prev,
        showResults: false,
        isVoting: true,
        users: prev.users.map(u => ({ ...u, vote: null, hasVoted: false })),
      }))
      setSelectedCard(null)
    })

    return () => {
      newSocket.disconnect()
    }
  }, [roomId, username])

  const handleCardSelect = (card: number | string) => {
    if (!socket || !roomState.isVoting) return
    setSelectedCard(card)
    socket.emit('vote', { roomId, userId, vote: card })
  }

  const handleStartVoting = (story: string) => {
    if (!socket) return
    socket.emit('start-voting', { roomId, story })
  }

  const handleShowResults = () => {
    if (!socket) return
    socket.emit('show-results', { roomId })
  }

  const handleNewRound = () => {
    if (!socket) return
    socket.emit('new-round', { roomId })
  }

  const handleChangeStory = () => {
    if (!socket || !newStory.trim()) return
    socket.emit('change-story', { roomId, story: newStory.trim() })
    setIsEditingStory(false)
    setNewStory('')
  }

  const handleCopyLink = () => {
    const url = `${window.location.origin}/room/${roomId}`
    navigator.clipboard.writeText(url)
    setShowShareLink(true)
    setTimeout(() => setShowShareLink(false), 2000)
  }

  const currentUser = roomState.users.find(u => u.id === userId)
  const allVoted = roomState.users.length > 0 && roomState.users.every(u => u.hasVoted || u.id === userId)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Scrum Poker</h1>
              <p className="text-gray-600">Room: <span className="font-mono font-semibold">{roomId}</span></p>
              {roomState.currentStory && (
                <div className="mt-3">
                  {isEditingStory ? (
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={newStory}
                        onChange={(e) => setNewStory(e.target.value)}
                        placeholder="Enter new story..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') handleChangeStory()
                        }}
                      />
                      <button
                        onClick={handleChangeStory}
                        className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingStory(false)
                          setNewStory('')
                        }}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <p className="text-lg font-semibold text-gray-900">
                        Story: <span className="text-primary-600">{roomState.currentStory}</span>
                      </p>
                      <button
                        onClick={() => {
                          setIsEditingStory(true)
                          setNewStory(roomState.currentStory)
                        }}
                        className="text-sm text-primary-600 hover:text-primary-700 underline"
                      >
                        Change
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="text-right space-y-2">
              <div>
                <p className="text-sm text-gray-500">You are:</p>
                <p className="text-lg font-semibold text-primary-600">{username}</p>
              </div>
              <button
                onClick={handleCopyLink}
                className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                {showShareLink ? '✓ Copied!' : 'Share Link'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Story Input - Only show if no story exists */}
            {!roomState.currentStory && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <StoryInput onStartVoting={handleStartVoting} />
              </div>
            )}

            {/* Poker Cards */}
            {roomState.isVoting && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Select Your Estimate</h2>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-13 gap-3">
                  {POKER_CARDS.map((card) => (
                    <PokerCard
                      key={card}
                      value={card}
                      isSelected={selectedCard === card}
                      onClick={() => handleCardSelect(card)}
                    />
                  ))}
                </div>
                {selectedCard !== null && (
                  <p className="mt-4 text-center text-gray-600">
                    You selected: <span className="font-bold text-primary-600">{selectedCard}</span>
                  </p>
                )}
              </div>
            )}

            {/* Results */}
            {roomState.showResults && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Results</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {roomState.users.map((user) => (
                    <div
                      key={user.id}
                      className="bg-gray-50 rounded-lg p-4 text-center border-2 border-gray-200"
                    >
                      <p className="text-sm text-gray-600 mb-1">{user.name}</p>
                      <p className="text-2xl font-bold text-primary-600">
                        {user.vote !== null ? user.vote : '—'}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={handleNewRound}
                    className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    New Round (Same Story)
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {roomState.isVoting && allVoted && !roomState.showResults && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <button
                  onClick={handleShowResults}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Show Results
                </button>
              </div>
            )}
          </div>

          {/* Sidebar - User List */}
          <div className="lg:col-span-1">
            <UserList users={roomState.users} currentUserId={userId} />
          </div>
        </div>
      </div>
    </div>
  )
}

