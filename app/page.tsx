'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function Home() {
    const [roomId, setRoomId] = useState('')
    const [username, setUsername] = useState('')
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        // URL'den room ID varsa otomatik doldur
        const urlRoomId = searchParams.get('room')
        if (urlRoomId) {
            setRoomId(urlRoomId)
        }
    }, [searchParams])

    const createRoom = () => {
        if (!username.trim()) {
            alert('Please enter your name')
            return
        }
        const newRoomId = Math.floor(10000000 + Math.random() * 90000000).toString()
        router.push(`/room/${newRoomId}?username=${encodeURIComponent(username)}`)
    }

    const joinRoom = () => {
        if (!username.trim() || !roomId.trim()) {
            alert('Please enter your name and room ID')
            return
        }
        router.push(`/room/${roomId}?username=${encodeURIComponent(username)}`)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold text-gray-900">Scrum Poker</h1>
                    <p className="text-gray-600">
                        Set up your planning poker in seconds and start estimating story points
                    </p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                            Your Name
                        </label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your name"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                            onKeyPress={(e) => {
                                if (e.key === 'Enter' && roomId) joinRoom()
                                else if (e.key === 'Enter') createRoom()
                            }}
                        />
                    </div>

                    <div>
                        <label htmlFor="roomId" className="block text-sm font-medium text-gray-700 mb-2">
                            Room ID (optional)
                        </label>
                        <input
                            id="roomId"
                            type="text"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            placeholder="Enter room ID to join"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') joinRoom()
                            }}
                        />
                    </div>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={createRoom}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-md hover:shadow-lg"
                        >
                            Create New Room
                        </button>
                        {roomId && (
                            <button
                                onClick={joinRoom}
                                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-md hover:shadow-lg"
                            >
                                Join Room
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

