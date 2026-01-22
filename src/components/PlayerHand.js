// Player Hand Component
const { useState } = window.React;
const h = window.React.createElement;

export function PlayerHand({ hand, playerId }) {
    const [selectedCards, setSelectedCards] = useState([]);

    const cards = hand?.cards_json || [];

    const toggleCard = (cardId) => {
        setSelectedCards(prev =>
            prev.includes(cardId)
                ? prev.filter(id => id !== cardId)
                : [...prev, cardId]
        );
    };

    return h('div', {
        className: 'max-w-6xl mx-auto'
    },
        h('div', {
            className: 'flex items-center justify-between mb-2'
        },
            h('h3', {
                className: 'text-yellow-300 font-semibold'
            }, 'Your Hand'),
            h('p', {
                className: 'text-amber-300 text-sm'
            }, `${cards.length} cards`)
        ),

        h('div', {
            className: 'flex gap-2 overflow-x-auto pb-2'
        },
            cards.length === 0 ?
                h('p', {
                    className: 'text-amber-400 text-sm'
                }, 'No cards in hand') :
                cards.map((card, index) =>
                    h('div', {
                        key: card.uniqueId || index,
                        onClick: () => toggleCard(card.uniqueId),
                        className: `flex-shrink-0 w-20 h-28 rounded-lg cursor-pointer transition-all transform ${selectedCards.includes(card.uniqueId)
                                ? 'ring-2 ring-yellow-400 -translate-y-2'
                                : 'hover:-translate-y-1'
                            } ${card.isContraband ? 'bg-gradient-to-b from-red-800 to-red-950 border-2 border-red-600' : 'bg-gradient-to-b from-green-800 to-green-950 border-2 border-green-600'}`
                    },
                        h('div', {
                            className: 'p-2 h-full flex flex-col justify-between'
                        },
                            h('p', {
                                className: 'text-white text-xs font-semibold text-center'
                            }, card.name),
                            h('p', {
                                className: 'text-yellow-400 text-lg font-bold text-center'
                            }, `${card.value} 🪙`)
                        )
                    )
                )
        )
    );
}
