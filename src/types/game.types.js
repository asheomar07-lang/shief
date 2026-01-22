// Game Type Definitions

export interface Card {
    id: string;
    type: 'APPLE' | 'CHEESE' | 'BREAD' | 'CHICKEN' | 'PEPPER' | 'MEAD' | 'SILK' | 'CROSSBOW' | 'ROYAL_ROBES' | 'GREEN_APPLES' | 'BLUE_CHEESE' | 'PUMPERNICKEL';
    name: string;
    value: number;
    isContraband: boolean;
    imageUrl: string;
}

export interface Player {
    id: string;
    room_id: string;
    user_id?: string;
    name: string;
    avatar_url: string;
    position: number;
    is_sheriff: boolean;
    gold: number;
    score: number;
    apples_count: number;
    cheese_count: number;
    bread_count: number;
    chicken_count: number;
    is_connected: boolean;
    joined_at: string;
}

export interface Room {
    id: string;
    code: string;
    host_player_id: string;
    current_phase: GamePhase;
    active_sheriff_id: string;
    round_number: number;
    total_rounds: number;
    created_at: string;
    updated_at: string;
}

export interface Hand {
    player_id: string;
    cards_json: Card[];
    bag_cards_json: Card[];
    declared_type?: string;
    declared_count?: number;
    updated_at: string;
}

export interface GameAction {
    id: string;
    room_id: string;
    player_id: string;
    action_type: ActionType;
    payload: any;
    created_at: string;
}

export type GamePhase =
    | 'LOBBY'
    | 'MARKET'
    | 'LOAD_BAG'
    | 'DECLARATION'
    | 'INSPECTION'
    | 'REVEAL'
    | 'END_TURN'
    | 'GAME_OVER';

export type ActionType =
    | 'DECLARE'
    | 'BRIBE_OFFER'
    | 'BRIBE_ACCEPT'
    | 'BRIBE_REJECT'
    | 'INSPECT'
    | 'LET_PASS'
    | 'INSPECTION_RESULT'
    | 'CHAT_MESSAGE';

export interface InspectionResult {
    honest: boolean;
    confiscatedCards: Card[];
    penalty: number;
    merchantKeepsCards: Card[];
}

export interface PlayerScore {
    playerId: string;
    name: string;
    avatar: string;
    baseScore: number;
    bonuses: { type: string; amount: number }[];
    finalScore: number;
}
