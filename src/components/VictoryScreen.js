// Victory Screen Component
import { supabase } from '../lib/supabase.js';

const { useState } = window.React;
const h = window.React.createElement;

export function VictoryScreen({ scores, roomId }) {
    const [showDetails, setShowDetails] = useState(null);
    const [restarting, setRestarting] = useState(false);

    const handlePlayAgain = async () => {
        setRestarting(true);
        try {
            // Reset room to lobby
            await supabase
                .from('rooms')
                .update({
                    current_phase: 'LOBBY',
                    round_number: 0,
                    active_sheriff_id: null
                })
                .eq('id', roomId);

            // Reset all players
            await supabase
                .from('players')
                .update({
                    is_sheriff: false,
                    gold: 50,
                    score: 0,
                    apples_count: 0,
                    cheese_count: 0,
                    bread_count: 0,
                    chicken_count: 0
                })
                .eq('room_id', roomId);

            // Clear hands
            const { data: players } = await supabase
                .from('players')
                .select('id')
                .eq('room_id', roomId);

            if (players) {
                await Promise.all(
                    players.map(p =>
                        supabase
                            .from('hands')
                            .update({
                                cards_json: [],
                                bag_cards_json: [],
                                declared_type: null,
                                declared_count: null
                            })
                            .eq('player_id', p.id)
                    )
                );
            }

            // Delete market deck
            await supabase
                .from('market_deck')
                .delete()
                .eq('room_id', roomId);

            alert('Game reset! Returning to lobby...');
        } catch (err) {
            alert(err.message);
        } finally {
            setRestarting(false);
        }
    };

    return h('div', {
        className: 'fixed inset-0 bg-gradient-to-b from-amber-900 to-black flex items-center justify-center p-4 z-50'
    },
        h('div', {
            className: 'bg-gradient-to-b from-amber-800 to-amber-950 rounded-2xl p-8 max-w-2xl w-full border-4 border-yellow-600 shadow-2xl'
        },
            // Confetti effect (simple CSS animation)
            h('div', {
                className: 'text-center mb-8'
            },
                h('div', {
                    className: 'text-6xl mb-4 animate-bounce'
                }, '👑'),
                h('h1', {
                    className: 'text-5xl font-medieval text-yellow-300 mb-2'
                }, 'Game Over!'),
                h('p', {
                    className: 'text-amber-200'
                }, 'Final Standings')
            ),

            // Leaderboard
            h('div', {
                className: 'space-y-3 mb-8'
            },
                ...scores.map((score, index) =>
                    h('div', {
                        key: score.playerId,
                        className: `flex items-center gap-4 bg-black/30 rounded-lg p-4 border-2 transition-all cursor-pointer ${index === 0 ? 'border-yellow-400 bg-yellow-900/20' : 'border-amber-700'
                            } hover:bg-black/50`,
                        onClick: () => setShowDetails(showDetails === score.playerId ? null : score.playerId)
                    },
                        // Rank
                        h('div', {
                            className: 'flex items-center gap-2'
                        },
                            index === 0 && h('span', {
                                className: 'text-4xl'
                            }, '👑'),
                            h('span', {
                                className: `text-2xl font-bold ${index === 0 ? 'text-yellow-300' : 'text-amber-400'
                                    }`
                            }, `#${index + 1}`)
                        ),

                        // Avatar
                        h('div', {
                            className: 'w-12 h-12 bg-amber-900 rounded-full flex items-center justify-center text-2xl'
                        }, score.name.charAt(0).toUpperCase()),

                        // Name and Score
                        h('div', {
                            className: 'flex-1'
                        },
                            h('p', {
                                className: 'text-white font-semibold text-lg'
                            }, score.name),
                            h('p', {
                                className: 'text-yellow-400 text-sm'
                            }, `${Math.round(score.finalScore)} points`)
                        ),

                        // Expand icon
                        h('span', {
                            className: 'text-amber-400'
                        }, showDetails === score.playerId ? '▼' : '▶')
                    ),

                    // Details (expanded)
                    showDetails === score.playerId && h('div', {
                        key: `${score.playerId}-details`,
                        className: 'bg-amber-950/50 rounded-lg p-4 ml-12 border-l-4 border-yellow-600'
                    },
                        h('p', {
                            className: 'text-amber-200 text-sm mb-2'
                        }, `Base Score: ${Math.round(score.baseScore)} points`),
                        score.bonuses.length > 0 && h('div', {
                            className: 'space-y-1'
                        },
                            h('p', {
                                className: 'text-yellow-300 text-sm font-semibold'
                            }, 'Bonuses:'),
                            ...score.bonuses.map((bonus, i) =>
                                h('p', {
                                    key: i,
                                    className: 'text-green-300 text-sm ml-4'
                                }, `+ ${Math.round(bonus.amount)} (${bonus.type})`)
                            )
                        )
                    )
                )
            ),

            // Actions
            h('div', {
                className: 'flex gap-3'
            },
                h('button', {
                    onClick: handlePlayAgain,
                    disabled: restarting,
                    className: 'flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                }, restarting ? 'Restarting...' : '🔄 Play Again'),

                h('button', {
                    onClick: () => window.location.reload(),
                    className: 'flex-1 bg-red-800 hover:bg-red-700 text-white font-bold py-4 rounded-lg transition-all'
                }, '🚪 Leave Game')
            )
        )
    );
}
