/**
 * Sova's Bags — Pixélomancien Complete 440-Unit Animated Roster + 126 Swappable Skins
 * Aggregates every unique HD animated character from Dungeon Maker (279), Dungeon Squad (92), and Dungeon Within (69).
 * All 126 Dark Lord & Dungeon Squad alternate costumes are attached as swappable wardrobe skins on their 23 base characters.
 */

const MODULE_ID = "sovas-bags";
const ACTOR_PACK_ID = `${MODULE_ID}.sovas-bags-actors`;

export const BANNER_META = {
  monsters: { key: "monsters", label: "Monstres & Fusions", icon: "🐉", desc: "Tous les Monstres & Fusions (Dungeon Maker, Squad & Within)" },
  within:   { key: "within",   label: "Dungeon Within",     icon: "🌌", desc: "Les 69 unités complètes de Dungeon Within (Bêtes, Élémentaires, Morts-Vivants, Héros)" },
  heroes:   { key: "heroes",   label: "Héros & Déesses",    icon: "👑", desc: "Tous les Héros, Déesses, Paladins, Ninjas & Archanges" },
  corrupt:  { key: "corrupt",  label: "Corrompus & Lords",  icon: "💀", desc: "Dark Lords, Héros Corrompus (FH / Corrupt) & Secrets" },
  all:      { key: "all",      label: "Universelle (TOUT)", icon: "🌀", desc: "Les 440 personnages uniques animés des 3 jeux réunis !" }
};

