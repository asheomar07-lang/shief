// Sheriff Inspection Component
import { supabase } from '../lib/supabase.js';
import { resolveInspection } from '../lib/gameLogic.js';

const { useState, useEffect } = window.React;
const h = window.React.createElement;

export function SheriffInspection({ merchantId, merchantName, roomId, sheriffId, onComplete }) {
    const [merchantHand, setMerchantHand] = useState(null);
    const [bribeOffer, setBribeOffer] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showBribeInput, setShowBribeInput] = useState(false);
    const [bribeAmount, setBribeAmount] = useState(5);

    // Fetch merchant's declaration (but NOT the actual cards)
    useEffect(() => {
        const fetchDeclaration = async () => {
            const { data } = await supabase
                .from('hands')
                .select('declared_type, declared_count')
                .eq('player_id', merchantId)
                .single();

            if (data) setMerchantHand(data);
        };

        fetchDeclaration();

        // Listen for bribe offers
        const channel = supabase
            .channel(`bribe:${roomId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'game_actions',
                filter: `room_id=eq.${roomId}`
            }, (payload) => {
                if (payload.new.action_type === 'BRIBE_OFFER' && payload.new.player_id === merchantId) {
                    setBribeOffer(payload.new.payload);
                }
            })
            .subscribe();

        return () => {
            channel.unsubscribe();
        };
    }, [merchantId, roomId]);

    const handleInspect = async () => {
        setLoading(true);
        try {
            const result = await resolveInspection(roomId, merchantId, sheriffId, true);

            // Show result
            alert(result.honest
                ? `The merchant was HONEST! You pay ${result.penalty} gold.`
                : `The merchant LIED! They pay ${result.penalty} gold. Contraband confiscated.`
            );

            onComplete();
        } catch (err) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLetPass = async () => {
        setLoading(true);
        try {
            await resolveInspection(roomId, merchantId, sheriffId, false);
            alert('You let the merchant pass.');
            onComplete();
        } catch (err) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptBribe = async () => {
        setLoading(true);
        try {
            // Transfer gold
            const { data: sheriff } = await supabase
                .from('players')
                .select('gold')
                .eq('id', sheriffId)
                .single();

            const { data: merchant } = await supabase
                .from('players')
                .select('gold')
                .eq('id', merchantId)
                .single();

            await supabase
                .from('players')
                .update({ gold: sheriff.gold + bribeOffer.gold })
                .eq('id', sheriffId);

            await supabase
                .from('players')
                .update({ gold: merchant.gold - bribeOffer.gold })
                .eq('id', merchantId);

            // Log acceptance
            await supabase
                .from('game_actions')
                .insert({
                    room_id: roomId,
                    player_id: sheriffId,
                    action_type: 'BRIBE_ACCEPT',
                    payload: { amount: bribeOffer.gold }
                });

            // Let them pass
            await resolveInspection(roomId, merchantId, sheriffId, false);
            alert(`You accepted ${bribeOffer.gold} gold and let them pass.`);
            onComplete();
        } catch (err) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!merchantHand) {
        return h('div', {
            className: 'text-center text-amber-300'
        }, 'Loading...');
    }

    return h('div', {
        className: 'bg-gradient-to-b from-blue-900 to-blue-950 rounded-xl p-6 border-2 border-blue-600'
    },
        h('h2', {
            className: 'text-3xl font-medieval text-blue-300 mb-4 text-center'
        }, '⭐ Sheriff\'s Decision'),

        h('div', {
            className: 'bg-black/30 rounded-lg p-6 mb-6 text-center'
        },
            h('p', {
                className: 'text-blue-200 mb-2'
            }, `${merchantName} declares:`),
            h('p', {
                className: 'text-3xl font-bold text-yellow-400'
            }, `${merchantHand.declared_count} ${merchantHand.declared_type}`)
        ),

        // Bribe Offer Display
        bribeOffer && h('div', {
            className: 'bg-yellow-900/50 border-2 border-yellow-600 rounded-lg p-4 mb-6'
        },
            h('p', {
                className: 'text-yellow-300 font-semibold mb-2 text-center'
            }, '💰 Bribe Offered!'),
            h('p', {
                className: 'text-white text-center mb-4'
            }, `${merchantName} offers you ${bribeOffer.gold} gold to let them pass.`),
            bribeOffer.message && h('p', {
                className: 'text-amber-200 text-sm text-center italic'
            }, `"${bribeOffer.message}"`),
            h('button', {
                onClick: handleAcceptBribe,
                disabled: loading,
                className: 'w-full bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-3 rounded-lg mt-3 disabled:opacity-50'
            }, 'Accept Bribe')
        ),

        // Actions
        h('div', {
            className: 'grid grid-cols-2 gap-4'
        },
            h('button', {
                onClick: handleInspect,
                disabled: loading,
                className: 'bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed'
            }, '🔍 Inspect Bag'),

            h('button', {
                onClick: handleLetPass,
                disabled: loading,
                className: 'bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed'
            }, '✅ Let Pass')
        ),

        h('p', {
            className: 'text-blue-200 text-sm text-center mt-4'
        }, 'Choose wisely! Inspecting an honest merchant costs you gold.')
    );
}
