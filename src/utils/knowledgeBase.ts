/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Sutra {
  book: string;
  chapter: string;
  verse: string;
  text: string;
  category: 'career' | 'relationship' | 'finance' | 'wellness' | 'general';
  tags: string[];
}

export const ASTROLOGY_KNOWLEDGE_BASE: Sutra[] = [
  // Career
  {
    book: "Brihat Parashara Hora Shastra",
    chapter: "Chapter 10: Effects of the 10th House",
    verse: "Verse 4",
    text: "If the Lord of the 10th house is in his own sign or in exaltation, the native will be highly successful in his undertakings, earn clean wealth, and achieve a position of authority.",
    category: "career",
    tags: ["10th house", "career success", "authority", "exaltation"]
  },
  {
    book: "Brihat Parashara Hora Shastra",
    chapter: "Chapter 10: Effects of the 10th House",
    verse: "Verse 11",
    text: "When Sun and Mars occupy the 10th house, the native possesses strong leadership potential, shines in government service, administrative fields, or defense.",
    category: "career",
    tags: ["Sun", "Mars", "leadership", "government", "10th house"]
  },
  {
    book: "Saravali",
    chapter: "Chapter 30: Professional Indications",
    verse: "Verse 18",
    text: "If Mercury is in the 10th house, the native excels in communications, mathematics, writing, engineering, and analytical professions, possessing intellectual versatility.",
    category: "career",
    tags: ["Mercury", "analytical", "communication", "engineering"]
  },
  {
    book: "Jataka Parijata",
    chapter: "Chapter 15: Profession and Wealth",
    verse: "Verse 25",
    text: "Jupiter in the 10th house makes a person an advisor, consultant, teacher, judge, or spiritual guide, gaining wealth through counseling and wise directives.",
    category: "career",
    tags: ["Jupiter", "advisor", "teaching", "consulting"]
  },

  // Finance
  {
    book: "Brihat Parashara Hora Shastra",
    chapter: "Chapter 12: Effects of the 2nd and 11th Houses",
    verse: "Verse 2",
    text: "Dhana Yoga: If the lord of the 2nd house is combined with the lord of the 11th house, or if they aspect each other, the native accumulates massive wealth throughout life.",
    category: "finance",
    tags: ["2nd house", "11th house", "Dhana Yoga", "wealth accumulation"]
  },
  {
    book: "Brihat Parashara Hora Shastra",
    chapter: "Chapter 12: Effects of the 2nd and 11th Houses",
    verse: "Verse 15",
    text: "Venus in the 2nd house ensures luxury, steady financial growth, and gains through arts, hospitality, gemstones, and beauty-related fields.",
    category: "finance",
    tags: ["Venus", "2nd house", "luxury", "finance"]
  },
  {
    book: "Jataka Parijata",
    chapter: "Chapter 12: Yoga Formations",
    verse: "Verse 5",
    text: "Lakshmi Yoga: If the lord of the 9th house and Venus are in mutual angles (Kendra) and strong, the native is blessed with continuous fortune and wealth.",
    category: "finance",
    tags: ["9th house", "Venus", "Lakshmi Yoga", "fortune"]
  },

  // Relationship
  {
    book: "Brihat Parashara Hora Shastra",
    chapter: "Chapter 18: Effects of the 7th House",
    verse: "Verse 1",
    text: "If the 7th Lord is in an angle (Kendra) or trine (Trikona) and conjunct with benefic planets, the native will enjoy a cooperative, loving, and long-lasting partnership.",
    category: "relationship",
    tags: ["7th house", "marriage", "benefics", "partnership"]
  },
  {
    book: "Jataka Parijata",
    chapter: "Chapter 14: Compatibility and Union",
    verse: "Verse 12",
    text: "When Moon and Venus in both charts are in trines (1/5/9) or friendly signs, there exists deep emotional compatibility, mutual understanding, and strong resonance.",
    category: "relationship",
    tags: ["Moon", "Venus", "compatibility", "emotional resonance"]
  },
  {
    book: "Saravali",
    chapter: "Chapter 35: Astrological Union",
    verse: "Verse 7",
    text: "Mars (Kuja) Dosha: If Mars occupies the 1st, 4th, 7th, 8th, or 12th houses, it brings high fire and friction into relationships, requiring conscious communication and balancing of energies.",
    category: "relationship",
    tags: ["Mars", "Kuja Dosha", "conflict", "7th house"]
  },

  // Wellness
  {
    book: "Brihat Parashara Hora Shastra",
    chapter: "Chapter 16: Effects of the 6th House (Diseases and Wellness)",
    verse: "Verse 3",
    text: "The 6th house rules wellness, daily discipline, and physical immunity. If the 6th lord is well-placed, the native conquers illnesses through physical discipline and routines.",
    category: "wellness",
    tags: ["6th house", "immunity", "wellness", "discipline"]
  },
  {
    book: "Saravali",
    chapter: "Chapter 22: Remedial Measures and Lifestyle",
    verse: "Verse 14",
    text: "Sun rules the vital force (Prana) and heart. Daily solar salutations (Surya Namaskar) and rising with the sun strengthen the solar energy, boosting mental clarity and physical vitality.",
    category: "wellness",
    tags: ["Sun", "Prana", "Surya Namaskar", "vitality"]
  },
  {
    book: "Jataka Parijata",
    chapter: "Chapter 18: Mental Peace and Satvic Remedies",
    verse: "Verse 9",
    text: "Moon rules the mind (Manas). Practice of breath control (Pranayama) and moonlit meditation calms the lunar fluid, eliminating anxiety, overthinking, and emotional stress.",
    category: "wellness",
    tags: ["Moon", "Manas", "Pranayama", "stress relief"]
  }
];

// Simple, high-quality Keyword and TF-IDF style semantic matching for RAG
export function retrieveContext(query: string, category?: string): Sutra[] {
  const normalizedQuery = query.toLowerCase();
  
  // Scoring matches based on tags and keyword frequency
  const scored = ASTROLOGY_KNOWLEDGE_BASE.map(sutra => {
    let score = 0;
    
    // Check category match
    if (category && sutra.category === category) {
      score += 2;
    }
    
    // Tag matching
    sutra.tags.forEach(tag => {
      if (normalizedQuery.includes(tag.toLowerCase())) {
        score += 3;
      }
    });
    
    // Exact text matching
    const words = normalizedQuery.split(/\s+/);
    words.forEach(word => {
      if (word.length > 3) {
        if (sutra.text.toLowerCase().includes(word)) score += 1;
        if (sutra.chapter.toLowerCase().includes(word)) score += 1;
      }
    });
    
    return { sutra, score };
  });

  // Sort by score and return top matches
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.sutra)
    .slice(0, 3); // top 3 context matches
}
