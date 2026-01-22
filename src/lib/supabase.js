// Supabase Client Configuration
// IMPORTANT: Replace these with your actual Supabase credentials

const SUPABASE_URL = 'YOUR_SUPABASE_URL'; // e.g., 'https://xxxxx.supabase.co'
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// Initialize Supabase client
export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper function to generate room code
export function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude similar looking characters
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Helper function to get or create anonymous user ID
export function getOrCreateUserId() {
    let userId = localStorage.getItem('sheriff_user_id');
    if (!userId) {
        userId = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('sheriff_user_id', userId);
    }
    return userId;
}

// Room management functions
export async function createRoom(playerName, avatarUrl) {
    const userId = getOrCreateUserId();
    const code = generateRoomCode();

    // Create room
    const { data: room, error: roomError } = await supabase
        .from('rooms')
        .insert({
            code,
            current_phase: 'LOBBY',
            round_number: 0,
            total_rounds: 8 // 2 rounds per player for 4 players
        })
        .select()
        .single();

    if (roomError) throw roomError;

    // Update room with host_player_id (will be set after player is created)
    const { data: player, error: playerError } = await supabase
        .from('players')
        .insert({
            room_id: room.id,
            user_id: userId,
            name: playerName,
            avatar_url: avatarUrl,
            position: 0,
            gold: 50
        })
        .select()
        .single();

    if (playerError) throw playerError;

    // Update room with host
    await supabase
        .from('rooms')
        .update({ host_player_id: player.id })
        .eq('id', room.id);

    // Create hand for player
    await supabase
        .from('hands')
        .insert({
            player_id: player.id,
            cards_json: [],
            bag_cards_json: []
        });

    return { room, player };
}

export async function joinRoom(roomCode, playerName, avatarUrl) {
    const userId = getOrCreateUserId();

    // Find room by code
    const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', roomCode.toUpperCase())
        .single();

    if (roomError) throw new Error('Room not found');

    // Check if room is full
    const { data: existingPlayers } = await supabase
        .from('players')
        .select('*')
        .eq('room_id', room.id);

    if (existingPlayers && existingPlayers.length >= 6) {
        throw new Error('Room is full');
    }

    // Find next available position
    const takenPositions = existingPlayers.map(p => p.position);
    let position = 0;
    while (takenPositions.includes(position)) {
        position++;
    }

    // Create player
    const { data: player, error: playerError } = await supabase
        .from('players')
        .insert({
            room_id: room.id,
            user_id: userId,
            name: playerName,
            avatar_url: avatarUrl,
            position,
            gold: 50
        })
        .select()
        .single();

    if (playerError) throw playerError;

    // Create hand for player
    await supabase
        .from('hands')
        .insert({
            player_id: player.id,
            cards_json: [],
            bag_cards_json: []
        });

    return { room, player };
}

export async function leaveRoom(playerId) {
    await supabase
        .from('players')
        .delete()
        .eq('id', playerId);
}