const RAW_SKINS_BY_SLUG = {
  "diablo-ecarlate": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "diablo-ecarlate"
    },
    {
      "id": "ds-wedding-mon-008",
      "label": "Mariée Royale",
      "slug": "ds-wedding-mon-008"
    },
    {
      "id": "ds-season-0-mon-008",
      "label": "Saison Spéciale",
      "slug": "ds-season-0-mon-008"
    }
  ],
  "dm-mon-0001": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0001"
    },
    {
      "id": "dm-mon-1001",
      "label": "Éveillée",
      "slug": "dm-mon-1001"
    },
    {
      "id": "dm-mon-2001",
      "label": "Transcendée",
      "slug": "dm-mon-2001"
    },
    {
      "id": "dm-mon-1201",
      "label": "Séraphique",
      "slug": "dm-mon-1201"
    },
    {
      "id": "dm-mon-5001",
      "label": "Impériale",
      "slug": "dm-mon-5001"
    },
    {
      "id": "dm-mon-1101",
      "label": "Mariée",
      "slug": "dm-mon-1101"
    },
    {
      "id": "dm-mon-1401",
      "label": "Maid de Combat",
      "slug": "dm-mon-1401"
    },
    {
      "id": "dm-mon-3001",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3001"
    },
    {
      "id": "dm-mon-4001",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4001"
    },
    {
      "id": "dm-mon-6001",
      "label": "Estivale",
      "slug": "dm-mon-6001"
    },
    {
      "id": "dm-mon-7001",
      "label": "Halloween",
      "slug": "dm-mon-7001"
    },
    {
      "id": "dm-mon-8001",
      "label": "Hivernale",
      "slug": "dm-mon-8001"
    },
    {
      "id": "dm-mon-9001",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9001"
    }
  ],
  "dm-mon-0002": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0002"
    },
    {
      "id": "dm-mon-1002",
      "label": "Éveillée",
      "slug": "dm-mon-1002"
    },
    {
      "id": "dm-mon-2002",
      "label": "Transcendée",
      "slug": "dm-mon-2002"
    },
    {
      "id": "dm-mon-1302",
      "label": "Démoniaque",
      "slug": "dm-mon-1302"
    },
    {
      "id": "dm-mon-5002",
      "label": "Impériale",
      "slug": "dm-mon-5002"
    },
    {
      "id": "dm-mon-1102",
      "label": "Mariée",
      "slug": "dm-mon-1102"
    },
    {
      "id": "dm-mon-1402",
      "label": "Maid de Combat",
      "slug": "dm-mon-1402"
    },
    {
      "id": "dm-mon-3002",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3002"
    },
    {
      "id": "dm-mon-4002",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4002"
    },
    {
      "id": "dm-mon-6002",
      "label": "Estivale",
      "slug": "dm-mon-6002"
    },
    {
      "id": "dm-mon-7002",
      "label": "Halloween",
      "slug": "dm-mon-7002"
    },
    {
      "id": "dm-mon-8002",
      "label": "Hivernale",
      "slug": "dm-mon-8002"
    },
    {
      "id": "dm-mon-9002",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9002"
    }
  ],
  "dm-mon-0003": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0003"
    },
    {
      "id": "dm-mon-1003",
      "label": "Éveillée",
      "slug": "dm-mon-1003"
    },
    {
      "id": "dm-mon-2003",
      "label": "Transcendée",
      "slug": "dm-mon-2003"
    },
    {
      "id": "dm-mon-1203",
      "label": "Séraphique",
      "slug": "dm-mon-1203"
    },
    {
      "id": "dm-mon-5003",
      "label": "Impériale",
      "slug": "dm-mon-5003"
    },
    {
      "id": "dm-mon-1103",
      "label": "Mariée",
      "slug": "dm-mon-1103"
    },
    {
      "id": "dm-mon-1403",
      "label": "Maid de Combat",
      "slug": "dm-mon-1403"
    },
    {
      "id": "dm-mon-3003",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3003"
    },
    {
      "id": "dm-mon-4003",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4003"
    },
    {
      "id": "dm-mon-6003",
      "label": "Estivale",
      "slug": "dm-mon-6003"
    },
    {
      "id": "dm-mon-7003",
      "label": "Halloween",
      "slug": "dm-mon-7003"
    },
    {
      "id": "dm-mon-8003",
      "label": "Hivernale",
      "slug": "dm-mon-8003"
    },
    {
      "id": "dm-mon-9003",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9003"
    }
  ],
  "dm-mon-0004": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0004"
    },
    {
      "id": "dm-mon-1004",
      "label": "Éveillée",
      "slug": "dm-mon-1004"
    },
    {
      "id": "dm-mon-2004",
      "label": "Transcendée",
      "slug": "dm-mon-2004"
    },
    {
      "id": "dm-mon-1304",
      "label": "Démoniaque",
      "slug": "dm-mon-1304"
    },
    {
      "id": "dm-mon-5004",
      "label": "Impériale",
      "slug": "dm-mon-5004"
    },
    {
      "id": "dm-mon-1104",
      "label": "Mariée",
      "slug": "dm-mon-1104"
    },
    {
      "id": "dm-mon-1404",
      "label": "Maid de Combat",
      "slug": "dm-mon-1404"
    },
    {
      "id": "dm-mon-3004",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3004"
    },
    {
      "id": "dm-mon-4004",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4004"
    },
    {
      "id": "dm-mon-6004",
      "label": "Estivale",
      "slug": "dm-mon-6004"
    },
    {
      "id": "dm-mon-7004",
      "label": "Halloween",
      "slug": "dm-mon-7004"
    },
    {
      "id": "dm-mon-8004",
      "label": "Hivernale",
      "slug": "dm-mon-8004"
    },
    {
      "id": "dm-mon-9004",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9004"
    }
  ],
  "dm-mon-0005": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0005"
    },
    {
      "id": "dm-mon-1005",
      "label": "Éveillée",
      "slug": "dm-mon-1005"
    },
    {
      "id": "dm-mon-2005",
      "label": "Transcendée",
      "slug": "dm-mon-2005"
    },
    {
      "id": "dm-mon-1205",
      "label": "Séraphique",
      "slug": "dm-mon-1205"
    },
    {
      "id": "dm-mon-5005",
      "label": "Impériale",
      "slug": "dm-mon-5005"
    },
    {
      "id": "dm-mon-1105",
      "label": "Mariée",
      "slug": "dm-mon-1105"
    },
    {
      "id": "dm-mon-1405",
      "label": "Maid de Combat",
      "slug": "dm-mon-1405"
    },
    {
      "id": "dm-mon-3005",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3005"
    },
    {
      "id": "dm-mon-4005",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4005"
    },
    {
      "id": "dm-mon-6005",
      "label": "Estivale",
      "slug": "dm-mon-6005"
    },
    {
      "id": "dm-mon-7005",
      "label": "Halloween",
      "slug": "dm-mon-7005"
    },
    {
      "id": "dm-mon-8005",
      "label": "Hivernale",
      "slug": "dm-mon-8005"
    },
    {
      "id": "dm-mon-9005",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9005"
    }
  ],
  "dm-mon-0006": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0006"
    },
    {
      "id": "dm-mon-1006",
      "label": "Éveillée",
      "slug": "dm-mon-1006"
    },
    {
      "id": "dm-mon-2006",
      "label": "Transcendée",
      "slug": "dm-mon-2006"
    },
    {
      "id": "dm-mon-1306",
      "label": "Démoniaque",
      "slug": "dm-mon-1306"
    },
    {
      "id": "dm-mon-5006",
      "label": "Impériale",
      "slug": "dm-mon-5006"
    },
    {
      "id": "dm-mon-1106",
      "label": "Mariée",
      "slug": "dm-mon-1106"
    },
    {
      "id": "dm-mon-1406",
      "label": "Maid de Combat",
      "slug": "dm-mon-1406"
    },
    {
      "id": "dm-mon-3006",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3006"
    },
    {
      "id": "dm-mon-4006",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4006"
    },
    {
      "id": "dm-mon-6006",
      "label": "Estivale",
      "slug": "dm-mon-6006"
    },
    {
      "id": "dm-mon-7006",
      "label": "Halloween",
      "slug": "dm-mon-7006"
    },
    {
      "id": "dm-mon-8006",
      "label": "Hivernale",
      "slug": "dm-mon-8006"
    },
    {
      "id": "dm-mon-9006",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9006"
    }
  ],
  "dm-mon-0007": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0007"
    },
    {
      "id": "dm-mon-1007",
      "label": "Éveillée",
      "slug": "dm-mon-1007"
    },
    {
      "id": "dm-mon-2007",
      "label": "Transcendée",
      "slug": "dm-mon-2007"
    },
    {
      "id": "dm-mon-1207",
      "label": "Séraphique",
      "slug": "dm-mon-1207"
    },
    {
      "id": "dm-mon-5007",
      "label": "Impériale",
      "slug": "dm-mon-5007"
    },
    {
      "id": "dm-mon-1107",
      "label": "Mariée",
      "slug": "dm-mon-1107"
    },
    {
      "id": "dm-mon-1407",
      "label": "Maid de Combat",
      "slug": "dm-mon-1407"
    },
    {
      "id": "dm-mon-3007",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3007"
    },
    {
      "id": "dm-mon-4007",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4007"
    },
    {
      "id": "dm-mon-6007",
      "label": "Estivale",
      "slug": "dm-mon-6007"
    },
    {
      "id": "dm-mon-7007",
      "label": "Halloween",
      "slug": "dm-mon-7007"
    },
    {
      "id": "dm-mon-8007",
      "label": "Hivernale",
      "slug": "dm-mon-8007"
    },
    {
      "id": "dm-mon-9007",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9007"
    }
  ],
  "dm-mon-0008": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0008"
    },
    {
      "id": "dm-mon-1008",
      "label": "Éveillée",
      "slug": "dm-mon-1008"
    },
    {
      "id": "dm-mon-2008",
      "label": "Transcendée",
      "slug": "dm-mon-2008"
    },
    {
      "id": "dm-mon-1308",
      "label": "Démoniaque",
      "slug": "dm-mon-1308"
    },
    {
      "id": "dm-mon-5008",
      "label": "Impériale",
      "slug": "dm-mon-5008"
    },
    {
      "id": "dm-mon-1108",
      "label": "Mariée",
      "slug": "dm-mon-1108"
    },
    {
      "id": "dm-mon-1408",
      "label": "Maid de Combat",
      "slug": "dm-mon-1408"
    },
    {
      "id": "dm-mon-3008",
      "label": "Hanbok Royal",
      "slug": "dm-mon-3008"
    },
    {
      "id": "dm-mon-4008",
      "label": "Kimono Pourpre",
      "slug": "dm-mon-4008"
    },
    {
      "id": "dm-mon-6008",
      "label": "Estivale",
      "slug": "dm-mon-6008"
    },
    {
      "id": "dm-mon-7008",
      "label": "Halloween",
      "slug": "dm-mon-7008"
    },
    {
      "id": "dm-mon-8008",
      "label": "Hivernale",
      "slug": "dm-mon-8008"
    },
    {
      "id": "dm-mon-9008",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9008"
    }
  ],
  "dm-mon-0009": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0009"
    },
    {
      "id": "dm-mon-1009",
      "label": "Éveillée",
      "slug": "dm-mon-1009"
    },
    {
      "id": "dm-mon-2009",
      "label": "Transcendée",
      "slug": "dm-mon-2009"
    },
    {
      "id": "dm-mon-1209",
      "label": "Séraphique",
      "slug": "dm-mon-1209"
    },
    {
      "id": "dm-mon-1309",
      "label": "Démoniaque",
      "slug": "dm-mon-1309"
    },
    {
      "id": "dm-mon-1109",
      "label": "Mariée",
      "slug": "dm-mon-1109"
    },
    {
      "id": "dm-mon-1409",
      "label": "Maid de Combat",
      "slug": "dm-mon-1409"
    },
    {
      "id": "dm-mon-9009",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9009"
    }
  ],
  "dm-mon-0010": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "dm-mon-0010"
    },
    {
      "id": "dm-mon-1010",
      "label": "Éveillée",
      "slug": "dm-mon-1010"
    },
    {
      "id": "dm-mon-2010",
      "label": "Transcendée",
      "slug": "dm-mon-2010"
    },
    {
      "id": "dm-mon-1410",
      "label": "Maid de Combat",
      "slug": "dm-mon-1410"
    },
    {
      "id": "dm-mon-9010",
      "label": "Chibi 8-Bit",
      "slug": "dm-mon-9010"
    }
  ],
  "ds-mon-001": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-001"
    },
    {
      "id": "ds-wedding-mon-001",
      "label": "Mariée Royale",
      "slug": "ds-wedding-mon-001"
    },
    {
      "id": "cerbere-meka",
      "label": "Méka Cyber",
      "slug": "cerbere-meka"
    }
  ],
  "ds-mon-002": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-002"
    },
    {
      "id": "ds-beta-mon-002",
      "label": "Prototype",
      "slug": "ds-beta-mon-002"
    },
    {
      "id": "ds-season-1-mon-002",
      "label": "Saison Spéciale",
      "slug": "ds-season-1-mon-002"
    }
  ],
  "ds-mon-004": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-004"
    },
    {
      "id": "ds-meka-mon-004",
      "label": "Méka Cyber",
      "slug": "ds-meka-mon-004"
    },
    {
      "id": "ds-season-2-mon-004",
      "label": "Saison Spéciale",
      "slug": "ds-season-2-mon-004"
    }
  ],
  "ds-mon-005": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-005"
    },
    {
      "id": "ds-neo-mon-005",
      "label": "Néo-Cyberpunk",
      "slug": "ds-neo-mon-005"
    }
  ],
  "ds-mon-006": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-006"
    },
    {
      "id": "ds-neo-mon-006",
      "label": "Néo-Cyberpunk",
      "slug": "ds-neo-mon-006"
    }
  ],
  "ds-mon-007": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-007"
    },
    {
      "id": "ds-wedding-mon-007",
      "label": "Mariée Royale",
      "slug": "ds-wedding-mon-007"
    }
  ],
  "ds-mon-009": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-009"
    },
    {
      "id": "ds-neo-mon-009",
      "label": "Néo-Cyberpunk",
      "slug": "ds-neo-mon-009"
    },
    {
      "id": "ds-season-3-mon-009",
      "label": "Saison Spéciale",
      "slug": "ds-season-3-mon-009"
    }
  ],
  "ds-mon-010": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-010"
    },
    {
      "id": "ds-uniform-mon-010",
      "label": "Commandante",
      "slug": "ds-uniform-mon-010"
    }
  ],
  "ds-mon-013": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "ds-mon-013"
    },
    {
      "id": "ds-medic-mon-013",
      "label": "Infirmière de Combat",
      "slug": "ds-medic-mon-013"
    }
  ],
  "faucheuse-stellaire": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "faucheuse-stellaire"
    },
    {
      "id": "ds-medic-mon-011",
      "label": "Infirmière de Combat",
      "slug": "ds-medic-mon-011"
    }
  ],
  "kitsune-neuf-queues": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "kitsune-neuf-queues"
    },
    {
      "id": "ds-medic-mon-012",
      "label": "Infirmière de Combat",
      "slug": "ds-medic-mon-012"
    }
  ],
  "kraken-abyssal": [
    {
      "id": "base",
      "label": "Forme de Base",
      "slug": "kraken-abyssal"
    },
    {
      "id": "ds-uniform-mon-003",
      "label": "Commandante",
      "slug": "ds-uniform-mon-003"
    },
    {
      "id": "ds-meka-mon-003",
      "label": "Méka Cyber",
      "slug": "ds-meka-mon-003"
    }
  ]
};

