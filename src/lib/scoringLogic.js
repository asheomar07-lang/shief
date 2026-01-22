// Scoring Logic with King/Queen Bonuses

const BONUSES = [
    { type: 'APPLE', field: 'apples_count', kingBonus: 20, queenBonus: 10 },
    { type: 'CHEESE', field: 'cheese_count', kingBonus: 15, queenBonus: 10 },
    { type: 'BREAD', field: 'bread_count', kingBonus: 15, queenBonus: 10 },
    { type: 'CHICKEN', field: 'chicken_count', kingBonus: 10, queenBonus: 5 }
];

const CARD_VALUES = {
    APPLE: 2,
    CHEESE: 3,
    BREAD: 3,
    CHICKEN: 4
};

export async function calculateFinalScores(roomId) {
    const { data: players } = await supabase
        .from('players')
        .select('*')
        .eq('room_id', roomId);

    if (!players) return [];

    const scores = players.map(player => {
        // Base score: gold + value of legal goods
        let totalScore = player.gold;
        totalScore += player.apples_count * CARD_VALUES.APPLE;
        totalScore += player.cheese_count * CARD_VALUES.CHEESE;
        totalScore += player.bread_count * CARD_VALUES.BREAD;
        totalScore += player.chicken_count * CARD_VALUES.CHICKEN;

        return {
            playerId: player.id,
            name: player.name,
            avatar: player.avatar_url,
            baseScore: totalScore,
            bonuses: [],
            finalScore: totalScore
        };
    });

    // Calculate King/Queen bonuses
    BONUSES.forEach(bonus => {
        const sorted = [...players].sort((a, b) => b[bonus.field] - a[bonus.field]);

        const topCount = sorted[0][bonus.field];
        const secondCount = sorted[1]?.[bonus.field] || 0;

        // Find all players with top count (King tie)
        const kings = players.filter(p => p[bonus.field] === topCount && topCount > 0);

        if (kings.length > 1) {
            // King tie: split (King + Queen) / number of tied players
            const splitBonus = (bonus.kingBonus + bonus.queenBonus) / kings.length;
            kings.forEach(king => {
                const scoreEntry = scores.find(s => s.playerId === king.id);
                scoreEntry.bonuses.push({
                    type: `${bonus.type} King (Tie)`,
                    amount: splitBonus
                });
                scoreEntry.finalScore += splitBonus;
            });
        } else if (kings.length === 1) {
            // Single King
            const scoreEntry = scores.find(s => s.playerId === kings[0].id);
            scoreEntry.bonuses.push({
                type: `${bonus.type} King`,
                amount: bonus.kingBonus
            });
            scoreEntry.finalScore += bonus.kingBonus;

            // Find Queens (exclude King)
            const queens = players.filter(
                p => p[bonus.field] === secondCount && secondCount > 0 && p.id !== kings[0].id
            );

            if (queens.length > 1) {
                // Queen tie: split Queen bonus
                const splitBonus = bonus.queenBonus / queens.length;
                queens.forEach(queen => {
                    const scoreEntry = scores.find(s => s.playerId === queen.id);
                    scoreEntry.bonuses.push({
                        type: `${bonus.type} Queen (Tie)`,
                        amount: splitBonus
                    });
                    scoreEntry.finalScore += splitBonus;
                });
            } else if (queens.length === 1) {
                // Single Queen
                const scoreEntry = scores.find(s => s.playerId === queens[0].id);
                scoreEntry.bonuses.push({
                    type: `${bonus.type} Queen`,
                    amount: bonus.queenBonus
                });
                scoreEntry.finalScore += bonus.queenBonus;
            }
        }
    });

    // Update database with final scores
    await Promise.all(
        scores.map(score =>
            supabase
                .from('players')
                .update({ score: Math.round(score.finalScore) })
                .eq('id', score.playerId)
        )
    );

    // Sort by final score (descending)
    return scores.sort((a, b) => b.finalScore - a.finalScore);
}

// Import supabase at the top
import { supabase } from './supabase.js';
