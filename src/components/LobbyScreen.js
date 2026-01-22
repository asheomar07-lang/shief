// Lobby Screen Component
import { supabase } from '../lib/supabase.js';
import { initializeGame } from '../lib/gameLogic.js';

const { useState, useEffect } = window.React;
const h = window.React.createElement;

export function LobbyScreen({ room, player, onBack }) {
    const [players, setPlayers] = useState([]);
    const [starting, setStarting] = useState(false);

    // Subscribe to players
    useEffect(() => {
        if (!room) return;

        // Initial fetch
        const fetchPlayers = async () => {
            const { data } = await supabase
                .from('players')
                .select('*')
                .eq('room_id', room.id)
                .order('position');

            if (data) setPlayers(data);
        };

        fetchPlayers();

        // Subscribe to changes
        const channel = supabase
            .channel(`players:${room.id}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'players',
                    filter: `room_id=eq.${room.id}`
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setPlayers(prev => [...prev, payload.new].sort((a, b) => a.position - b.position));
                    } else if (payload.eventType === 'UPDATE') {
                        setPlayers(prev =>
                            prev.map(p => p.id === payload.new.id ? payload.new : p)
                        );
                    } else if (payload.eventType === 'DELETE') {
                        setPlayers(prev => prev.filter(p => p.id !== payload.old.id));
                    }
                }
            )
            .subscribe();

        return () => {
            channel.unsubscribe();
        };
    }, [room]);

    const handleStartGame = async () => {
        if (players.length < 3) {
            alert('Need at least 3 players to start');
            return;
        }

        setStarting(true);
        try {
            await initializeGame(room.id);
        } catch (err) {
            alert(err.message);
            setStarting(false);
        }
    };

    const isHost = player.id === room.host_player_id;

    return h('div', {
        className: 'min-h-screen flex items-center justify-center p-4'
    },
        h('div', {
            className: 'bg-gradient-to-b from-amber-800 to-amber-950 rounded-2xl shadow-2xl p-8 max-w-2xl w-full border-4 border-yellow-600'
        },
            // Header
            h('div', {
                className: 'text-center mb-8'
            },
                h('h1', {
                    className: 'text-4xl font-medieval text-yellow-300 mb-2'
                }, 'Game Lobby'),
                h('div', {
                    className: 'inline-block bg-black/30 px-6 py-3 rounded-lg'
                },
                    h('p', {
                        className: 'text-amber-200 text-sm mb-1'
                    }, 'Room Code'),
                    h('p', {
                        className: 'text-4xl font-bold text-yellow-400 tracking-widest'
                    }, room.code)
                )
            ),

            // Players List
            h('div', {
                className: 'mb-8'
            },
                h('h2', {
                    className: 'text-2xl font-semibold text-yellow-300 mb-4'
                }, `Players (${players.length}/6)`),
                h('div', {
                    className: 'space-y-3'
                },
                    ...players.map((p, index) =>
                        h('div', {
                            key: p.id,
                            className: 'flex items-center gap-4 bg-black/30 rounded-lg p-4 border-2 border-amber-700'
                        },
                            h('div', {
                                className: 'w-12 h-12 bg-amber-900 rounded-full flex items-center justify-center text-2xl'
                            }, p.name.charAt(0).toUpperCase()),
                            h('div', {
                                className: 'flex-1'
                            },
                                h('p', {
                                    className: 'text-white font-semibold'
                                }, p.name),
                                p.id === room.host_player_id && h('p', {
                                    className: 'text-yellow-400 text-sm'
                                }, '👑 Host')
                            ),
                            p.id === player.id && h('span', {
                                className: 'text-green-400 text-sm font-semibold'
                            }, 'You')
                        )
                    )
                )
            ),

            // Instructions
            h('div', {
                className: 'bg-amber-900/50 rounded-lg p-4 mb-6'
            },
                h('h3', {
                    className: 'text-yellow-300 font-semibold mb-2'
                }, 'How to Play:'),
                h('ul', {
                    className: 'text-amber-200 text-sm space-y-1 list-disc list-inside'
                },
                    h('li', null, 'Each round, one player is the Sheriff'),
                    h('li', null, 'Merchants load goods into their bag and declare what they have'),
                    h('li', null, 'Sheriff decides whether to inspect or let them pass'),
                    h('li', null, 'Smuggle contraband for big points, but beware of inspection!'),
                    h('li', null, 'Most goods of each type earn King & Queen bonuses')
                )
            ),

            // Actions
            h('div', {
                className: 'flex gap-3'
            },
                h('button', {
                    onClick: onBack,
                    className: 'flex-1 bg-red-800 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-all'
                }, 'Leave'),

                isHost && h('button', {
                    onClick: handleStartGame,
                    disabled: starting || players.length < 3,
                    className: 'flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                }, starting ? 'Starting...' : 'Start Game')
            )
        )
    );
}
