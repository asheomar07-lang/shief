// Card Data and Deck Configuration

export const LEGAL_GOODS = [
    {
        id: 'apple',
        type: 'APPLE',
        name: 'Apples',
        value: 2,
        isContraband: false,
        imageUrl: './assets/cards/apple.png',
        count: 36 // Number of this card in deck
    },
    {
        id: 'cheese',
        type: 'CHEESE',
        name: 'Cheese',
        value: 3,
        isContraband: false,
        imageUrl: './assets/cards/cheese.png',
        count: 33
    },
    {
        id: 'bread',
        type: 'BREAD',
        name: 'Bread',
        value: 3,
        isContraband: false,
        imageUrl: './assets/cards/bread.png',
        count: 33
    },
    {
        id: 'chicken',
        type: 'CHICKEN',
        name: 'Chicken',
        value: 4,
        isContraband: false,
        imageUrl: './assets/cards/chicken.png',
        count: 30
    }
];

export const CONTRABAND_GOODS = [
    {
        id: 'pepper',
        type: 'PEPPER',
        name: 'Pepper',
        value: 6,
        isContraband: true,
        imageUrl: './assets/cards/pepper.png',
        count: 6
    },
    {
        id: 'mead',
        type: 'MEAD',
        name: 'Mead',
        value: 7,
        isContraband: true,
        imageUrl: './assets/cards/mead.png',
        count: 6
    },
    {
        id: 'silk',
        type: 'SILK',
        name: 'Silk',
        value: 8,
        isContraband: true,
        imageUrl: './assets/cards/silk.png',
        count: 6
    },
    {
        id: 'crossbow',
        type: 'CROSSBOW',
        name: 'Crossbow',
        value: 6,
        isContraband: true,
        imageUrl: './assets/cards/crossbow.png',
        count: 6
    },
    {
        id: 'royal_robes',
        type: 'ROYAL_ROBES',
        name: 'Royal Robes',
        value: 9,
        isContraband: true,
        imageUrl: './assets/cards/royal_robes.png',
        count: 4
    },
    {
        id: 'green_apples',
        type: 'GREEN_APPLES',
        name: 'Green Apples',
        value: 5,
        isContraband: true,
        imageUrl: './assets/cards/green_apples.png',
        count: 6
    },
    {
        id: 'blue_cheese',
        type: 'BLUE_CHEESE',
        name: 'Blue Cheese',
        value: 6,
        isContraband: true,
        imageUrl: './assets/cards/blue_cheese.png',
        count: 6
    },
    {
        id: 'pumpernickel',
        type: 'PUMPERNICKEL',
        name: 'Pumpernickel',
        value: 6,
        isContraband: true,
        imageUrl: './assets/cards/pumpernickel.png',
        count: 6
    }
];

export const ALL_CARDS = [...LEGAL_GOODS, ...CONTRABAND_GOODS];

// Generate a shuffled deck
export function createDeck() {
    const deck = [];

    ALL_CARDS.forEach(cardTemplate => {
        for (let i = 0; i < cardTemplate.count; i++) {
            deck.push({
                ...cardTemplate,
                id: `${cardTemplate.id}_${i}`,
                uniqueId: `${cardTemplate.id}_${Date.now()}_${Math.random()}`
            });
        }
    });

    // Shuffle using Fisher-Yates algorithm
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}

// Character avatars
export const CHARACTERS = [
    {
        id: 'sly_fox',
        name: 'The Sly Fox',
        imageUrl: './assets/characters/sly_fox.png'
    },
    {
        id: 'honest_baker',
        name: 'The Honest Baker',
        imageUrl: './assets/characters/honest_baker.png'
    },
    {
        id: 'mysterious_alchemist',
        name: 'The Mysterious Alchemist',
        imageUrl: './assets/characters/mysterious_alchemist.png'
    },
    {
        id: 'noble_lady',
        name: 'The Noble Lady',
        imageUrl: './assets/characters/noble_lady.png'
    },
    {
        id: 'burly_blacksmith',
        name: 'The Burly Blacksmith',
        imageUrl: './assets/characters/burly_blacksmith.png'
    }
];

export const SHERIFF_CHARACTER = {
    id: 'sheriff',
    name: 'Sheriff of Nottingham',
    imageUrl: './assets/characters/sheriff.png'
};
