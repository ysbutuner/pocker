interface PokerCardProps {
    value: number | string
    isSelected: boolean
    onClick: () => void
}

export default function PokerCard({ value, isSelected, onClick }: PokerCardProps) {
    return (
        <button
            onClick={onClick}
            className={`
        aspect-[2/3] rounded-lg font-bold text-xl transition-all duration-200
        ${isSelected
                    ? 'bg-primary-600 text-white scale-110 shadow-xl ring-4 ring-primary-300'
                    : 'bg-white text-gray-800 hover:bg-primary-50 hover:scale-105 shadow-md hover:shadow-lg border-2 border-gray-200'
                }
      `}
        >
            {value}
        </button>
    )
}

