// Main App Component
import { supabase, createRoom, joinRoom, getOrCreateUserId } from './lib/supabase.js';
import { CHARACTERS } from './lib/cardData.js';
import { GameBoard } from './components/GameBoard.js';
import { LobbyScreen } from './components/LobbyScreen.js';

const { useState, useEffect } = window.React;
const { motion } = window.Motion || {};
const h = window.React.createElement;

export function App() {
    const [screen, setScreen] = useState('home'); // 'home', 'lobby', 'game'
    const [currentRoom, setCurrentRoom] = useState(null);
    const [currentPlayer, setCurrentPlayer] = useState(null);
    const [playerName, setPlayerName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(CHARACTERS[0]);
    const [roomCode, setRoomCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Handle create room
    const handleCreateRoom = async () => {
        if (!playerName.trim()) {
            setError('Please enter your name');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const { room, player } = await createRoom(playerName, selectedAvatar.imageUrl);
            setCurrentRoom(room);
            setCurrentPlayer(player);
            setScreen('lobby');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Handle join room
    const handleJoinRoom = async () => {
        if (!playerName.trim()) {
            setError('Please enter your name');
            return;
        }

        if (!roomCode.trim()) {
            setError('Please enter room code');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const { room, player } = await joinRoom(roomCode, playerName, selectedAvatar.imageUrl);
            setCurrentRoom(room);
            setCurrentPlayer(player);
            setScreen('lobby');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Subscribe to room updates
    useEffect(() => {
        if (!currentRoom) return;

        const channel = supabase
            .channel(`room:${currentRoom.id}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'rooms',
                    filter: `id=eq.${currentRoom.id}`
                },
                (payload) => {
                    setCurrentRoom(payload.new);
                    // If game started, switch to game screen
                    if (payload.new.current_phase !== 'LOBBY' && screen === 'lobby') {
                        setScreen('game');
                    }
                }
            )
            .subscribe();

        return () => {
            channel.unsubscribe();
        };
    }, [currentRoom, screen]);

    // Home Screen
    if (screen === 'home') {
        return h('div', {
            className: 'min-h-screen flex items-center justify-center p-4'
        },
            h('div', {
                className: 'bg-gradient-to-b from-amber-800 to-amber-950 rounded-2xl shadow-2xl p-8 max-w-md w-full border-4 border-yellow-600'
            },
                // Title
                h('h1', {
                    className: 'text-5xl font-medieval text-center text-yellow-300 mb-2'
                }, 'Sheriff of Nottingham'),

                h('p', {
                    className: 'text-center text-amber-200 mb-8 text-sm'
                }, 'A Medieval Trading Game'),

                // Player Name Input
                h('div', { className: 'mb-6' },
                    h('label', {
                        className: 'block text-yellow-300 font-semibold mb-2'
                    }, 'Your Name'),
                    h('input', {
                        type: 'text',
                        value: playerName,
                        onChange: (e) => setPlayerName(e.target.value),
                        placeholder: 'Enter your name',
                        className: 'w-full px-4 py-3 rounded-lg bg-amber-950 border-2 border-yellow-600 text-white placeholder-amber-400 focus:outline-none focus:border-yellow-400'
                    })
                ),

                // Avatar Selection
                h('div', { className: 'mb-6' },
                    h('label', {
                        className: 'block text-yellow-300 font-semibold mb-2'
                    }, 'Choose Your Character'),
                    h('div', {
                        className: 'grid grid-cols-3 gap-2'
                    },
                        ...CHARACTERS.map(char =>
                            h('button', {
                                key: char.id,
                                onClick: () => setSelectedAvatar(char),
                                className: `p-2 rounded-lg border-2 transition-all ${selectedAvatar.id === char.id
                                        ? 'border-yellow-400 bg-yellow-600/20'
                                        : 'border-amber-700 hover:border-yellow-600'
                                    }`
                            },
                                h('div', {
                                    className: 'w-16 h-16 mx-auto bg-amber-900 rounded-full flex items-center justify-center text-3xl'
                                }, char.name.charAt(0))
                            )
                        )
                    )
                ),

                // Error Message
                error && h('div', {
                    className: 'mb-4 p-3 bg-red-900/50 border border-red-600 rounded-lg text-red-200 text-sm'
                }, error),

                // Create Room Button
                h('button', {
                    onClick: handleCreateRoom,
                    disabled: loading,
                    className: 'w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-bold py-4 rounded-lg mb-3 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg'
                }, loading ? 'Creating...' : 'Create New Game'),

                // Join Room Section
                h('div', {
                    className: 'mt-6 pt-6 border-t border-amber-700'
                },
                    h('label', {
                        className: 'block text-yellow-300 font-semibold mb-2'
                    }, 'Join Existing Game'),
                    h('input', {
                        type: 'text',
                        value: roomCode,
                        onChange: (e) => setRoomCode(e.target.value.toUpperCase()),
                        placeholder: 'Enter room code',
                        className: 'w-full px-4 py-3 rounded-lg bg-amber-950 border-2 border-yellow-600 text-white placeholder-amber-400 focus:outline-none focus:border-yellow-400 mb-3 uppercase'
                    }),
                    h('button', {
                        onClick: handleJoinRoom,
                        disabled: loading,
                        className: 'w-full bg-amber-700 hover:bg-amber-600 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                    }, loading ? 'Joining...' : 'Join Game')
                )
            )
        );
    }

    // Lobby Screen
    if (screen === 'lobby') {
        return h(LobbyScreen, {
            room: currentRoom,
            player: currentPlayer,
            onBack: () => {
                setScreen('home');
                setCurrentRoom(null);
                setCurrentPlayer(null);
            }
        });
    }

    // Game Screen
    if (screen === 'game') {
        return h(GameBoard, {
            room: currentRoom,
            player: currentPlayer
        });
    }

    return null;
}
