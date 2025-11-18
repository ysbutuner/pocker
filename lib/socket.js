const { Server: SocketIOServer } = require('socket.io')

// Store rooms data
const rooms = new Map()

function initializeSocket(server) {
  const io = new SocketIOServer(server, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  })

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id)

    socket.on('join-room', ({ roomId, username, userId }) => {
      socket.join(roomId)
      
      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          users: [],
          currentStory: '',
          showResults: false,
          isVoting: false,
        })
      }

      const room = rooms.get(roomId)
      const existingUser = room.users.find(u => u.id === userId)
      
      if (!existingUser) {
        const newUser = {
          id: userId,
          name: username,
          vote: null,
          hasVoted: false,
        }
        room.users.push(newUser)
        socket.to(roomId).emit('user-joined', newUser)
      }

      socket.emit('room-state', room)
      io.to(roomId).emit('room-state', room)
    })

    socket.on('vote', ({ roomId, userId, vote }) => {
      const room = rooms.get(roomId)
      if (!room) return

      const user = room.users.find(u => u.id === userId)
      if (user) {
        user.vote = vote
        user.hasVoted = true
      }

      io.to(roomId).emit('vote-received', { userId, vote })
      io.to(roomId).emit('room-state', room)
    })

    socket.on('start-voting', ({ roomId, story }) => {
      const room = rooms.get(roomId)
      if (!room) return

      room.currentStory = story
      room.isVoting = true
      room.showResults = false
      room.users.forEach(u => {
        u.vote = null
        u.hasVoted = false
      })

      io.to(roomId).emit('room-state', room)
    })

    socket.on('show-results', ({ roomId }) => {
      const room = rooms.get(roomId)
      if (!room) return

      room.showResults = true
      io.to(roomId).emit('results-shown')
      io.to(roomId).emit('room-state', room)
    })

    socket.on('new-round', ({ roomId }) => {
      const room = rooms.get(roomId)
      if (!room) return

      // Story'yi temizleme, sadece oylamayı sıfırla
      room.isVoting = true
      room.showResults = false
      room.users.forEach(u => {
        u.vote = null
        u.hasVoted = false
      })

      io.to(roomId).emit('room-state', room)
    })

    socket.on('change-story', ({ roomId, story }) => {
      const room = rooms.get(roomId)
      if (!room) return

      room.currentStory = story
      io.to(roomId).emit('room-state', room)
    })

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id)
      
      // Remove user from all rooms
      rooms.forEach((room, roomId) => {
        const userIndex = room.users.findIndex(u => u.id === socket.id)
        if (userIndex !== -1) {
          room.users.splice(userIndex, 1)
          socket.to(roomId).emit('user-left', socket.id)
          io.to(roomId).emit('room-state', room)
        }
      })
    })
  })

  return io
}

module.exports = { initializeSocket }

