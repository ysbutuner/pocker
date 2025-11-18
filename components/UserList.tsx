interface User {
    id: string
    name: string
    vote: number | string | null
    hasVoted: boolean
}

interface UserListProps {
    users: User[]
    currentUserId: string
}

export default function UserList({ users, currentUserId }: UserListProps) {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
                Participants ({users.length})
            </h2>
            <div className="space-y-3">
                {users.map((user) => (
                    <div
                        key={user.id}
                        className={`
              p-3 rounded-lg border-2 transition-colors
              ${user.id === currentUserId
                                ? 'bg-primary-50 border-primary-300'
                                : 'bg-gray-50 border-gray-200'
                            }
            `}
                    >
                        <div className="flex items-center justify-between">
                            <span className="font-medium text-gray-900">
                                {user.name}
                                {user.id === currentUserId && (
                                    <span className="ml-2 text-xs text-primary-600">(You)</span>
                                )}
                            </span>
                            <span
                                className={`
                  text-sm font-semibold
                  ${user.hasVoted
                                        ? 'text-green-600'
                                        : 'text-gray-400'
                                    }
                `}
                            >
                                {user.hasVoted ? '✓' : '○'}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

