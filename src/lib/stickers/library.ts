import type {
  CatalogStickerItem,
  StickerCategoryId,
  StickerCategoryMeta,
} from "@/types/stickers";

function svgToDataUrl(svgMarkup: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup.trim())}`;
}

export const STICKER_CATEGORIES: readonly StickerCategoryMeta[] = [
  {
    id: "emojis",
    label: "Emojis",
    shortLabel: "Emojis",
    icon: "😎",
    vibe: "Expressive faces, hearts, animals, snacks & gestures",
    accentBg: "#fff4d9",
    accentText: "#7a581b",
  },
  {
    id: "coquette",
    label: "Cute & Coquette",
    shortLabel: "Coquette",
    icon: "🎀",
    vibe: "Silk bows, pearls, lace hearts, cherries & blossoms",
    accentBg: "#fde6ef",
    accentText: "#8a4763",
  },
  {
    id: "goofy",
    label: "Goofy & Funny",
    shortLabel: "Goofy",
    icon: "🤪",
    vibe: "Disguise glasses, comic bursts, speech bubbles & chaos",
    accentBg: "#ffe8d6",
    accentText: "#8f3f19",
  },
  {
    id: "y2k",
    label: "Y2K & Cyber",
    shortLabel: "Y2K",
    icon: "⚡",
    vibe: "Liquid chrome stars, orbital rings, flames & glitch UI",
    accentBg: "#e4ecff",
    accentText: "#284185",
  },
  {
    id: "retro",
    label: "Retro & Vintage",
    shortLabel: "Retro",
    icon: "🎞",
    vibe: "70s groovy blooms, vinyl, ink stamps & analog tape",
    accentBg: "#f6ebd9",
    accentText: "#6a492b",
  },
  {
    id: "dreamy",
    label: "Dreamy & Soft",
    shortLabel: "Dreamy",
    icon: "🌙",
    vibe: "Pastel clouds, moons, aura halos & iridescent wings",
    accentBg: "#eee7ff",
    accentText: "#533f85",
  },
  {
    id: "editorial",
    label: "Cool & Editorial",
    shortLabel: "Editorial",
    icon: "✦",
    vibe: "Bold monochrome graphics, brutalist stars & minimal tags",
    accentBg: "#e8e8ec",
    accentText: "#27272e",
  },
  {
    id: "custom",
    label: "Custom PNGs",
    shortLabel: "Uploads",
    icon: "＋",
    vibe: "Your own uploaded transparent PNG stickers",
    accentBg: "#e5f6ef",
    accentText: "#24664c",
  },
] as const;

const EMOJI_DEFS: ReadonlyArray<{
  id: string;
  emoji: string;
  name: string;
  tags: readonly string[];
}> = [
  { id: "emoji-laugh", emoji: "😂", name: "Tears of Joy", tags: ["laugh", "funny", "face", "lol"] },
  { id: "emoji-zany", emoji: "🤪", name: "Goofy Face", tags: ["silly", "goofy", "crazy", "face"] },
  { id: "emoji-cool", emoji: "😎", name: "Sunglasses Cool", tags: ["cool", "shades", "chill", "face"] },
  { id: "emoji-party", emoji: "🥳", name: "Party Face", tags: ["party", "celebrate", "birthday", "fun"] },
  { id: "emoji-plead", emoji: "🥺", name: "Pleading Eyes", tags: ["cute", "shy", "puppy", "face"] },
  { id: "emoji-sob", emoji: "😭", name: "Dramatic Cry", tags: ["cry", "dramatic", "funny", "face"] },
  { id: "emoji-mindblown", emoji: "🤯", name: "Mind Blown", tags: ["shock", "chaos", "boom", "face"] },
  { id: "emoji-cowboy", emoji: "🤠", name: "Cowboy", tags: ["yeehaw", "western", "hat", "funny"] },
  { id: "emoji-ghost", emoji: "👻", name: "Playful Ghost", tags: ["boo", "spooky", "silly", "ghost"] },
  { id: "emoji-alien", emoji: "👽", name: "Cyber Alien", tags: ["alien", "y2k", "space", "weird"] },
  { id: "emoji-skull", emoji: "💀", name: "Skull", tags: ["dead", "funny", " goth", "cool"] },
  { id: "emoji-clown", emoji: "🤡", name: "Clown", tags: ["clown", "goofy", "meme", "circus"] },
  { id: "emoji-sparkle-heart", emoji: "💖", name: "Sparkling Heart", tags: ["heart", "love", "pink", "cute"] },
  { id: "emoji-fire-heart", emoji: "❤️‍🔥", name: "Heart on Fire", tags: ["heart", "fire", "bold", "hot"] },
  { id: "emoji-black-heart", emoji: "🖤", name: "Black Heart", tags: ["heart", "editorial", "cool", "mono"] },
  { id: "emoji-cupid", emoji: "💘", name: "Cupid Heart", tags: ["heart", "arrow", "coquette", "love"] },
  { id: "emoji-hundred", emoji: "💯", name: "100 Symbol", tags: ["100", "real", "bold", "score"] },
  { id: "emoji-boom", emoji: "💥", name: "Collision Boom", tags: ["boom", "comic", "action", "chaos"] },
  { id: "emoji-bolt", emoji: "⚡", name: "Lightning Bolt", tags: ["bolt", "electric", "y2k", "energy"] },
  { id: "emoji-sparkles", emoji: "✨", name: "Sparkles", tags: ["sparkle", "magic", "shine", "dreamy"] },
  { id: "emoji-cat", emoji: "🐱", name: "Kitty", tags: ["cat", "kitty", "animal", "cute"] },
  { id: "emoji-bunny", emoji: "🐰", name: "Bunny", tags: ["bunny", "rabbit", "animal", "cute"] },
  { id: "emoji-frog", emoji: "🐸", name: "Frog", tags: ["frog", "animal", "meme", "goofy"] },
  { id: "emoji-butterfly", emoji: "🦋", name: "Butterfly", tags: ["butterfly", "y2k", "dreamy", "wings"] },
  { id: "emoji-cherries", emoji: "🍒", name: "Cherries", tags: ["cherry", "fruit", "coquette", "retro"] },
  { id: "emoji-strawberry", emoji: "🍓", name: "Strawberry", tags: ["berry", "sweet", "fruit", "cute"] },
  { id: "emoji-pizza", emoji: "🍕", name: "Pizza Slice", tags: ["pizza", "food", "party", "snack"] },
  { id: "emoji-boba", emoji: "🧋", name: "Bubble Tea", tags: ["boba", "tea", "drink", "cute"] },
  { id: "emoji-peace", emoji: "✌️", name: "Peace Sign", tags: ["peace", "hand", "pose", "gesture"] },
  { id: "emoji-heart-hands", emoji: "🫶", name: "Heart Hands", tags: ["love", "hands", "gesture", "sweet"] },
  { id: "emoji-rock", emoji: "🤘", name: "Rock On", tags: ["rock", "punk", "cool", "hand"] },
  { id: "emoji-eyes", emoji: "👀", name: "Side Eyes", tags: ["eyes", "look", "funny", "meme"] },
  { id: "emoji-kiss", emoji: "💋", name: "Lipstick Kiss", tags: ["kiss", "lips", "glam", "bold"] },
  { id: "emoji-crown", emoji: "👑", name: "Royal Crown", tags: ["crown", "queen", "king", "gold"] },
  { id: "emoji-disco", emoji: "🪩", name: "Disco Ball", tags: ["disco", "mirror", "party", "retro"] },
  { id: "emoji-bow", emoji: "🎀", name: "Pink Ribbon", tags: ["bow", "ribbon", "coquette", "pink"] },
];

const BUILTIN_SVG_STICKERS: readonly CatalogStickerItem[] = [
  // ==================== CUTE & COQUETTE ====================
  {
    id: "coq-silk-bow",
    name: "Silk Ribbon Bow",
    category: "coquette",
    kind: "svg",
    aspectRatio: 1.25,
    tags: ["bow", "ribbon", "pink", "coquette", "cute"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 200">
        <defs>
          <linearGradient id="bowG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffdce9"/>
            <stop offset="100%" stop-color="#e58aad"/>
          </linearGradient>
        </defs>
        <path d="M110 100 Q80 155 48 188 L82 182 Q106 142 120 108 Z" fill="url(#bowG)" stroke="#b35c7e" stroke-width="5" stroke-linejoin="round"/>
        <path d="M140 100 Q170 155 202 188 L168 182 Q144 142 130 108 Z" fill="url(#bowG)" stroke="#b35c7e" stroke-width="5" stroke-linejoin="round"/>
        <path d="M125 94 C55 20 18 68 52 114 C78 144 114 114 125 98 Z" fill="url(#bowG)" stroke="#b35c7e" stroke-width="5" stroke-linejoin="round"/>
        <path d="M125 94 C195 20 232 68 198 114 C172 144 136 114 125 98 Z" fill="url(#bowG)" stroke="#b35c7e" stroke-width="5" stroke-linejoin="round"/>
        <ellipse cx="125" cy="96" rx="18" ry="21" fill="#f8bfd4" stroke="#b35c7e" stroke-width="5"/>
      </svg>
    `),
  },
  {
    id: "coq-pearl-heart",
    name: "Pearl Heart Wreath",
    category: "coquette",
    kind: "svg",
    aspectRatio: 1,
    tags: ["pearl", "heart", "lace", "coquette", "bridal"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <path d="M100 162 C40 120 28 66 64 46 C84 35 100 54 100 66 C100 54 116 35 136 46 C172 66 160 120 100 162 Z" fill="#fce4ee" stroke="#dfa0b8" stroke-width="4"/>
        <g fill="#fffdf9" stroke="#d4b8c4" stroke-width="2.5">
          <circle cx="100" cy="58" r="9"/><circle cx="80" cy="44" r="9"/><circle cx="58" cy="48" r="9"/>
          <circle cx="44" cy="68" r="9"/><circle cx="46" cy="92" r="9"/><circle cx="60" cy="116" r="9"/>
          <circle cx="80" cy="138" r="9"/><circle cx="100" cy="156" r="9"/><circle cx="120" cy="138" r="9"/>
          <circle cx="140" cy="116" r="9"/><circle cx="154" cy="92" r="9"/><circle cx="156" cy="68" r="9"/>
          <circle cx="142" cy="48" r="9"/><circle cx="120" cy="44" r="9"/>
        </g>
      </svg>
    `),
  },
  {
    id: "coq-lace-heart",
    name: "Lace Doily Heart",
    category: "coquette",
    kind: "svg",
    aspectRatio: 1,
    tags: ["lace", "heart", "sweet", "pink", "doily"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <path d="M100 172 C32 124 18 62 60 38 C84 24 100 48 100 62 C100 48 116 24 140 38 C182 62 168 124 100 172 Z" fill="#ffffff" stroke="#e5a4bd" stroke-width="6" stroke-dasharray="10 6"/>
        <path d="M100 152 C50 114 40 70 68 52 C85 42 100 60 100 70 C100 60 115 42 132 52 C160 70 150 114 100 152 Z" fill="#f8bfd5"/>
      </svg>
    `),
  },
  {
    id: "coq-blossom",
    name: "Sakura Blossom",
    category: "coquette",
    kind: "svg",
    aspectRatio: 1,
    tags: ["flower", "blossom", "sakura", "pink", "floral"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <g fill="#fccadd" stroke="#d987a6" stroke-width="4">
          <circle cx="100" cy="54" r="34"/>
          <circle cx="144" cy="86" r="34"/>
          <circle cx="127" cy="138" r="34"/>
          <circle cx="73" cy="138" r="34"/>
          <circle cx="56" cy="86" r="34"/>
        </g>
        <circle cx="100" cy="100" r="22" fill="#ffe799" stroke="#e0b44c" stroke-width="4"/>
      </svg>
    `),
  },
  {
    id: "coq-swan-mirror",
    name: "Vanity Mirror",
    category: "coquette",
    kind: "svg",
    aspectRatio: 0.82,
    tags: ["mirror", "vanity", "princess", "coquette", "frame"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220">
        <rect x="80" y="150" width="20" height="54" rx="10" fill="#f3c1d4" stroke="#b96d8a" stroke-width="5"/>
        <ellipse cx="90" cy="92" rx="64" ry="74" fill="#f7cedd" stroke="#b96d8a" stroke-width="6"/>
        <ellipse cx="90" cy="92" rx="48" ry="58" fill="#e9f4ff" stroke="#ffffff" stroke-width="4"/>
        <path d="M68 62 L106 124" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      </svg>
    `),
  },

  // ==================== GOOFY & FUNNY ====================
  {
    id: "goofy-pixel-shades",
    name: "Deal With It Shades",
    category: "goofy",
    kind: "svg",
    aspectRatio: 2.4,
    tags: ["glasses", "shades", "meme", "funny", "pixel", "cool"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100" shape-rendering="crispEdges">
        <rect x="10" y="24" width="220" height="14" fill="#111115"/>
        <rect x="24" y="38" width="84" height="38" fill="#111115"/>
        <rect x="132" y="38" width="84" height="38" fill="#111115"/>
        <rect x="36" y="46" width="16" height="10" fill="#ffffff"/>
        <rect x="52" y="56" width="16" height="10" fill="#ffffff"/>
        <rect x="144" y="46" width="16" height="10" fill="#ffffff"/>
        <rect x="160" y="56" width="16" height="10" fill="#ffffff"/>
      </svg>
    `),
  },
  {
    id: "goofy-mustache",
    name: "Dapper Mustache",
    category: "goofy",
    kind: "svg",
    aspectRatio: 2.3,
    tags: ["mustache", "disguise", "silly", "face", "funny"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 100">
        <path d="M115 48 C95 18 52 18 28 48 C14 66 2 56 8 42 C-4 66 20 88 54 78 C84 70 102 58 115 56 C128 58 146 70 176 78 C210 88 234 66 222 42 C228 56 216 66 202 48 C178 18 135 18 115 48 Z" fill="#2d2024" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: "goofy-googly-eyes",
    name: "Googly Eyes",
    category: "goofy",
    kind: "svg",
    aspectRatio: 1.9,
    tags: ["eyes", "googly", "silly", "chaotic", "funny"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 116">
        <circle cx="62" cy="58" r="46" fill="#ffffff" stroke="#1f1f24" stroke-width="7"/>
        <circle cx="158" cy="58" r="46" fill="#ffffff" stroke="#1f1f24" stroke-width="7"/>
        <circle cx="76" cy="46" r="20" fill="#1f1f24"/>
        <circle cx="142" cy="72" r="20" fill="#1f1f24"/>
        <circle cx="82" cy="40" r="6" fill="#ffffff"/>
        <circle cx="148" cy="66" r="6" fill="#ffffff"/>
      </svg>
    `),
  },
  {
    id: "goofy-pow-burst",
    name: "Comic POW! Burst",
    category: "goofy",
    kind: "svg",
    aspectRatio: 1.2,
    tags: ["pow", "comic", "boom", "funny", "chaotic", "pop"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">
        <polygon points="120,8 148,48 198,22 184,72 232,96 186,126 206,176 152,154 124,194 94,154 40,178 58,126 10,98 58,72 42,22 92,48" fill="#ffde3b" stroke="#1e191b" stroke-width="7" stroke-linejoin="round"/>
        <text x="120" y="116" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="52" font-weight="900" fill="#ff3b5c" stroke="#1e191b" stroke-width="3">POW!</text>
      </svg>
    `),
  },
  {
    id: "goofy-speech-help",
    name: "Speech Bubble: HELP?!",
    category: "goofy",
    kind: "svg",
    aspectRatio: 1.35,
    tags: ["speech", "bubble", "help", "meme", "funny", "caption"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 178">
        <path d="M36 20 H204 A22 22 0 0 1 226 42 V112 A22 22 0 0 1 204 134 H98 L58 168 L68 134 H36 A22 22 0 0 1 14 112 V42 A22 22 0 0 1 36 20 Z" fill="#ffffff" stroke="#1e191b" stroke-width="7" stroke-linejoin="round"/>
        <text x="120" y="90" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="38" font-weight="900" fill="#1e191b">HELP?!</text>
      </svg>
    `),
  },
  {
    id: "goofy-scribble-crown",
    name: "Doodle King Crown",
    category: "goofy",
    kind: "svg",
    aspectRatio: 1.4,
    tags: ["crown", "doodle", "silly", "king", "queen"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 156">
        <path d="M24 132 L16 44 L72 88 L110 26 L148 88 L204 44 L196 132 Z" fill="#ffd43b" stroke="#231f20" stroke-width="7" stroke-linejoin="round"/>
        <circle cx="16" cy="34" r="10" fill="#ff5c8a" stroke="#231f20" stroke-width="5"/>
        <circle cx="110" cy="18" r="11" fill="#4dabf7" stroke="#231f20" stroke-width="5"/>
        <circle cx="204" cy="34" r="10" fill="#51cf66" stroke="#231f20" stroke-width="5"/>
      </svg>
    `),
  },

  // ==================== Y2K & CYBER ====================
  {
    id: "y2k-chrome-star",
    name: "Liquid Chrome Star",
    category: "y2k",
    kind: "svg",
    aspectRatio: 1,
    tags: ["chrome", "star", "silver", "y2k", "cyber", "metallic"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="chr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="35%" stop-color="#b8c7e0"/>
            <stop offset="52%" stop-color="#4e5d78"/>
            <stop offset="75%" stop-color="#e7f0ff"/>
            <stop offset="100%" stop-color="#7c90b3"/>
          </linearGradient>
        </defs>
        <path d="M100 8 Q114 86 192 100 Q114 114 100 192 Q86 114 8 100 Q86 86 100 8 Z" fill="url(#chr)" stroke="#2c374b" stroke-width="4"/>
        <circle cx="100" cy="100" r="12" fill="#ffffff" opacity="0.85"/>
      </svg>
    `),
  },
  {
    id: "y2k-orbit-planet",
    name: "Cyber Saturn Ring",
    category: "y2k",
    kind: "svg",
    aspectRatio: 1.45,
    tags: ["planet", "orbit", "ring", "y2k", "space", "cyber"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 165">
        <defs>
          <linearGradient id="orb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#7cf6ff"/>
            <stop offset="100%" stop-color="#6b66ff"/>
          </linearGradient>
        </defs>
        <circle cx="120" cy="82" r="46" fill="url(#orb)" stroke="#1e2448" stroke-width="5"/>
        <ellipse cx="120" cy="86" rx="104" ry="26" transform="rotate(-16 120 86)" fill="none" stroke="#ff5ec4" stroke-width="9"/>
        <ellipse cx="120" cy="86" rx="104" ry="26" transform="rotate(-16 120 86)" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      </svg>
    `),
  },
  {
    id: "y2k-cyber-flame",
    name: "Hot Cyber Flame",
    category: "y2k",
    kind: "svg",
    aspectRatio: 1.25,
    tags: ["flame", "fire", "y2k", "hot", "bold"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 176">
        <defs>
          <linearGradient id="flm" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="#ff1e6e"/>
            <stop offset="55%" stop-color="#ff7a18"/>
            <stop offset="100%" stop-color="#fff04b"/>
          </linearGradient>
        </defs>
        <path d="M22 146 C54 146 72 112 68 84 C96 112 118 82 114 34 C154 68 158 110 198 96 C180 138 144 162 94 162 C56 162 34 156 22 146 Z" fill="url(#flm)" stroke="#1c1224" stroke-width="6" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: "y2k-glitch-window",
    name: "Y2K Pop-Up Alert",
    category: "y2k",
    kind: "svg",
    aspectRatio: 1.45,
    tags: ["window", "glitch", "digital", "cyber", "computer", "y2k"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 232 160">
        <rect x="14" y="16" width="208" height="134" rx="8" fill="#1a1f3c"/>
        <rect x="8" y="10" width="208" height="134" rx="8" fill="#eef3ff" stroke="#253066" stroke-width="5"/>
        <rect x="8" y="10" width="208" height="32" rx="6" fill="#5c7cfa" stroke="#253066" stroke-width="5"/>
        <circle cx="28" cy="26" r="6" fill="#ff6b9d"/><circle cx="46" cy="26" r="6" fill="#ffd43b"/><circle cx="64" cy="26" r="6" fill="#69db7c"/>
        <text x="112" y="96" text-anchor="middle" font-family="Courier New, monospace" font-size="24" font-weight="700" fill="#253066">CUTE_OVERLOAD</text>
      </svg>
    `),
  },
  {
    id: "y2k-pixel-cursor",
    name: "Pixel Pointer",
    category: "y2k",
    kind: "svg",
    aspectRatio: 0.85,
    tags: ["cursor", "click", "mouse", "digital", "y2k"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 200">
        <polygon points="34,18 34,156 72,122 98,178 122,166 96,112 146,112" fill="#ffffff" stroke="#141622" stroke-width="8" stroke-linejoin="round"/>
      </svg>
    `),
  },

  // ==================== RETRO & VINTAGE ====================
  {
    id: "retro-groovy-flower",
    name: "70s Groovy Daisy",
    category: "retro",
    kind: "svg",
    aspectRatio: 1,
    tags: ["flower", "groovy", "70s", "retro", "smiley"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <g fill="#ff9248" stroke="#4a2c1d" stroke-width="5">
          <circle cx="100" cy="46" r="32"/><circle cx="146" cy="72" r="32"/>
          <circle cx="146" cy="128" r="32"/><circle cx="100" cy="154" r="32"/>
          <circle cx="54" cy="128" r="32"/><circle cx="54" cy="72" r="32"/>
        </g>
        <circle cx="100" cy="100" r="36" fill="#ffe066" stroke="#4a2c1d" stroke-width="5"/>
        <circle cx="88" cy="92" r="5" fill="#4a2c1d"/><circle cx="112" cy="92" r="5" fill="#4a2c1d"/>
        <path d="M84 108 Q100 124 116 108" fill="none" stroke="#4a2c1d" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: "retro-vinyl-disc",
    name: "Vinyl Record",
    category: "retro",
    kind: "svg",
    aspectRatio: 1,
    tags: ["vinyl", "music", "record", "retro", "vintage", "disc"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="86" fill="#1f1c20" stroke="#453d47" stroke-width="4"/>
        <circle cx="100" cy="100" r="68" fill="none" stroke="#38323a" stroke-width="3"/>
        <circle cx="100" cy="100" r="52" fill="none" stroke="#38323a" stroke-width="3"/>
        <circle cx="100" cy="100" r="32" fill="#f26a8d" stroke="#fff4e6" stroke-width="4"/>
        <circle cx="100" cy="100" r="8" fill="#fff4e6"/>
      </svg>
    `),
  },
  {
    id: "retro-approved-stamp",
    name: "Iconic Stamp",
    category: "retro",
    kind: "svg",
    aspectRatio: 1.75,
    tags: ["stamp", "iconic", "vintage", "ink", "badge"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 245 140">
        <rect x="14" y="18" width="217" height="104" rx="14" fill="none" stroke="#c93b4b" stroke-width="7"/>
        <rect x="24" y="28" width="197" height="84" rx="8" fill="none" stroke="#c93b4b" stroke-width="3" stroke-dasharray="10 6"/>
        <text x="122" y="83" text-anchor="middle" font-family="Courier New, Georgia, serif" font-size="38" font-weight="700" letter-spacing="4" fill="#c93b4b">ICONIC ★</text>
      </svg>
    `),
  },
  {
    id: "retro-cassette",
    name: "Mixtape Cassette",
    category: "retro",
    kind: "svg",
    aspectRatio: 1.5,
    tags: ["cassette", "tape", "mixtape", "90s", "retro", "music"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
        <rect x="16" y="18" width="208" height="124" rx="14" fill="#f4d8cd" stroke="#473335" stroke-width="6"/>
        <rect x="34" y="34" width="172" height="66" rx="8" fill="#fff8f0" stroke="#473335" stroke-width="4"/>
        <line x1="34" y1="54" x2="206" y2="54" stroke="#e87a90" stroke-width="6"/>
        <circle cx="82" cy="76" r="14" fill="#473335"/><circle cx="158" cy="76" r="14" fill="#473335"/>
        <polygon points="68,142 84,114 156,114 172,142" fill="#d9b4a7" stroke="#473335" stroke-width="4"/>
      </svg>
    `),
  },
  {
    id: "retro-xoxo-doodle",
    name: "Handwritten XOXO",
    category: "retro",
    kind: "svg",
    aspectRatio: 2.1,
    tags: ["xoxo", "doodle", "handwritten", "kiss", "note"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 110">
        <text x="115" y="76" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-style="italic" font-size="64" font-weight="700" fill="#b84a68" stroke="#ffffff" stroke-width="3">xoxo</text>
      </svg>
    `),
  },

  // ==================== DREAMY & SOFT ====================
  {
    id: "dreamy-pastel-cloud",
    name: "Daydream Cloud",
    category: "dreamy",
    kind: "svg",
    aspectRatio: 1.5,
    tags: ["cloud", "sky", "soft", "dreamy", "pastel"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
        <path d="M58 132 H188 A34 34 0 0 0 192 65 A46 46 0 0 0 104 46 A38 38 0 0 0 46 78 A28 28 0 0 0 58 132 Z" fill="#ffffff" stroke="#c8bfe7" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="96" cy="92" r="4.5" fill="#7d6fa3"/><circle cx="140" cy="92" r="4.5" fill="#7d6fa3"/>
        <ellipse cx="82" cy="100" rx="8" ry="5" fill="#fbcfe8"/><ellipse cx="154" cy="100" rx="8" ry="5" fill="#fbcfe8"/>
        <path d="M111 98 Q118 106 125 98" fill="none" stroke="#7d6fa3" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: "dreamy-crescent-moon",
    name: "Lullaby Moon & Star",
    category: "dreamy",
    kind: "svg",
    aspectRatio: 1,
    tags: ["moon", "star", "night", "celestial", "dreamy"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <path d="M132 30 A74 74 0 1 0 168 144 A58 58 0 1 1 132 30 Z" fill="#fff0a6" stroke="#d4b45c" stroke-width="5" stroke-linejoin="round"/>
        <path d="M144 58 Q148 76 166 80 Q148 84 144 102 Q140 84 122 80 Q140 76 144 58 Z" fill="#ffd6e8" stroke="#d48cab" stroke-width="3"/>
      </svg>
    `),
  },
  {
    id: "dreamy-butterfly",
    name: "Pastel Silk Butterfly",
    category: "dreamy",
    kind: "svg",
    aspectRatio: 1.2,
    tags: ["butterfly", "wings", "pastel", "fairy", "dreamy"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 184">
        <defs>
          <linearGradient id="bfw" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fbcfe8"/>
            <stop offset="50%" stop-color="#ddd6fe"/>
            <stop offset="100%" stop-color="#bae6fd"/>
          </linearGradient>
        </defs>
        <path d="M110 88 C68 18 12 36 26 88 C36 118 78 112 110 98 C142 112 184 118 194 88 C208 36 152 18 110 88 Z" fill="url(#bfw)" stroke="#7e6b9e" stroke-width="5"/>
        <path d="M110 98 C74 110 42 152 72 168 C94 178 106 142 110 116 C114 142 126 178 148 168 C178 152 146 110 110 98 Z" fill="url(#bfw)" stroke="#7e6b9e" stroke-width="5"/>
        <rect x="105" y="62" width="10" height="72" rx="5" fill="#685685"/>
      </svg>
    `),
  },
  {
    id: "dreamy-aura-halo",
    name: "Angel Aura Halo",
    category: "dreamy",
    kind: "svg",
    aspectRatio: 2.2,
    tags: ["halo", "angel", "aura", "glow", "dreamy"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110">
        <ellipse cx="120" cy="56" rx="96" ry="28" fill="none" stroke="#ffe57f" stroke-width="14"/>
        <ellipse cx="120" cy="56" rx="96" ry="28" fill="none" stroke="#ffffff" stroke-width="4"/>
      </svg>
    `),
  },

  // ==================== COOL & EDITORIAL ====================
  {
    id: "edit-brutalist-star",
    name: "Brutalist 8-Point Star",
    category: "editorial",
    kind: "svg",
    aspectRatio: 1,
    tags: ["star", "brutalist", "black", "mono", "editorial", "bold"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <polygon points="100,6 116,70 166,34 130,84 194,100 130,116 166,166 116,130 100,194 84,130 34,166 70,116 6,100 70,84 34,34 84,70" fill="#18181b" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: "edit-crosshair",
    name: "Studio Crosshair",
    category: "editorial",
    kind: "svg",
    aspectRatio: 1,
    tags: ["target", "focus", "crosshair", "minimal", "camera", "editorial"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="64" fill="none" stroke="#18181b" stroke-width="6"/>
        <line x1="100" y1="14" x2="100" y2="62" stroke="#18181b" stroke-width="6" stroke-linecap="round"/>
        <line x1="100" y1="138" x2="100" y2="186" stroke="#18181b" stroke-width="6" stroke-linecap="round"/>
        <line x1="14" y1="100" x2="62" y2="100" stroke="#18181b" stroke-width="6" stroke-linecap="round"/>
        <line x1="138" y1="100" x2="186" y2="100" stroke="#18181b" stroke-width="6" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="7" fill="#e11d48"/>
      </svg>
    `),
  },
  {
    id: "edit-checker-tape",
    name: "Checker Washi Tape",
    category: "editorial",
    kind: "svg",
    aspectRatio: 2.8,
    tags: ["checker", "tape", "washi", "mono", "skate", "cool"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 252 90">
        <rect x="6" y="10" width="240" height="70" fill="#ffffff" stroke="#18181b" stroke-width="4"/>
        <g fill="#18181b">
          <rect x="6" y="10" width="30" height="35"/><rect x="66" y="10" width="30" height="35"/>
          <rect x="126" y="10" width="30" height="35"/><rect x="186" y="10" width="30" height="35"/>
          <rect x="36" y="45" width="30" height="35"/><rect x="96" y="45" width="30" height="35"/>
          <rect x="156" y="45" width="30" height="35"/><rect x="216" y="45" width="30" height="35"/>
        </g>
      </svg>
    `),
  },
  {
    id: "edit-barcode-tag",
    name: "Editorial Barcode Label",
    category: "editorial",
    kind: "svg",
    aspectRatio: 1.85,
    tags: ["barcode", "label", "minimal", "fashion", "tag", "editorial"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 130">
        <rect x="8" y="8" width="224" height="114" rx="10" fill="#ffffff" stroke="#18181b" stroke-width="5"/>
        <g fill="#18181b">
          <rect x="28" y="24" width="6" height="64"/><rect x="40" y="24" width="12" height="64"/>
          <rect x="60" y="24" width="4" height="64"/><rect x="72" y="24" width="10" height="64"/>
          <rect x="90" y="24" width="6" height="64"/><rect x="104" y="24" width="16" height="64"/>
          <rect x="128" y="24" width="4" height="64"/><rect x="140" y="24" width="12" height="64"/>
          <rect x="160" y="24" width="8" height="64"/><rect x="176" y="24" width="4" height="64"/>
          <rect x="188" y="24" width="14" height="64"/><rect x="208" y="24" width="6" height="64"/>
        </g>
        <text x="120" y="108" text-anchor="middle" font-family="Courier New, monospace" font-size="16" font-weight="700" letter-spacing="5" fill="#18181b">PRETTY // 01</text>
      </svg>
    `),
  },
  {
    id: "edit-wire-globe",
    name: "Wireframe Globe",
    category: "editorial",
    kind: "svg",
    aspectRatio: 1,
    tags: ["globe", "world", "wireframe", "streetwear", "editorial", "y2k"],
    imageSrc: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="80" fill="#ffffff" fill-opacity="0.85" stroke="#18181b" stroke-width="6"/>
        <ellipse cx="100" cy="100" rx="42" ry="80" fill="none" stroke="#18181b" stroke-width="4.5"/>
        <ellipse cx="100" cy="100" rx="80" ry="34" fill="none" stroke="#18181b" stroke-width="4.5"/>
        <line x1="20" y1="100" x2="180" y2="100" stroke="#18181b" stroke-width="4.5"/>
        <line x1="100" y1="20" x2="100" y2="180" stroke="#18181b" stroke-width="4.5"/>
      </svg>
    `),
  },
];

export const BUILTIN_STICKER_LIBRARY: readonly CatalogStickerItem[] = [
  ...EMOJI_DEFS.map(
    (entry): CatalogStickerItem => ({
      id: entry.id,
      name: entry.name,
      category: "emojis",
      kind: "emoji",
      emoji: entry.emoji,
      aspectRatio: 1,
      tags: entry.tags,
    })
  ),
  ...BUILTIN_SVG_STICKERS,
];

const BUILTIN_BY_ID = new Map<string, CatalogStickerItem>(
  BUILTIN_STICKER_LIBRARY.map((item) => [item.id, item])
);

export function getBuiltinStickerById(
  stickerId: string
): CatalogStickerItem | undefined {
  return BUILTIN_BY_ID.get(stickerId);
}

export function getStickerCategoryMeta(
  categoryId: StickerCategoryId
): StickerCategoryMeta {
  return (
    STICKER_CATEGORIES.find((c) => c.id === categoryId) ?? STICKER_CATEGORIES[0]
  );
}
