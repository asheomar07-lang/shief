// Core Game Logic and State Management
import { supabase } from './supabase.js';
import { createDeck } from './cardData.js';

export const GAME_PHASES = {
    LOBBY: 'LOBBY',
    MARKET: 'MARKET',
    LOAD_BAG: 'LOAD_BAG',
    DECLARATION: 'DECLARATION',
    INSPECTION: 'INSPECTION',
    REVEAL: 'REVEAL',
    END_TURN: 'END_TURN',
    GAME_OVER: 'GAME_OVER'
};

// Initialize game (called by host when starting)
export async function initializeGame(roomId) {
    // Get all players
    const { data: players } = await supabase
        .from('players')
        .select('*')
        .eq('room_id', roomId)
        .order('position');

    if (!players || players.length < 3) {
        throw new Error('Need at least 3 players to start');
    }

    // Set first player as sheriff
    const firstSheriff = players[0];
    await supabase
        .from('players')
        .update({ is_sheriff: true })
        .eq('id', firstSheriff.id);

    // Create and shuffle deck
    const deck = createDeck();

    // Deal 6 cards to each player
    const cardsPerPlayer = 6;
    for (let i = 0; i < players.length; i++) {
        const playerCards = deck.splice(0, cardsPerPlayer);
        await supabase
            .from('hands')
            .update({ cards_json: playerCards })
            .eq('player_id', players[i].id);
    }

    // Store remaining deck
    await supabase
        .from('market_deck')
        .insert({
            room_id: roomId,
            deck_json: deck,
            discard_json: []
        });

    // Update room to start game
    await supabase
        .from('rooms')
        .update({
            current_phase: GAME_PHASES.MARKET,
            active_sheriff_id: firstSheriff.id,
            total_rounds: players.length * 2 // 2 rounds per player
        })
        .eq('id', roomId);
}

// Advance to next phase
export async function advancePhase(roomId, currentPhase) {
    const phaseSequence = [
        GAME_PHASES.MARKET,
        GAME_PHASES.LOAD_BAG,
        GAME_PHASES.DECLARATION,
        GAME_PHASES.INSPECTION,
        GAME_PHASES.REVEAL,
        GAME_PHASES.END_TURN
    ];

    const currentIndex = phaseSequence.indexOf(currentPhase);
    let nextPhase;

    if (currentIndex === -1 || currentIndex === phaseSequence.length - 1) {
        nextPhase = GAME_PHASES.MARKET; // Loop back
    } else {
        nextPhase = phaseSequence[currentIndex + 1];
    }

    await supabase
        .from('rooms')
        .update({
            current_phase: nextPhase,
            updated_at: new Date().toISOString()
        })
        .eq('id', roomId);
}

// Rotate sheriff to next player
export async function rotateSheriff(roomId) {
    const { data: room } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', roomId)
        .single();

    if (!room) return;

    const { data: players } = await supabase
        .from('players')
        .select('*')
        .eq('room_id', roomId)
        .order('position');

    if (!players) return;

    const currentSheriffIndex = players.findIndex(p => p.id === room.active_sheriff_id);
    const nextSheriffIndex = (currentSheriffIndex + 1) % players.length;
    const nextSheriff = players[nextSheriffIndex];

    // Update sheriff status
    await supabase
        .from('players')
        .update({ is_sheriff: false })
        .eq('room_id', roomId);

    await supabase
        .from('players')
        .update({ is_sheriff: true })
        .eq('id', nextSheriff.id);

    const newRoundNumber = room.round_number + 1;

    // Check if game is over
    if (newRoundNumber >= room.total_rounds) {
        await supabase
            .from('rooms')
            .update({
                active_sheriff_id: nextSheriff.id,
                round_number: newRoundNumber,
                current_phase: GAME_PHASES.GAME_OVER
            })
            .eq('id', roomId);
    } else {
        await supabase
            .from('rooms')
            .update({
                active_sheriff_id: nextSheriff.id,
                round_number: newRoundNumber
            })
            .eq('id', roomId);
    }
}