export const PIXEL_SKINS_BY_SLUG = Object.fromEntries(
  Object.entries(RAW_SKINS_BY_SLUG).map(([baseSlug, list]) => [
    baseSlug,
    list.map((sk) => ({
      ...sk,
      portrait: `modules/${MODULE_ID}/assets/pixelmancer/${sk.slug}.webp`,
      tokenAnim: `modules/${MODULE_ID}/assets/pixelmancer/${sk.slug}.webm`
    }))
  ])
);

export function getSkinsForSlug(slug) {
  return PIXEL_SKINS_BY_SLUG[slug] || [];
}

export const PIXEL_MONSTER_CATALOG = [
  {
    "id": "sovapixMob000025",
    "slug": "esprit-des-flammes",
    "name": "Esprit des Flammes",
    "game": "dw",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Pyromancienne",
    "size": 1
  },
  {
    "id": "sovapixMob000026",
    "slug": "esprit-des-vents",
    "name": "Esprit des Vents",
    "game": "dw",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soutien Véloce",
    "size": 1
  },
  {
    "id": "sovapixMob000028",
    "slug": "ecureuil-rodeur",
    "name": "Écureuil Rôdeur",
    "game": "dw",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Éclaireur Agile",
    "size": 1
  },
  {
    "id": "sovapixMob000029",
    "slug": "dullahan-cyan",
    "name": "Dullahan Cyan",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Chevalier Sans Tête",
    "size": 1
  },
  {
    "id": "sovapixMob000031",
    "slug": "lame-de-magma",
    "name": "Lame de Magma",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Épéiste Volcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000032",
    "slug": "banshee-fantome",
    "name": "Banshee Fantôme",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Mage Psychique",
    "size": 1
  },
  {
    "id": "sovapixMob000016",
    "slug": "arachne-du-neant",
    "name": "Arachné du Néant",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Contrôle & Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000017",
    "slug": "seraphin-solaire",
    "name": "Séraphin Solaire",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Céleste Offensif & Soin",
    "size": 2
  },
  {
    "id": "sovapixMob000018",
    "slug": "reine-des-glaces",
    "name": "Reine des Glaces",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Cryo AoE",
    "size": 1
  },
  {
    "id": "sovapixMob000033",
    "slug": "minotaure-abyssal",
    "name": "Minotaure Abyssal",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Colosse Givrant",
    "size": 1
  },
  {
    "id": "sovapixMob000034",
    "slug": "chevaliere-licorne",
    "name": "Chevalière Licorne",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Lancière Céleste",
    "size": 1
  },
  {
    "id": "sovapixMob000035",
    "slug": "liche-necromancienne",
    "name": "Liche Nécromancienne",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Archimage Nécrotique",
    "size": 1
  },
  {
    "id": "sovapixMob000036",
    "slug": "titan-de-magma",
    "name": "Titan de Magma",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Colosse Incandescent",
    "size": 1
  },
  {
    "id": "sovapixMob000021",
    "slug": "kraken-abyssal",
    "name": "Kraken Abyssal",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Seigneur des Profondeurs",
    "size": 2
  },
  {
    "id": "sovapixMob000022",
    "slug": "kitsune-neuf-queues",
    "name": "Kitsune Neuf-Queues",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Archimage & Support",
    "size": 2
  },
  {
    "id": "sovapixMob000023",
    "slug": "diablo-ecarlate",
    "name": "Diablo Écarlate",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Seigneur Démoniaque",
    "size": 2
  },
  {
    "id": "sovapixMob000024",
    "slug": "faucheuse-stellaire",
    "name": "Faucheuse Stellaire",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Avatar de la Fin",
    "size": 2
  },
  {
    "id": "sovapixMob000037",
    "slug": "seigneur-squelette",
    "name": "Seigneur Squelette",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Roi des Os Colossal",
    "size": 1
  },
  {
    "id": "sovapixMob000038",
    "slug": "reine-de-sang",
    "name": "Reine de Sang Vampire",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Souveraine Écarlate",
    "size": 1
  },
  {
    "id": "sovapixMob000039",
    "slug": "archonte-astrale",
    "name": "Archonte Astrale",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Chronomancienne Cosmique",
    "size": 2
  },
  {
    "id": "sovapixMob000040",
    "slug": "ange-de-la-mort",
    "name": "Ange de la Mort",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Séraphin Spectral",
    "size": 2
  },
  {
    "id": "sovapixMob000041",
    "slug": "kunoichi-8bit",
    "name": "Kunoichi 8-Bit",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Ninja Agile",
    "size": 1
  },
  {
    "id": "sovapixMob000042",
    "slug": "neko-ninja",
    "name": "Neko Ninja",
    "game": "dw",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin Félin",
    "size": 1
  },
  {
    "id": "sovapixMob000043",
    "slug": "sorciere-lapine",
    "name": "Sorcière Lapine",
    "game": "dw",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Apprentie Mage",
    "size": 1
  },
  {
    "id": "sovapixMob000044",
    "slug": "archere-sylvestre",
    "name": "Archère Sylvestre",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Tireuse d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000045",
    "slug": "clerc-croisee",
    "name": "Clerc Croisée",
    "game": "dw",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soigneuse Sacrée",
    "size": 1
  },
  {
    "id": "sovapixMob000046",
    "slug": "samourai-ecarlate",
    "name": "Samouraï Écarlate",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître Katana",
    "size": 1
  },
  {
    "id": "sovapixMob000047",
    "slug": "miko-onmyoji",
    "name": "Miko Onmyoji",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Exorciste de Feu",
    "size": 1
  },
  {
    "id": "sovapixMob000048",
    "slug": "paladin-dargent",
    "name": "Paladin d'Argent",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Gardienne Sacrée",
    "size": 1
  },
  {
    "id": "sovapixMob000049",
    "slug": "assassin-du-desert",
    "name": "Assassin du Désert",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Ombre Furtive",
    "size": 1
  },
  {
    "id": "sovapixMob000050",
    "slug": "hallebardiere-sombre",
    "name": "Hallebardière Sombre",
    "game": "dw",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin Déchue",
    "size": 1
  },
  {
    "id": "sovapixMob000051",
    "slug": "ninja-lame-azur",
    "name": "Ninja Lame d'Azur",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître Shinobi",
    "size": 1
  },
  {
    "id": "sovapixMob000052",
    "slug": "paladin-marteau-foudre",
    "name": "Paladin Marteau-Foudre",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Templière d'Orage",
    "size": 1
  },
  {
    "id": "sovapixMob000053",
    "slug": "paladin-dechu-azur",
    "name": "Paladin Déchu Azur",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Chevalier Corrompu",
    "size": 1
  },
  {
    "id": "sovapixMob000054",
    "slug": "archimage-tempete",
    "name": "Archimage Tempête",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Grande Sorcière",
    "size": 1
  },
  {
    "id": "sovapixMob000055",
    "slug": "archange-epeiste",
    "name": "Archange Épéiste",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Valkyrie Céleste",
    "size": 1
  },
  {
    "id": "sovapixMob000056",
    "slug": "deesse-solaire",
    "name": "Déesse Solaire",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Radiante",
    "size": 2
  },
  {
    "id": "sovapixMob000057",
    "slug": "archange-seraphique",
    "name": "Archange Séraphique",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Souveraine aux 6 Épées",
    "size": 2
  },
  {
    "id": "sovapixMob000058",
    "slug": "deesse-de-la-guerre",
    "name": "Déesse de la Guerre",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Impératrice d'Or & Pourpre",
    "size": 2
  },
  {
    "id": "sovapixMob000059",
    "slug": "deesse-prisme",
    "name": "Déesse Prisme Cosmique",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Avatar Astral",
    "size": 2
  },
  {
    "id": "sovapixMob000060",
    "slug": "archange-corrompue",
    "name": "Archange Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Déesse Déchue du Néant",
    "size": 2
  },
  {
    "id": "sovapixMob000061",
    "slug": "dm-darkdealercat",
    "name": "Chat Marchand des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître des Ombres",
    "size": 2
  },
  {
    "id": "sovapixMob000062",
    "slug": "dm-fh-001",
    "name": "Magicienne Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000063",
    "slug": "dm-fh-002",
    "name": "Prêtresse Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000064",
    "slug": "dm-fh-003",
    "name": "Archère Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000065",
    "slug": "dm-fh-004",
    "name": "Épéiste Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000066",
    "slug": "dm-fh-005",
    "name": "Garde Hallebardière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000067",
    "slug": "dm-fh-006",
    "name": "Berserker Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000068",
    "slug": "dm-fh-007",
    "name": "Assassine Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000069",
    "slug": "dm-fh-008",
    "name": "Ninja Voleuse Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Ninja Voleuse",
    "size": 1
  },
  {
    "id": "sovapixMob000070",
    "slug": "dm-fh-009",
    "name": "Fermière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000071",
    "slug": "dm-fh-010",
    "name": "Aventurière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000072",
    "slug": "dm-fh-011",
    "name": "Maid Villageoise Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000073",
    "slug": "dm-fh-012",
    "name": "Barde Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000074",
    "slug": "dm-fh-013",
    "name": "Moine Martiale Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000075",
    "slug": "dm-fh-014",
    "name": "Chevalière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000076",
    "slug": "dm-fh-015",
    "name": "Garde Royale Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000077",
    "slug": "dm-fh-016",
    "name": "Paladin Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000078",
    "slug": "dm-fh-017",
    "name": "Ange Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000079",
    "slug": "dm-fh-018",
    "name": "Cuisinière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000080",
    "slug": "dm-fh-019",
    "name": "Alchimiste Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000081",
    "slug": "dm-fh-020",
    "name": "Artilleuse Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000082",
    "slug": "dm-fh-021",
    "name": "Mage Vaudou Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000083",
    "slug": "dm-fh-022",
    "name": "Valkyrie Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000084",
    "slug": "dm-fh-023",
    "name": "Tueuse de Dragons Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000085",
    "slug": "dm-fh-024",
    "name": "Artiste Martiale Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000086",
    "slug": "dm-fh-025",
    "name": "Miko Onmyoji Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000087",
    "slug": "dm-fh-026",
    "name": "Exécutrice Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000088",
    "slug": "dm-fh-027",
    "name": "Sorcier Vaudou Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000089",
    "slug": "dm-fh-028",
    "name": "Jardinière Arcanique Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000090",
    "slug": "dm-fh-029",
    "name": "Artilleuse Explosive Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000091",
    "slug": "dm-fh-030",
    "name": "Invocatrice de Foudre Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000092",
    "slug": "dm-fh-031",
    "name": "Invocatrice de Givre Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000093",
    "slug": "dm-fh-032",
    "name": "Combattante Pinky Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000094",
    "slug": "dm-fh-033",
    "name": "Athlète d'Ombre Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000095",
    "slug": "dm-fh-034",
    "name": "Samouraï Écarlate Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000096",
    "slug": "dm-fh-035",
    "name": "Ninja Lapine Stellaire Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000097",
    "slug": "dm-fh-036",
    "name": "Fantôme aux Ciseaux Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000098",
    "slug": "dm-fh-101",
    "name": "Magicienne Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000099",
    "slug": "dm-fh-102",
    "name": "Prêtresse Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000100",
    "slug": "dm-fh-103",
    "name": "Archère Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000101",
    "slug": "dm-fh-104",
    "name": "Épéiste Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000102",
    "slug": "dm-fh-105",
    "name": "Garde Hallebardière Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000103",
    "slug": "dm-fh-106",
    "name": "Berserker Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000104",
    "slug": "dm-fh-107",
    "name": "Assassine Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000105",
    "slug": "dm-fh-108",
    "name": "Ninja Voleuse Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Ninja Voleuse",
    "size": 1
  },
  {
    "id": "sovapixMob000106",
    "slug": "dm-fh-109",
    "name": "Fermière Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000107",
    "slug": "dm-fh-110",
    "name": "Aventurière Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000108",
    "slug": "dm-fh-111",
    "name": "Maid Villageoise Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000109",
    "slug": "dm-fh-112",
    "name": "Barde Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000110",
    "slug": "dm-fh-113",
    "name": "Moine Martiale Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000111",
    "slug": "dm-fh-114",
    "name": "Chevalière Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000112",
    "slug": "dm-fh-115",
    "name": "Garde Royale Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000113",
    "slug": "dm-fh-116",
    "name": "Paladin Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000114",
    "slug": "dm-fh-117",
    "name": "Ange Élite Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000115",
    "slug": "dm-fh-118",
    "name": "Grand Chef Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000116",
    "slug": "dm-fh-119",
    "name": "Élémentaliste Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000117",
    "slug": "dm-fh-120",
    "name": "Artilleuse Lourde Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000118",
    "slug": "dm-fh-121",
    "name": "Nécromancienne Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000119",
    "slug": "dm-fh-122",
    "name": "Séraphin Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000120",
    "slug": "dm-fh-123",
    "name": "Asura Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000121",
    "slug": "dm-fh-124",
    "name": "Miko de l'Oracle Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000122",
    "slug": "dm-fh-125",
    "name": "Inquisitrice Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000123",
    "slug": "dm-fh-201",
    "name": "Savant du Mana Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000124",
    "slug": "dm-fh-202",
    "name": "Mère Révérende Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000125",
    "slug": "dm-fh-203",
    "name": "Pirate Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000126",
    "slug": "dm-fh-204",
    "name": "Capitaine Chevalière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000127",
    "slug": "dm-fh-205",
    "name": "Lancière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000128",
    "slug": "dm-fh-206",
    "name": "Guerrière Barbare Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000129",
    "slug": "dm-fh-207",
    "name": "Régicide Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000130",
    "slug": "dm-fh-208",
    "name": "Vagabonde Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Ninja Voleuse",
    "size": 1
  },
  {
    "id": "sovapixMob000131",
    "slug": "dm-fh-209",
    "name": "Forgeronne Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000132",
    "slug": "dm-fh-210",
    "name": "Chasseresse Inuit Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000133",
    "slug": "dm-fh-211",
    "name": "Servante de Combat Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000134",
    "slug": "dm-fh-212",
    "name": "Dompteuse de Serpents Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000135",
    "slug": "dm-fh-213",
    "name": "Danseuse Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000136",
    "slug": "dm-fh-214",
    "name": "Épéiste Magique Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000137",
    "slug": "dm-fh-216",
    "name": "Haut Paladin Corrompu",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000138",
    "slug": "dm-fh-217",
    "name": "Archange Corrompue (DM)",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître des Ombres",
    "size": 2
  },
  {
    "id": "sovapixMob000139",
    "slug": "dm-fh-218",
    "name": "Roi Cuisinier Corrompu",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000140",
    "slug": "dm-fh-219",
    "name": "Joaillière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000141",
    "slug": "dm-fh-220",
    "name": "Arme Tactique Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000142",
    "slug": "dm-fh-221",
    "name": "Sorcière de la Mort Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Nécromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000143",
    "slug": "dm-fh-222",
    "name": "Athéna Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Paladin / Gardien",
    "size": 2
  },
  {
    "id": "sovapixMob000144",
    "slug": "dm-fh-223",
    "name": "Petit Dragon Corrompu",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Combattant Brutal",
    "size": 2
  },
  {
    "id": "sovapixMob000145",
    "slug": "dm-fh-224",
    "name": "Impératrice Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Assassin / Ninja",
    "size": 2
  },
  {
    "id": "sovapixMob000146",
    "slug": "dm-fh-225",
    "name": "Oratrice Divine Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Paladin / Gardien",
    "size": 2
  },
  {
    "id": "sovapixMob000147",
    "slug": "dm-fh-301",
    "name": "Déesse des Eaux Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Déchue",
    "size": 2
  },
  {
    "id": "sovapixMob000148",
    "slug": "dm-fh-302",
    "name": "Déesse du Feu Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Déchue",
    "size": 2
  },
  {
    "id": "sovapixMob000149",
    "slug": "dm-fh-303",
    "name": "Déesse de la Nature Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Déchue",
    "size": 2
  },
  {
    "id": "sovapixMob000150",
    "slug": "dm-fh-304",
    "name": "Déesse des Ténèbres Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Déchue",
    "size": 2
  },
  {
    "id": "sovapixMob000151",
    "slug": "dm-fh-305",
    "name": "Déesse de la Lumière Corrompue",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Déchue",
    "size": 2
  },
  {
    "id": "sovapixMob000152",
    "slug": "dm-hero-001",
    "name": "Magicienne",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000153",
    "slug": "dm-hero-002",
    "name": "Prêtresse",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000154",
    "slug": "dm-hero-003",
    "name": "Archère",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000155",
    "slug": "dm-hero-004",
    "name": "Épéiste",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000156",
    "slug": "dm-hero-005",
    "name": "Garde Hallebardière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000157",
    "slug": "dm-hero-006",
    "name": "Berserker",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000158",
    "slug": "dm-hero-007",
    "name": "Assassine",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000159",
    "slug": "dm-hero-008",
    "name": "Ninja Voleuse",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Ninja Voleuse",
    "size": 1
  },
  {
    "id": "sovapixMob000160",
    "slug": "dm-hero-009",
    "name": "Fermière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000161",
    "slug": "dm-hero-010",
    "name": "Aventurière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000162",
    "slug": "dm-hero-011",
    "name": "Maid Villageoise",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000163",
    "slug": "dm-hero-012",
    "name": "Barde",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000164",
    "slug": "dm-hero-013",
    "name": "Moine Martiale",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000165",
    "slug": "dm-hero-014",
    "name": "Chevalière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000166",
    "slug": "dm-hero-015",
    "name": "Garde Royale",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000167",
    "slug": "dm-hero-016",
    "name": "Paladin",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000168",
    "slug": "dm-hero-017",
    "name": "Ange",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000169",
    "slug": "dm-hero-018",
    "name": "Cuisinière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000170",
    "slug": "dm-hero-019",
    "name": "Alchimiste",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000171",
    "slug": "dm-hero-020",
    "name": "Artilleuse",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000172",
    "slug": "dm-hero-021",
    "name": "Mage Vaudou",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000173",
    "slug": "dm-hero-023",
    "name": "Tueuse de Dragons",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000174",
    "slug": "dm-hero-024",
    "name": "Artiste Martiale",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000175",
    "slug": "dm-hero-026",
    "name": "Exécutrice",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000176",
    "slug": "dm-hero-027",
    "name": "Sorcier Vaudou",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000177",
    "slug": "dm-hero-028",
    "name": "Jardinière Arcanique",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000178",
    "slug": "dm-hero-029",
    "name": "Artilleuse Explosive",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000179",
    "slug": "dm-hero-030",
    "name": "Invocatrice de Foudre",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000180",
    "slug": "dm-hero-031",
    "name": "Invocatrice de Givre",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000181",
    "slug": "dm-hero-032",
    "name": "Combattante Pinky",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000182",
    "slug": "dm-hero-033",
    "name": "Athlète d'Ombre",
    "game": "dm",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000183",
    "slug": "dm-hero-035",
    "name": "Ninja Lapine Stellaire",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000184",
    "slug": "dm-hero-036",
    "name": "Fantôme aux Ciseaux",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000185",
    "slug": "dm-hero-101",
    "name": "Magicienne Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000186",
    "slug": "dm-hero-102",
    "name": "Prêtresse Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000187",
    "slug": "dm-hero-103",
    "name": "Archère Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000188",
    "slug": "dm-hero-104",
    "name": "Épéiste Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000189",
    "slug": "dm-hero-105",
    "name": "Garde Hallebardière Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000190",
    "slug": "dm-hero-106",
    "name": "Berserker Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000191",
    "slug": "dm-hero-107",
    "name": "Assassine Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000192",
    "slug": "dm-hero-109",
    "name": "Fermière Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000193",
    "slug": "dm-hero-110",
    "name": "Aventurière Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000194",
    "slug": "dm-hero-111",
    "name": "Maid Villageoise Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000195",
    "slug": "dm-hero-112",
    "name": "Barde Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000196",
    "slug": "dm-hero-113",
    "name": "Moine Martiale Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000197",
    "slug": "dm-hero-114",
    "name": "Chevalière Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000198",
    "slug": "dm-hero-115",
    "name": "Garde Royale Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000199",
    "slug": "dm-hero-116",
    "name": "Paladin Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000200",
    "slug": "dm-hero-117",
    "name": "Ange Élite",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000201",
    "slug": "dm-hero-118",
    "name": "Grand Chef",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000202",
    "slug": "dm-hero-119",
    "name": "Élémentaliste",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000203",
    "slug": "dm-hero-120",
    "name": "Artilleuse Lourde",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000204",
    "slug": "dm-hero-121",
    "name": "Nécromancien",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000205",
    "slug": "dm-hero-122",
    "name": "Séraphin",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000206",
    "slug": "dm-hero-123",
    "name": "Asura",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000207",
    "slug": "dm-hero-124",
    "name": "Miko de l'Oracle",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000208",
    "slug": "dm-hero-125",
    "name": "Inquisitrice",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000209",
    "slug": "dm-hero-201",
    "name": "Savant du Mana",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000210",
    "slug": "dm-hero-202",
    "name": "Mère Révérende",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000211",
    "slug": "dm-hero-203",
    "name": "Pirate",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000212",
    "slug": "dm-hero-204",
    "name": "Capitaine Chevalière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000213",
    "slug": "dm-hero-205",
    "name": "Lancière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000214",
    "slug": "dm-hero-206",
    "name": "Guerrière Barbare",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000215",
    "slug": "dm-hero-207",
    "name": "Régicide",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000216",
    "slug": "dm-hero-208",
    "name": "Vagabonde",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Ninja Voleuse",
    "size": 1
  },
  {
    "id": "sovapixMob000217",
    "slug": "dm-hero-209",
    "name": "Forgeronne",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000218",
    "slug": "dm-hero-210",
    "name": "Chasseresse Inuit",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000219",
    "slug": "dm-hero-211",
    "name": "Servante de Combat",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000220",
    "slug": "dm-hero-212",
    "name": "Dompteuse de Serpents",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000221",
    "slug": "dm-hero-213",
    "name": "Danseuse",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000222",
    "slug": "dm-hero-214",
    "name": "Épéiste Magique",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000223",
    "slug": "dm-hero-216",
    "name": "Haut Paladin",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000224",
    "slug": "dm-hero-217",
    "name": "Archange",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Soutien & Soin",
    "size": 2
  },
  {
    "id": "sovapixMob000225",
    "slug": "dm-hero-218",
    "name": "Roi Cuisinier",
    "game": "dm",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000226",
    "slug": "dm-hero-219",
    "name": "Joaillière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000227",
    "slug": "dm-hero-220",
    "name": "Arme Tactique",
    "game": "dm",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000228",
    "slug": "dm-hero-221",
    "name": "Sorcière de la Mort",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Nécromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000229",
    "slug": "dm-hero-222",
    "name": "Athéna",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Paladin / Gardien",
    "size": 2
  },
  {
    "id": "sovapixMob000230",
    "slug": "dm-hero-223",
    "name": "Petit Dragon",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Combattant Brutal",
    "size": 2
  },
  {
    "id": "sovapixMob000231",
    "slug": "dm-hero-224",
    "name": "Impératrice",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Assassin / Ninja",
    "size": 2
  },
  {
    "id": "sovapixMob000232",
    "slug": "dm-hero-225",
    "name": "Oratrice Divine",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Paladin / Gardien",
    "size": 2
  },
  {
    "id": "sovapixMob000233",
    "slug": "dm-hero-301",
    "name": "Déesse des Eaux",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Majeure",
    "size": 2
  },
  {
    "id": "sovapixMob000234",
    "slug": "dm-hero-302",
    "name": "Déesse du Feu",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Majeure",
    "size": 2
  },
  {
    "id": "sovapixMob000235",
    "slug": "dm-hero-303",
    "name": "Déesse de la Nature",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Majeure",
    "size": 2
  },
  {
    "id": "sovapixMob000236",
    "slug": "dm-hero-304",
    "name": "Déesse des Ténèbres",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Majeure",
    "size": 2
  },
  {
    "id": "sovapixMob000237",
    "slug": "dm-hero-305",
    "name": "Déesse de la Lumière",
    "game": "dm",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité Majeure",
    "size": 2
  },
  {
    "id": "sovapixMob000239",
    "slug": "dm-mon-0001",
    "name": "Lilith, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Souveraine Charmeuse",
    "size": 2
  },
  {
    "id": "sovapixMob000240",
    "slug": "dm-mon-0002",
    "name": "Elizabeth, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Seigneur de Sang",
    "size": 2
  },
  {
    "id": "sovapixMob000241",
    "slug": "dm-mon-0003",
    "name": "Rebecca, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Nécromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000242",
    "slug": "dm-mon-0004",
    "name": "Emma, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Combattant Brutal",
    "size": 2
  },
  {
    "id": "sovapixMob000243",
    "slug": "dm-mon-0005",
    "name": "Tania, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Pyromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000244",
    "slug": "dm-mon-0006",
    "name": "Floria, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Gardien Sylvestre",
    "size": 2
  },
  {
    "id": "sovapixMob000245",
    "slug": "dm-mon-0007",
    "name": "Marielle, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Cryomancien",
    "size": 2
  },
  {
    "id": "sovapixMob000246",
    "slug": "dm-mon-0008",
    "name": "Irea, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000247",
    "slug": "dm-mon-0009",
    "name": "Viper, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître du Venin",
    "size": 2
  },
  {
    "id": "sovapixMob000248",
    "slug": "dm-mon-001",
    "name": "Minotaure Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000249",
    "slug": "dm-mon-0010",
    "name": "Metronome, Seigneur des Ténèbres",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître des Ombres",
    "size": 2
  },
  {
    "id": "sovapixMob000250",
    "slug": "dm-mon-002",
    "name": "Orque Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000251",
    "slug": "dm-mon-003",
    "name": "Gobeline",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000252",
    "slug": "dm-mon-004",
    "name": "Fille Tréant",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000253",
    "slug": "dm-mon-005",
    "name": "Nymphe des Roses",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000254",
    "slug": "dm-mon-006",
    "name": "Diablotine",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000255",
    "slug": "dm-mon-007",
    "name": "Chienne des Enfers",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000256",
    "slug": "dm-mon-008",
    "name": "Salamandre Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000257",
    "slug": "dm-mon-009",
    "name": "Cauchemar Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000258",
    "slug": "dm-mon-010",
    "name": "Slime Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000259",
    "slug": "dm-mon-011",
    "name": "Femme-Lézard",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000260",
    "slug": "dm-mon-012",
    "name": "Succube",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000261",
    "slug": "dm-mon-013",
    "name": "Chevalière Noire",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000262",
    "slug": "dm-mon-014",
    "name": "Phénix Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000263",
    "slug": "dm-mon-015",
    "name": "Méduse Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000264",
    "slug": "dm-mon-016",
    "name": "Ifrit Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000265",
    "slug": "dm-mon-017",
    "name": "Naga Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000266",
    "slug": "dm-mon-018",
    "name": "Faucheuse Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000267",
    "slug": "dm-mon-019",
    "name": "Goule Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000268",
    "slug": "dm-mon-020",
    "name": "Gargouille Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000270",
    "slug": "dm-mon-022",
    "name": "Liche Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000271",
    "slug": "dm-mon-023",
    "name": "Vampire Fille",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Seigneur de Sang",
    "size": 1
  },
  {
    "id": "sovapixMob000272",
    "slug": "dm-mon-024",
    "name": "Thétis",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000273",
    "slug": "dm-mon-026",
    "name": "Cléopâtre",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000274",
    "slug": "dm-mon-027",
    "name": "Suparna",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000275",
    "slug": "dm-mon-028",
    "name": "Fée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000276",
    "slug": "dm-mon-029",
    "name": "Croc-Blanc",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000277",
    "slug": "dm-mon-031",
    "name": "Séphiroth",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000278",
    "slug": "dm-mon-032",
    "name": "Baphomet",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000279",
    "slug": "dm-mon-033",
    "name": "Chevalier de la Mort",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000280",
    "slug": "dm-mon-034",
    "name": "Vouivre Rouge",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000281",
    "slug": "dm-mon-035",
    "name": "Dryanide",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000282",
    "slug": "dm-mon-036",
    "name": "Dragon d'Os",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000283",
    "slug": "dm-mon-037",
    "name": "Ignis",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000284",
    "slug": "dm-mon-038",
    "name": "Corbeau Sombre",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000285",
    "slug": "dm-mon-039",
    "name": "Miko Dragon",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000286",
    "slug": "dm-mon-040",
    "name": "Moissonneuse d'Âmes",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000287",
    "slug": "dm-mon-041",
    "name": "Messagère des Cieux",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000288",
    "slug": "dm-mon-042",
    "name": "Druide Ancien",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000289",
    "slug": "dm-mon-043",
    "name": "Fille Dimensionnelle",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000290",
    "slug": "dm-mon-044",
    "name": "Thétis Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Soutien & Soin",
    "size": 2
  },
  {
    "id": "sovapixMob000291",
    "slug": "dm-mon-045",
    "name": "Arachné Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître des Ombres",
    "size": 2
  },
  {
    "id": "sovapixMob000292",
    "slug": "dm-mon-046",
    "name": "Cléopâtre Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000293",
    "slug": "dm-mon-048",
    "name": "Fée Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Soutien & Soin",
    "size": 2
  },
  {
    "id": "sovapixMob000294",
    "slug": "dm-mon-049",
    "name": "Croc-Blanc Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Combattant Brutal",
    "size": 2
  },
  {
    "id": "sovapixMob000295",
    "slug": "dm-mon-050",
    "name": "Shiva Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Cryomancien",
    "size": 2
  },
  {
    "id": "sovapixMob000296",
    "slug": "dm-mon-051",
    "name": "Séphiroth Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Soutien & Soin",
    "size": 2
  },
  {
    "id": "sovapixMob000297",
    "slug": "dm-mon-052",
    "name": "Baphomet Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Nécromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000298",
    "slug": "dm-mon-053",
    "name": "Chevalier de la Mort Éveillé",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Tank Cuirassé",
    "size": 2
  },
  {
    "id": "sovapixMob000299",
    "slug": "dm-mon-054",
    "name": "Vouivre Rouge Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Pyromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000300",
    "slug": "dm-mon-055",
    "name": "Dryanide Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Soutien & Soin",
    "size": 2
  },
  {
    "id": "sovapixMob000301",
    "slug": "dm-mon-056",
    "name": "Dragon d'Os Éveillé",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Assassin / Ninja",
    "size": 2
  },
  {
    "id": "sovapixMob000302",
    "slug": "dm-mon-057",
    "name": "Ignis Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Pyromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000303",
    "slug": "dm-mon-058",
    "name": "Corbeau Sombre Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître du Venin",
    "size": 2
  },
  {
    "id": "sovapixMob000304",
    "slug": "dm-mon-059",
    "name": "Miko Dragon Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Tireur d'Élite",
    "size": 2
  },
  {
    "id": "sovapixMob000305",
    "slug": "dm-mon-060",
    "name": "Moissonneuse d'Âmes Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000306",
    "slug": "dm-mon-061",
    "name": "Messagère des Cieux Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000307",
    "slug": "dm-mon-062",
    "name": "Druide Ancien Éveillé",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Gardien Sylvestre",
    "size": 2
  },
  {
    "id": "sovapixMob000308",
    "slug": "dm-mon-063",
    "name": "Fille Dimensionnelle Éveillée",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Tank Cuirassé",
    "size": 2
  },
  {
    "id": "sovapixMob000309",
    "slug": "dm-mon-064",
    "name": "Esprit Follet",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Pyromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000310",
    "slug": "dm-mon-065",
    "name": "Kirin Céleste",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000336",
    "slug": "dm-mon-112",
    "name": "Harpie",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000379",
    "slug": "dm-mon-145",
    "name": "Sirène",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000382",
    "slug": "dm-mon-148",
    "name": "Graine des Ténèbres",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000383",
    "slug": "dm-mon-149",
    "name": "Graine de Nature",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000384",
    "slug": "dm-mon-151",
    "name": "Graine de Feu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000385",
    "slug": "dm-mon-152",
    "name": "Graine de Lumière",
    "game": "dm",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000386",
    "slug": "dm-mon-153",
    "name": "Élémentaire d'Ombre Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000387",
    "slug": "dm-mon-154",
    "name": "Élémentaire de Nature Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000388",
    "slug": "dm-mon-155",
    "name": "Élémentaire d'Eau Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000389",
    "slug": "dm-mon-156",
    "name": "Élémentaire de Feu Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000390",
    "slug": "dm-mon-157",
    "name": "Élémentaire de Lumière Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Tank Cuirassé",
    "size": 1
  },
  {
    "id": "sovapixMob000391",
    "slug": "dm-mon-158",
    "name": "Grand Élémentaire d'Ombre",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000392",
    "slug": "dm-mon-159",
    "name": "Grand Élémentaire de Nature",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000393",
    "slug": "dm-mon-160",
    "name": "Grand Élémentaire d'Eau",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000394",
    "slug": "dm-mon-161",
    "name": "Grand Élémentaire de Feu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000395",
    "slug": "dm-mon-162",
    "name": "Grand Élémentaire de Lumière",
    "game": "dm",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000396",
    "slug": "dm-mon-163",
    "name": "Seigneur de l'Ombre Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Nécromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000397",
    "slug": "dm-mon-164",
    "name": "Seigneur de la Nature Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Gardien Sylvestre",
    "size": 2
  },
  {
    "id": "sovapixMob000398",
    "slug": "dm-mon-165",
    "name": "Seigneur des Eaux Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Cryomancien",
    "size": 2
  },
  {
    "id": "sovapixMob000399",
    "slug": "dm-mon-166",
    "name": "Seigneur du Feu Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Pyromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000400",
    "slug": "dm-mon-167",
    "name": "Seigneur de la Lumière Corrompu",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000401",
    "slug": "dm-mon-169",
    "name": "Loup de Foudre",
    "game": "dm",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000470",
    "slug": "dm-story-001",
    "name": "Assassine des Glaces (Éclipse)",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Assassin / Ninja",
    "size": 2
  },
  {
    "id": "sovapixMob000471",
    "slug": "dm-story-002",
    "name": "Chroniqueuse des Abysses",
    "game": "dm",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000473",
    "slug": "ds-corrupt-0001",
    "name": "Épéiste Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000474",
    "slug": "ds-corrupt-0002",
    "name": "Magicienne Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000475",
    "slug": "ds-corrupt-0003",
    "name": "Archère Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000476",
    "slug": "ds-corrupt-0004",
    "name": "Prêtresse Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000477",
    "slug": "ds-corrupt-0005",
    "name": "Maid Villageoise Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000478",
    "slug": "ds-corrupt-0006",
    "name": "Aventurière Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000479",
    "slug": "ds-corrupt-0102",
    "name": "Luna (Prêtresse) Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000480",
    "slug": "ds-corrupt-0301",
    "name": "Acolyte d'Abondance Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Assassin / Ninja",
    "size": 2
  },
  {
    "id": "sovapixMob000481",
    "slug": "ds-corrupt-1001",
    "name": "Chevalière Solaire Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000482",
    "slug": "ds-corrupt-1002",
    "name": "Danseuse Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000483",
    "slug": "ds-corrupt-1003",
    "name": "Prêtresse Solaire Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000484",
    "slug": "ds-corrupt-1004",
    "name": "Vagabonde du Désert Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000485",
    "slug": "ds-corrupt-1005",
    "name": "Assassine des Sables Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000486",
    "slug": "ds-corrupt-1006",
    "name": "Momie Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000487",
    "slug": "ds-corrupt-1101",
    "name": "Anubis Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000488",
    "slug": "ds-corrupt-1102",
    "name": "Horus Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000489",
    "slug": "ds-corrupt-1103",
    "name": "Sphinx Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000490",
    "slug": "ds-corrupt-1301",
    "name": "Acolyte de la Joie Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître du Venin",
    "size": 2
  },
  {
    "id": "sovapixMob000491",
    "slug": "ds-corrupt-2001",
    "name": "Mage de Givre Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000492",
    "slug": "ds-corrupt-2002",
    "name": "Prêtresse Infernale Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000493",
    "slug": "ds-corrupt-2003",
    "name": "Viking Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000494",
    "slug": "ds-corrupt-2004",
    "name": "Seigneur de Guerre Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000495",
    "slug": "ds-corrupt-2005",
    "name": "Vierge de Guerre Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000496",
    "slug": "ds-corrupt-2006",
    "name": "Berserker Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000497",
    "slug": "ds-corrupt-2101",
    "name": "Thor Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000498",
    "slug": "ds-corrupt-2102",
    "name": "Loki Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000499",
    "slug": "ds-corrupt-3001",
    "name": "Haute Magicienne Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000500",
    "slug": "ds-corrupt-3002",
    "name": "Haute Prêtresse Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000501",
    "slug": "ds-corrupt-3003",
    "name": "Assassine Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000502",
    "slug": "ds-corrupt-3004",
    "name": "Capitaine Chevalière Corrompue (DS)",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000503",
    "slug": "ds-corrupt-3005",
    "name": "Capitaine Éclaireuse Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000504",
    "slug": "ds-corrupt-3101",
    "name": "Enki (Lame d'Azur) Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000505",
    "slug": "ds-corrupt-3102",
    "name": "Enlil (Déesse Solaire) Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître des Ombres",
    "size": 2
  },
  {
    "id": "sovapixMob000506",
    "slug": "ds-corrupt-3301",
    "name": "Apôtre Vaillante Corrompue",
    "game": "ds",
    "banner": "corrupt",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité / Boss",
    "size": 2
  },
  {
    "id": "sovapixMob000507",
    "slug": "ds-hero-0001",
    "name": "Épéiste (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000508",
    "slug": "ds-hero-0002",
    "name": "Magicienne (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000509",
    "slug": "ds-hero-0004",
    "name": "Prêtresse (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000510",
    "slug": "ds-hero-0005",
    "name": "Maid Villageoise (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000511",
    "slug": "ds-hero-0006",
    "name": "Aventurière (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000512",
    "slug": "ds-hero-0102",
    "name": "Luna (Prêtresse)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000513",
    "slug": "ds-hero-0201",
    "name": "Guide Sacrée",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000514",
    "slug": "ds-hero-0202",
    "name": "Prêtresse d'Abondance",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Gardien Sylvestre",
    "size": 1
  },
  {
    "id": "sovapixMob000515",
    "slug": "ds-hero-0301",
    "name": "Acolyte d'Abondance",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Assassin / Ninja",
    "size": 2
  },
  {
    "id": "sovapixMob000516",
    "slug": "ds-hero-0401",
    "name": "Déesse Ailée d'Or",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité / Boss",
    "size": 2
  },
  {
    "id": "sovapixMob000517",
    "slug": "ds-hero-1001",
    "name": "Chevalière Solaire",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000518",
    "slug": "ds-hero-1002",
    "name": "Danseuse (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000519",
    "slug": "ds-hero-1003",
    "name": "Prêtresse Solaire",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000520",
    "slug": "ds-hero-1004",
    "name": "Vagabonde du Désert",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000521",
    "slug": "ds-hero-1006",
    "name": "Momie (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000522",
    "slug": "ds-hero-1101",
    "name": "Anubis",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000523",
    "slug": "ds-hero-1102",
    "name": "Horus",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000524",
    "slug": "ds-hero-1103",
    "name": "Sphinx",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000525",
    "slug": "ds-hero-1301",
    "name": "Acolyte de la Joie",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître du Venin",
    "size": 2
  },
  {
    "id": "sovapixMob000526",
    "slug": "ds-hero-1401",
    "name": "Déesse Pharaonne d'Ombre",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité / Boss",
    "size": 2
  },
  {
    "id": "sovapixMob000527",
    "slug": "ds-hero-2001",
    "name": "Mage de Givre",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000528",
    "slug": "ds-hero-2002",
    "name": "Prêtresse Infernale",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000529",
    "slug": "ds-hero-2003",
    "name": "Viking",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000530",
    "slug": "ds-hero-2004",
    "name": "Seigneur de Guerre",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000531",
    "slug": "ds-hero-2005",
    "name": "Vierge de Guerre",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000532",
    "slug": "ds-hero-2006",
    "name": "Berserker (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000533",
    "slug": "ds-hero-2102",
    "name": "Loki",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000534",
    "slug": "ds-hero-2301",
    "name": "Acolyte de la Paix",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité / Boss",
    "size": 2
  },
  {
    "id": "sovapixMob000535",
    "slug": "ds-hero-3002",
    "name": "Haute Prêtresse",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000536",
    "slug": "ds-hero-3003",
    "name": "Assassine (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000537",
    "slug": "ds-hero-3004",
    "name": "Capitaine Chevalière (DS)",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000538",
    "slug": "ds-hero-3005",
    "name": "Capitaine Éclaireuse",
    "game": "ds",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000539",
    "slug": "ds-hero-3301",
    "name": "Apôtre Vaillante",
    "game": "ds",
    "banner": "heroes",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Divinité / Boss",
    "size": 2
  },
  {
    "id": "sovapixMob000545",
    "slug": "ds-mon-001",
    "name": "Cerbère (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Combattant Brutal",
    "size": 2
  },
  {
    "id": "sovapixMob000546",
    "slug": "ds-mon-002",
    "name": "Titan (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000547",
    "slug": "ds-mon-004",
    "name": "Jörmungand (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître du Venin",
    "size": 2
  },
  {
    "id": "sovapixMob000548",
    "slug": "ds-mon-005",
    "name": "Méduse (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000549",
    "slug": "ds-mon-006",
    "name": "Sthéno (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000550",
    "slug": "ds-mon-007",
    "name": "Chimère (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Combattant Brutal",
    "size": 2
  },
  {
    "id": "sovapixMob000551",
    "slug": "ds-mon-009",
    "name": "Pégase Sombre (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000552",
    "slug": "ds-mon-010",
    "name": "Chien des Enfers (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Pyromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000553",
    "slug": "ds-mon-013",
    "name": "Spectateur (Beholder) (Squad)",
    "game": "ds",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Maître des Ombres",
    "size": 2
  },
  {
    "id": "sovapixMob000566",
    "slug": "dw-bst001",
    "name": "Rhéa (Souveraine Bête)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Paladin / Gardien",
    "size": 2
  },
  {
    "id": "sovapixMob000567",
    "slug": "dw-bst102",
    "name": "Selkie",
    "game": "dw",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000568",
    "slug": "dw-bst201",
    "name": "Harpie (DW)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000569",
    "slug": "dw-bst202",
    "name": "Tigresse",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000570",
    "slug": "dw-bst301",
    "name": "Wendigo",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000571",
    "slug": "dw-bst302",
    "name": "Lamia",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000572",
    "slug": "dw-bst402",
    "name": "Griffon",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000573",
    "slug": "dw-bst403",
    "name": "Manticore",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000574",
    "slug": "dw-bst501",
    "name": "Sphinx (DW)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000575",
    "slug": "dw-bst502",
    "name": "Basilic",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000576",
    "slug": "dw-bst503",
    "name": "Cocatrix",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000577",
    "slug": "dw-bst601",
    "name": "Pégase",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Paladin / Gardien",
    "size": 2
  },
  {
    "id": "sovapixMob000578",
    "slug": "dw-bst602",
    "name": "Gorgone",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000579",
    "slug": "dw-bst603",
    "name": "Ugallu",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Mage Arcanique",
    "size": 2
  },
  {
    "id": "sovapixMob000580",
    "slug": "dw-elm001",
    "name": "Aura (Déesse Élémentaire)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Gardien Sylvestre",
    "size": 2
  },
  {
    "id": "sovapixMob000581",
    "slug": "dw-elm101",
    "name": "Esprit d'Eau",
    "game": "dw",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000582",
    "slug": "dw-elm104",
    "name": "Slime",
    "game": "dw",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Maître du Venin",
    "size": 1
  },
  {
    "id": "sovapixMob000583",
    "slug": "dw-elm201",
    "name": "Élémentaire des Rêves",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000584",
    "slug": "dw-elm202",
    "name": "Fée Violoniste",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Fée Musicienne",
    "size": 1
  },
  {
    "id": "sovapixMob000585",
    "slug": "dw-elm203",
    "name": "Soldat Bourgeon",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000586",
    "slug": "dw-elm301",
    "name": "Kelpie",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000587",
    "slug": "dw-elm303",
    "name": "Sylphide",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000588",
    "slug": "dw-elm401",
    "name": "Élémentaire du Chagrin",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000589",
    "slug": "dw-elm402",
    "name": "Cauchemar (DW)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000590",
    "slug": "dw-elm403",
    "name": "Chevalier Bourgeon",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000591",
    "slug": "dw-elm501",
    "name": "Élémentaire d'Eau Majeur",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000592",
    "slug": "dw-elm502",
    "name": "Élémentaire de Vent Majeur",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000593",
    "slug": "dw-elm602",
    "name": "Arachné",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Cryomancien",
    "size": 2
  },
  {
    "id": "sovapixMob000594",
    "slug": "dw-elm603",
    "name": "Phénix",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Pyromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000595",
    "slug": "dw-hero001",
    "name": "Apprentie Épéiste",
    "game": "dw",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000596",
    "slug": "dw-hero003",
    "name": "Apprentie Archère",
    "game": "dw",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Tireur d'Élite",
    "size": 1
  },
  {
    "id": "sovapixMob000597",
    "slug": "dw-hero005",
    "name": "Fermière (DW)",
    "game": "dw",
    "banner": "heroes",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000598",
    "slug": "dw-hero101",
    "name": "Épéiste Solaire",
    "game": "dw",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000599",
    "slug": "dw-hero102",
    "name": "Danseuse (DW)",
    "game": "dw",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000600",
    "slug": "dw-hero103",
    "name": "Traqueuse",
    "game": "dw",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Paladin / Gardien",
    "size": 1
  },
  {
    "id": "sovapixMob000601",
    "slug": "dw-hero104",
    "name": "Prêtresse Solaire (DW)",
    "game": "dw",
    "banner": "heroes",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Soutien & Soin",
    "size": 1
  },
  {
    "id": "sovapixMob000602",
    "slug": "dw-hero201",
    "name": "Sorcière des Ténèbres",
    "game": "dw",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Mage Arcanique",
    "size": 1
  },
  {
    "id": "sovapixMob000603",
    "slug": "dw-hero202",
    "name": "Sorcière de Givre",
    "game": "dw",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Cryomancien",
    "size": 1
  },
  {
    "id": "sovapixMob000604",
    "slug": "dw-hero204",
    "name": "Chasseuse de Monstres",
    "game": "dw",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Tank Cuirassé",
    "size": 1
  },
  {
    "id": "sovapixMob000605",
    "slug": "dw-hero205",
    "name": "Berserker (DW)",
    "game": "dw",
    "banner": "heroes",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000606",
    "slug": "dw-udd101",
    "name": "Zombie (DW)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "common",
    "tier": 1,
    "cr": 0.5,
    "role": "Combattant Brutal",
    "size": 1
  },
  {
    "id": "sovapixMob000608",
    "slug": "dw-udd201",
    "name": "Goule",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000609",
    "slug": "dw-udd204",
    "name": "Rejeton Vampire",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Seigneur de Sang",
    "size": 1
  },
  {
    "id": "sovapixMob000610",
    "slug": "dw-udd301",
    "name": "Blême",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Assassin / Ninja",
    "size": 1
  },
  {
    "id": "sovapixMob000611",
    "slug": "dw-udd302",
    "name": "Marionnette Spectrale",
    "game": "dw",
    "banner": "monsters",
    "rarity": "rare",
    "tier": 2,
    "cr": 2,
    "role": "Maître des Ombres",
    "size": 1
  },
  {
    "id": "sovapixMob000612",
    "slug": "dw-udd401",
    "name": "Nosferatu",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Seigneur de Sang",
    "size": 1
  },
  {
    "id": "sovapixMob000613",
    "slug": "dw-udd403",
    "name": "Rôdeuse de la Mort",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000614",
    "slug": "dw-udd503",
    "name": "Liche (DW)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "epic",
    "tier": 3,
    "cr": 5,
    "role": "Nécromancien",
    "size": 1
  },
  {
    "id": "sovapixMob000615",
    "slug": "dw-udd601",
    "name": "Seigneur Vampire",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Seigneur de Sang",
    "size": 2
  },
  {
    "id": "sovapixMob000616",
    "slug": "dw-udd602",
    "name": "Rampant Nocturne",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Nécromancien",
    "size": 2
  },
  {
    "id": "sovapixMob000617",
    "slug": "dw-udd603",
    "name": "Chevalier de la Mort (DW)",
    "game": "dw",
    "banner": "monsters",
    "rarity": "legendary",
    "tier": 4,
    "cr": 9,
    "role": "Nécromancien",
    "size": 2
  }
].map((m) => ({
  ...m,
  uuid: `Compendium.${ACTOR_PACK_ID}.Actor.${m.id}`,
  portrait: `modules/${MODULE_ID}/assets/pixelmancer/${m.slug}.webp`,
  tokenAnim: `modules/${MODULE_ID}/assets/pixelmancer/${m.slug}.webm`,
  skins: PIXEL_SKINS_BY_SLUG[m.slug] || []
}));

export function matchesBanner(unit, bannerKey) {
  if (!bannerKey || bannerKey === "all") return true;
  if (bannerKey === "within") return unit.game === "dw";
  return unit.banner === bannerKey;
}
