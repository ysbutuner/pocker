# Scrum Poker - Planning Poker Online

A real-time planning poker application built with Next.js, TypeScript, Socket.io, and TailwindCSS. Set up your planning poker sessions in seconds and start estimating story points with your team.

## Features

- 🎯 Real-time collaboration with Socket.io
- 🎴 Fibonacci sequence poker cards (0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, ?, ☕)
- 👥 Multi-user support with live participant list
- 📊 Results visualization
- 🎨 Modern, clean UI with TailwindCSS
- ⚡ Fast and responsive

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Create or Join a Room**
   - Enter your name
   - Create a new room or join an existing one with a room ID

2. **Start Voting**
   - Enter a story description
   - Click "Start Voting"

3. **Select Your Estimate**
   - Choose a poker card that represents your estimate
   - Wait for all participants to vote

4. **View Results**
   - Once everyone has voted, click "Show Results"
   - See all estimates from the team

5. **New Round**
   - Click "New Round" to start estimating the next story

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Socket.io** - Real-time communication
- **TailwindCSS** - Styling
- **Node.js** - Server runtime

## Project Structure

```
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   ├── page.tsx              # Home page
│   └── room/
│       └── [roomId]/
│           └── page.tsx      # Room page
├── components/
│   ├── PokerCard.tsx         # Poker card component
│   ├── UserList.tsx          # Participant list
│   └── StoryInput.tsx        # Story input form
├── lib/
│   └── socket.js             # Socket.io server logic
└── server.js                 # Custom Next.js server
```

## License

MIT

