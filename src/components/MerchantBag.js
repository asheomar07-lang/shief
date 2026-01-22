// Merchant Bag Component
import { supabase } from '../lib/supabase.js';
import { LEGAL_GOODS } from '../lib/cardData.js';

const { useState } = window.React;
const h = window.React.createElement;

export function MerchantBag({ hand, playerId, roomId, onComplete }) {
    const [selectedCards, setSelectedCards] = useState([]);
    const [declaredType, setDeclaredType] = useState('APPLE');
    const [declaredCount, setDeclaredCount] = useState(1);
    const [loading, setLoading] = useState(false);

    const cards = hand?.cards_json || [];

    const toggleCard = (card) => {
        setSelectedCards(prev => {
            const exists = prev.find(c => c.uniqueId === card.uniqueId);
            if (exists) {
                return prev.filter(c => c.uniqueId !== card.uniqueId);
            } else if (prev.length < 5) {
                return [...prev, card];
            }
            return prev;
        });
    };

    const handleSubmit = async () => {
        if (selectedCards.length === 0) {
            alert('Select at least 1 card');
            return;
        }

        setLoading(true);

        try {
            // Update hand with bag cards and declaration
            await supabase
                .from('hands')
                .update({
                    bag_cards_json: selectedCards,
                    declared_type: declaredType,
                    declared_count: declaredCount
                })
                .eq('player_id', playerId);

            // Log action
            await supabase
                .from('game_actions')
                .insert({
                    room_id: roomId,
                    player_id: playerId,
                    action_type: 'DECLARE',
                    payload: {
                        declaredType,
                        declaredCount,
                        actualCount: selectedCards.length
                    }
                });

            onComplete();
        } catch (err) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    return h('div', {
        className: 'bg-gradient-to-b from-amber-800 to-amber-900 rounded-xl p-6 border-2 border-yellow-600'
    },
        h('h2', {
            className: 'text-3xl font-medieval text-yellow-300 mb-4 text-center'
        }, '🎒 Load Your Bag'),

        h('p', {
            className: 'text-amber-200 text-center mb-6'
        }, 'Select 1-5 cards to put in your bag, then declare what you\'re carrying'),

        // Card Selection
        h('div', {
            className: 'mb-6'
        },
            h('p', {
                className: 'text-yellow-300 font-semibold mb-3'
            }, `Selected: ${selectedCards.length}/5`),
            h('div', {
                className: 'grid grid-cols-3 sm:grid-cols-5 gap-2'
            },
                ...cards.map((card, index) => {
                    const isSelected = selectedCards.find(c => c.uniqueId === card.uniqueId);
                    return h('div', {
                        key: card.uniqueId || index,
                        onClick: () => toggleCard(card),
                        className: `cursor-pointer rounded-lg p-2 transition-all transform ${isSelected
                                ? 'ring-2 ring-yellow-400 scale-105'
                                : 'hover:scale-105'
                            } ${card.isContraband ? 'bg-gradient-to-b from-red-800 to-red-950 border-2 border-red-600' : 'bg-gradient-to-b from-green-800 to-green-950 border-2 border-green-600'}`
                    },
                        h('p', {
                            className: 'text-white text-xs font-semibold text-center mb-1'
                        }, card.name),
                        h('p', {
                            className: 'text-yellow-400 text-sm font-bold text-center'
                        }, `${card.value} 🪙`)
                    );
                })
            )
        ),

        // Declaration
        h('div', {
            className: 'bg-black/30 rounded-lg p-4 mb-6'
        },
            h('h3', {
                className: 'text-yellow-300 font-semibold mb-3'
            }, 'Your Declaration'),

            h('div', {
                className: 'grid grid-cols-2 gap-4'
            },
                // Type selection
                h('div', null,
                    h('label', {
                        className: 'block text-amber-200 text-sm mb-2'
                    }, 'Declare Type'),
                    h('select', {
                        value: declaredType,
                        onChange: (e) => setDeclaredType(e.target.value),
                        className: 'w-full px-3 py-2 rounded-lg bg-amber-950 border-2 border-yellow-600 text-white'
                    },
                        ...LEGAL_GOODS.map(good =>
                            h('option', {
                                key: good.type,
                                value: good.type
                            }, good.name)
                        )
                    )
                ),

                // Count selection
                h('div', null,
                    h('label', {
                        className: 'block text-amber-200 text-sm mb-2'
                    }, 'Declare Count'),
                    h('select', {
                        value: declaredCount,
                        onChange: (e) => setDeclaredCount(parseInt(e.target.value)),
                        className: 'w-full px-3 py-2 rounded-lg bg-amber-950 border-2 border-yellow-600 text-white'
                    },
                        ...[1, 2, 3, 4, 5].map(num =>
                            h('option', {
                                key: num,
                                value: num
                            }, num)
                        )
                    )
                )
            ),

            h('p', {
                className: 'text-amber-300 text-sm mt-3 text-center'
            }, `You will declare: "${declaredCount} ${LEGAL_GOODS.find(g => g.type === declaredType)?.name}"`)
        ),

        // Submit Button
        h('button', {
            onClick: handleSubmit,
            disabled: loading || selectedCards.length === 0,
            className: 'w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed'
        }, loading ? 'Submitting...' : 'Submit Declaration')
    );
}
