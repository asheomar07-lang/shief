// Main Game Board Component
import { supabase } from '../lib/supabase.js';
import { GAME_PHASES, getCurrentMerchant, advancePhase, rotateSheriff, resolveInspection } from '../lib/gameLogic.js';
import { calculateFinalScores } from '../lib/scoringLogic.js';
import { PlayerHand } from './PlayerHand.js';
import { MerchantBag } from './MerchantBag.js';
import { SheriffInspection } from './SheriffInspection.js';
import { VictoryScreen } from './VictoryScreen.js';

const { useState, useEffect } = window.React;
const h = window.React.createElement;

export function GameBoard({ room, player }) {
    const [players, setPlayers] = useState([]);
    const [hand, setHand] = useState(null);
    const [currentMerchant, setCurrentMerchant] = useState(null);
    const [gameActions, setGameActions] = useState([]);
    const [finalScores, setFinalScores] = useState(null);

    // Subscribe to game state
    useEffect(() => {
        if (!room) return;

        // Fetch initial state
        const fetchState = async () => {
            const [playersRes, handRes, actionsRes] = await Promise.all([
                supabase.from('players').select('*').eq('room_id', room.id).order('position'),
                supabase.from('hands').select('*').eq('player_id', player.id).single(),
                supabase.from('game_actions').select('*').eq('room_id', room.id).order('created_at', { ascending: false }).limit(20)
            ]);

            if (playersRes.data) setPlayers(playersRes.data);
            if (handRes.data) setHand(handRes.data);
            if (actionsRes.data) setGameActions(actionsRes.data);
        };

        fetchState();

        // Subscribe to players
        const playersChannel = supabase
            .channel(`game_players:${room.id}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'players',
                filter: `room_id=eq.${room.id}`
            }, (payload) => {
                if (payload.eventType === 'UPDATE') {
                    setPlayers(prev => prev.map(p => p.id === payload.new.id ? payload.new : p));
                }
            })
            .subscribe();

        // Subscribe to hand
        const handChannel = supabase
            .channel(`hand:${player.id}`)
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'hands',
                filter: `player_id=eq.${player.id}`
            }, (payload) => {
                setHand(payload.new);
            })
            .subscribe();

        // Subscribe to actions
        const actionsChannel = supabase
            .channel(`actions:${room.id}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'game_actions',
                filter: `room_id=eq.${room.id}`
            }, (payload) => {
                setGameActions(prev => [payload.new, ...prev].slice(0, 20));
            })
            .subscribe();

        return () => {
            playersChannel.unsubscribe();
            handChannel.unsubscribe();
            actionsChannel.unsubscribe();
        };
    }, [room, player]);

    // Calculate current merchant
    useEffect(() => {
        if (players.length > 0 && room.active_sheriff_id) {
            const merchant = getCurrentMerchant(players, room.active_sheriff_id);
            setCurrentMerchant(merchant);
        }
    }, [players, room.active_sheriff_id]);

    // Calculate final scores when game over
    useEffect(() => {
        if (room.current_phase === GAME_PHASES.GAME_OVER && !finalScores) {
            calculateFinalScores(room.id).then(scores => {
                setFinalScores(scores);
            });
        }
    }, [room.current_phase, finalScores, room.id]);

    const isSheriff = player.id === room.active_sheriff_id;
    const isMerchant = currentMerchant && player.id === currentMerchant.id;
    const isHost = player.id === room.host_player_id;

    // Game Over Screen
    if (room.current_phase === GAME_PHASES.GAME_OVER && finalScores) {
        return h(VictoryScreen, { scores: finalScores, roomId: room.id });
    }

    return h('div', {
        className: 'min-h-screen bg-gradient-to-b from-amber-900 to-amber-950 pb-32'
    },
        // Header
        h('div', {
            className: 'bg-black/30 p-4 border-b-2 border-yellow-600'
        },
            h('div', {
                className: 'max-w-6xl mx-auto flex items-center justify-between'
            },
                // Round info
                h('div', {
                    className: 'text-yellow-300'
                },
                    h('p', {
                        className: 'text-sm'
                    }, `Round ${room.round_number + 1} of ${room.total_rounds}`),
                    h('p', {
                        className: 'text-lg font-semibold'
                    }, room.current_phase.replace('_', ' '))
                ),

                // Sheriff badge
                h('div', {
                    className: 'flex items-center gap-2 bg-blue-900/50 px-4 py-2 rounded-lg border-2 border-blue-600'
                },
                    h('span', {
                        className: 'text-2xl'
                    }, '⭐'),
                    h('div', null,
                        h('p', {
                            className: 'text-xs text-blue-300'
                        }, 'Sheriff'),
                        h('p', {
                            className: 'text-white font-semibold'
                        }, players.find(p => p.is_sheriff)?.name || '...')
                    )
                ),

                // Your gold
                h('div', {
                    className: 'text-right'
                },
                    h('p', {
                        className: 'text-sm text-yellow-300'
                    }, 'Your Gold'),
                    h('p', {
                        className: 'text-2xl font-bold text-yellow-400'
                    }, `${players.find(p => p.id === player.id)?.gold || 0} 🪙`)
                )
            )
        ),

        // Players Display
        h('div', {
            className: 'max-w-6xl mx-auto p-4'
        },
            h('div', {
                className: 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6'
            },
                ...players.map(p =>
                    h('div', {
                        key: p.id,
                        className: `bg-gradient-to-b from-amber-800 to-amber-900 rounded-lg p-3 border-2 ${p.is_sheriff ? 'border-blue-500' : 'border-amber-700'
                            } ${p.id === player.id ? 'ring-2 ring-green-400' : ''}`
                    },
                        h('div', {
                            className: 'w-16 h-16 mx-auto bg-amber-950 rounded-full flex items-center justify-center text-2xl mb-2'
                        }, p.name.charAt(0).toUpperCase()),
                        h('p', {
                            className: 'text-white text-center text-sm font-semibold truncate'
                        }, p.name),
                        h('p', {
                            className: 'text-yellow-400 text-center text-xs'
                        }, `${p.gold} 🪙`)
                    )
                )
            )
        ),

        // Main Game Area
        h('div', {
            className: 'max-w-4xl mx-auto px-4'
        },
            // Load Bag Phase (Merchant only)
            room.current_phase === GAME_PHASES.LOAD_BAG && isMerchant &&
            h(MerchantBag, {
                hand: hand,
                playerId: player.id,
                roomId: room.id,
                onComplete: () => {
                    if (isHost) advancePhase(room.id, room.current_phase);
                }
            }),

            // Declaration Phase (Merchant only)
            room.current_phase === GAME_PHASES.DECLARATION && isMerchant &&
            h('div', {
                className: 'bg-amber-800 rounded-xl p-6 text-center'
            },
                h('h2', {
                    className: 'text-2xl font-medieval text-yellow-300 mb-4'
                }, 'Declare Your Goods'),
                h('p', {
                    className: 'text-amber-200 mb-4'
                }, 'Tell the Sheriff what you\'re carrying...')
            ),

            // Inspection Phase
            room.current_phase === GAME_PHASES.INSPECTION && isSheriff &&
            h(SheriffInspection, {
                merchantId: currentMerchant?.id,
                merchantName: currentMerchant?.name,
                roomId: room.id,
                sheriffId: player.id,
                onComplete: () => {
                    if (isHost) advancePhase(room.id, room.current_phase);
                }
            }),

            // Waiting message for non-active players
            ((room.current_phase === GAME_PHASES.LOAD_BAG && !isMerchant) ||
                (room.current_phase === GAME_PHASES.DECLARATION && !isMerchant) ||
                (room.current_phase === GAME_PHASES.INSPECTION && !isSheriff)) &&
            h('div', {
                className: 'bg-amber-800/50 rounded-xl p-8 text-center'
            },
                h('div', {
                    className: 'animate-pulse text-6xl mb-4'
                }, '⏳'),
                h('p', {
                    className: 'text-2xl text-yellow-300 font-semibold'
                }, 'Waiting for other players...')
            ),

            // End Turn Phase
            room.current_phase === GAME_PHASES.END_TURN && isHost &&
            h('div', {
                className: 'bg-green-900/50 rounded-xl p-6 text-center'
            },
                h('button', {
                    onClick: async () => {
                        await rotateSheriff(room.id);
                        await advancePhase(room.id, room.current_phase);
                    },
                    className: 'bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-lg'
                }, 'Next Round')
            )
        ),

        // Player Hand (Bottom)
        hand && h('div', {
            className: 'fixed bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-4'
        },
            h(PlayerHand, { hand: hand, playerId: player.id })
        )
    );
}