// Perform inspection logic
export function performInspection(bagCards, declaredType, declaredCount) {
    const matchingCards = bagCards.filter(card => card.type === declaredType);
    const contrabandCards = bagCards.filter(card => card.isContraband);
    const mismatchedLegalCards = bagCards.filter(
        card => !card.isContraband && card.type !== declaredType
    );

    // Check if declaration is honest
    const isHonest =
        bagCards.length === declaredCount &&
        matchingCards.length === declaredCount &&
        contrabandCards.length === 0;

    if (isHonest) {
        // Sheriff pays penalty to merchant
        const penalty = declaredCount * 2; // 2 gold per card
        return {
            honest: true,
            confiscatedCards: [],
            penalty: penalty,
            merchantKeepsCards: bagCards
        };
    } else {
        // Merchant lied - calculate penalty
        const illegalCards = [...contrabandCards, ...mismatchedLegalCards];
        const penalty = illegalCards.reduce((sum, card) => sum + card.value, 0);

        return {
            honest: false,
            confiscatedCards: illegalCards,
            penalty: penalty,
            merchantKeepsCards: matchingCards
        };
    }
}

// Resolve inspection
export async function resolveInspection(roomId, merchantId, sheriffId, inspected) {
    // Get merchant's bag
    const { data: hand } = await supabase
        .from('hands')
        .select('*')
        .eq('player_id', merchantId)
        .single();

    if (!hand) return;

    const bagCards = hand.bag_cards_json || [];
    const declaredType = hand.declared_type;
    const declaredCount = hand.declared_count;

    if (!inspected) {
        // Sheriff let them pass - merchant scores all cards
        await updatePlayerInventory(merchantId, bagCards);
        await supabase
            .from('hands')
            .update({ bag_cards_json: [], declared_type: null, declared_count: null })
            .eq('player_id', merchantId);

        // Log action
        await supabase
            .from('game_actions')
            .insert({
                room_id: roomId,
                player_id: sheriffId,
                action_type: 'LET_PASS',
                payload: { merchantId, bagCards }
            });

        return { honest: true, penalty: 0 };
    }

    // Perform inspection
    const result = performInspection(bagCards, declaredType, declaredCount);

    // Get current gold values
    const { data: merchant } = await supabase
        .from('players')
        .select('gold')
        .eq('id', merchantId)
        .single();

    const { data: sheriff } = await supabase
        .from('players')
        .select('gold')
        .eq('id', sheriffId)
        .single();

    if (result.honest) {
        // Sheriff pays penalty
        await supabase
            .from('players')
            .update({ gold: sheriff.gold - result.penalty })
            .eq('id', sheriffId);

        await supabase
            .from('players')
            .update({ gold: merchant.gold + result.penalty })
            .eq('id', merchantId);

        await updatePlayerInventory(merchantId, result.merchantKeepsCards);
    } else {
        // Merchant pays penalty
        await supabase
            .from('players')
            .update({ gold: merchant.gold - result.penalty })
            .eq('id', merchantId);

        await supabase
            .from('players')
            .update({ gold: sheriff.gold + result.penalty })
            .eq('id', sheriffId);

        await updatePlayerInventory(merchantId, result.merchantKeepsCards);
    }

    // Clear bag
    await supabase
        .from('hands')
        .update({ bag_cards_json: [], declared_type: null, declared_count: null })
        .eq('player_id', merchantId);

    // Log action
    await supabase
        .from('game_actions')
        .insert({
            room_id: roomId,
            player_id: sheriffId,
            action_type: 'INSPECTION_RESULT',
            payload: { result, merchantId }
        });

    return result;
}

// Update player inventory
async function updatePlayerInventory(playerId, cards) {
    const { data: player } = await supabase
        .from('players')
        .select('*')
        .eq('id', playerId)
        .single();

    if (!player) return;

    const inventory = {
        apples_count: player.apples_count,
        cheese_count: player.cheese_count,
        bread_count: player.bread_count,
        chicken_count: player.chicken_count
    };

    cards.forEach(card => {
        if (card.type === 'APPLE') inventory.apples_count++;
        if (card.type === 'CHEESE') inventory.cheese_count++;
        if (card.type === 'BREAD') inventory.bread_count++;
        if (card.type === 'CHICKEN') inventory.chicken_count++;
    });

    await supabase
        .from('players')
        .update(inventory)
        .eq('id', playerId);
}

// Get current merchant (player after sheriff in turn order)
export function getCurrentMerchant(players, sheriffId) {
    const sortedPlayers = [...players].sort((a, b) => a.position - b.position);
    const sheriffIndex = sortedPlayers.findIndex(p => p.id === sheriffId);
    const merchantIndex = (sheriffIndex + 1) % sortedPlayers.length;
    return sortedPlayers[merchantIndex];
}
