/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Listing, Order, Message, UserWallet, UserKYC, UserSecurity } from "./src/types.js";

// Port setup
const PORT = 3000;

// Central in-memory databases (Source of Truth)
let listings: Listing[] = [
  {
    id: "lst-wow-gold",
    gameTitle: "World of Warcraft",
    category: "currency",
    title: "10,000,000 WoW Retail Gold - Fast Delivery",
    description: "Cheap retail gold across all US Realms. Face-to-Face trade or In-game Guild bank deposit. Extremely secure. Sourced from active guild raiders.",
    price: 32.50,
    unit: "per 1M Gold",
    stock: 50, // 50 units (50M gold total)
    server: "Sargeras / All US Realms",
    region: "US",
    sellerName: "DragonGoldUS",
    sellerTier: "diamond",
    created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
  },
  {
    id: "lst-val-reaper",
    gameTitle: "Valorant",
    category: "account",
    title: "Valorant Radiant Account - Reaver & Prime Sets Included",
    description: "WTS Radiant Tier account with major premium cosmetics. Champion 2023 Vandal, Reaver Sheriff, Prime Phantom, Kuronami Dagger. 82 skins total. Original email included (OGE). All credentials fully transferable.",
    price: 480.00,
    stock: 1,
    server: "NA-East",
    region: "NA",
    characterLevel: 184,
    rareItemsCount: 42,
    sellerName: "EsportsMerc",
    sellerTier: "gold",
    created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
  },
  {
    id: "lst-osrs-twisted",
    gameTitle: "RuneScape",
    category: "item",
    title: "Twisted Bow (OSRS) - Super Rare Drop",
    description: "Old School RuneScape Twisted Bow item handoff. Standard delivery in World 302 Grand Exchange. Delivery documented via gameplay recording.",
    price: 1350.00,
    stock: 2,
    server: "Global Multi-world",
    region: "Global",
    sellerName: "GielinorWhale",
    sellerTier: "diamond",
    created_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
  },
  {
    id: "lst-lol-boost",
    gameTitle: "League of Legends",
    category: "boosting",
    title: "Ranked Placement & Division Boosting - Gold to Emerald 1",
    description: "Professional boosting services from native Challenger tier booster. Dynamic duo-queue or solo offline-mode. Calculated price covers target rank speed improvements.",
    price: 15.00,
    unit: "per division",
    stock: 99,
    server: "NA / EUW / EUNE",
    region: "US / Europe",
    startingRank: "Gold IV",
    targetRank: "Emerald I",
    speed: "Express",
    sellerName: "ChallengerBoostCo",
    sellerTier: "silver",
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
  }
];

let orders: Order[] = [
  {
    id: "ord-88392",
    listingId: "lst-val-reaper",
    listingTitle: "Valorant Radiant Account - Reaver & Prime Sets Included",
    category: "account",
    price: 480.00,
    quantity: 1,
    totalPrice: 480.00,
    netPayout: 417.60, // 87% of 480
    platformCommission: 62.40, // 13% of 480
    billingCountry: "United States",
    paymentMethod: "Apple Pay (via Stripe)",
    status: "marked_delivered",
    buyerId: "usr-buyer-alpha",
    buyerName: "CyberSamurai",
    sellerId: "usr-seller-esports",
    sellerName: "EsportsMerc",
    deliveryProofType: "credentials",
    deliveryProofContent: "VA-USER: radiant_warrior_99 / PASS: ReaverVandal2024! - Original Email: r_warrior_99@gmail.com / Gmail Pass: TempPass331$",
    timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
  },
  {
    id: "ord-11294",
    listingId: "lst-wow-gold",
    listingTitle: "10,000,000 WoW Retail Gold - Fast Delivery",
    category: "currency",
    price: 32.50,
    quantity: 5, // 5M Gold
    totalPrice: 162.50,
    netPayout: 141.375, // Rounded standard
    platformCommission: 21.125,
    billingCountry: "Germany",
    paymentMethod: "Visa Premium Ledger",
    status: "disputed",
    buyerId: "usr-buyer-alpha",
    buyerName: "CyberSamurai",
    sellerId: "usr-seller-dragon",
    sellerName: "DragonGoldUS",
    deliveryProofType: "screenshot",
    deliveryProofContent: "[DELIVERY SCREENSHOT LOG] Handed over 5,000,000 Gold directly inside Orgrimmar Valley of Strength on Sargeras US. Character traded name: 'GoldHoarderZ'.",
    timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    disputeNotes: "Buyer claims the gold was never received, but I recorded the handoff. Standard Orgrimmar direct trade. Please check trade log screenshots. Buyer might be trying to scam me.",
    disputeOpenedBy: "seller",
  },
  {
    id: "ord-44291",
    listingId: "lst-osrs-twisted",
    listingTitle: "Twisted Bow (OSRS) - Super Rare Drop",
    category: "item",
    price: 1350.00,
    quantity: 1,
    totalPrice: 1350.00,
    netPayout: 1174.50,
    platformCommission: 175.50,
    billingCountry: "Brazil",
    paymentMethod: "Pix Framework",
    status: "order_confirmed",
    buyerId: "usr-buyer-beta",
    buyerName: "GigaChadGamer",
    sellerId: "usr-seller-whale",
    sellerName: "GielinorWhale",
    deliveryProofType: "code",
    deliveryProofContent: "Trade Hash: 0xa87cd981b276eae7df9cb90ea - World 302. Buyer accepted successfully.",
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 23 * 3600 * 1000).toISOString()
  }
];

let chatMessages: Message[] = [
  {
    id: "msg-1",
    orderId: "ord-88392",
    senderRole: "buyer",
    senderName: "CyberSamurai",
    text: "Hey, are the credentials ready for release?",
    timestamp: new Date(Date.now() - 3.8 * 3600 * 1000).toISOString(),
    isBlocked: false,
  },
  {
    id: "msg-2",
    orderId: "ord-88392",
    senderRole: "seller",
    senderName: "EsportsMerc",
    text: "Yes, I have submitted the account username and transfer password directly inside the secure credentials holding area. Once you log in, change the fallback email, and verify all cosmetic bundles are present, please authorize the release!",
    timestamp: new Date(Date.now() - 3.7 * 3600 * 1000).toISOString(),
    isBlocked: false,
  },
  {
    id: "msg-3",
    orderId: "ord-11294",
    senderRole: "buyer",
    senderName: "CyberSamurai",
    text: "Where is the guild meetup realm? I'm waiting in Valiant Stage.",
    timestamp: new Date(Date.now() - 7.5 * 3600 * 1000).toISOString(),
    isBlocked: false,
  },
  {
    id: "msg-4",
    orderId: "ord-11294",
    senderRole: "seller",
    senderName: "DragonGoldUS",
    text: "Meet me at Orgrimmar Valley of Strength, standard face-to-face guild bank drop immediately.",
    timestamp: new Date(Date.now() - 7.4 * 3600 * 1000).toISOString(),
    isBlocked: false,
  },
  {
    id: "msg-5",
    orderId: "ord-11294",
    senderRole: "buyer",
    senderName: "CyberSamurai",
    text: "Can I just send you my WhatsApp so we can coordinate outside this lagging UI?",
    timestamp: new Date(Date.now() - 7.2 * 3600 * 1000).toISOString(),
    isBlocked: true,
    blockedReason: "Platform policy violation: External handler or direct payment keyword detected [whatsapp]."
  },
  {
    id: "msg-6",
    orderId: "ord-11294",
    senderRole: "seller",
    senderName: "DragonGoldUS",
    text: "Wait, the message was blocked by risk guardrails because you shared contacts. Let's just keep talking inside Eldorado ESCROW room, please.",
    timestamp: new Date(Date.now() - 7.1 * 3600 * 1000).toISOString(),
    isBlocked: false,
  },
  {
    id: "msg-7",
    orderId: "ord-11294",
    senderRole: "buyer",
    senderName: "CyberSamurai",
    text: "Alright fine. But I'm standing right here and nobody traded me. I want a refund.",
    timestamp: new Date(Date.now() - 6.8 * 3600 * 1000).toISOString(),
    isBlocked: false,
  }
];

// Profile states (Buyer & Seller specific configs)
let wallets: Record<string, UserWallet> = {
  "DragonGoldUS": {
    pendingBalance: 162.50, // inside escrow
    availableBalance: 480.00,
    totalWithdrawn: 1250.00,
    payoutAddress: "TY9EAnW5vPh6D4T8YstB4F6gA9pC78rZ12",
    payoutMethod: "usdt_trc20",
    history: [
      { id: "tx-old-1", type: "sale", amount: 350, description: "WoW gold trade #55391 completed", timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() },
      { id: "tx-old-2", type: "withdrawal", amount: 350, description: "Automatic USDT payout triggered", timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() }
    ],
  },
  "EsportsMerc": {
    pendingBalance: 480.00, // active
    availableBalance: 95.00,
    totalWithdrawn: 340.00,
    payoutAddress: "wise-merc-payout@wise.com",
    payoutMethod: "wise",
    history: [
      { id: "tx-old-3", type: "sale", amount: 150, description: "Boosting League Div IV completed", timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString() }
    ],
  },
  "GielinorWhale": {
    pendingBalance: 0,
    availableBalance: 1174.50, // released from OSRS Twisted Bow sale!
    totalWithdrawn: 3800.00,
    payoutAddress: "OSRS-WHALE-TETHER-WALLET-ADDRESS-TRX",
    payoutMethod: "usdt_trc20",
    history: [
      { id: "tx-osrs-sales", type: "sale", amount: 1174.50, description: "Twisted Bow (OSRS) escrow release net balance (gross $1350 - 13% platform fee $175.50)", timestamp: new Date(Date.now() - 23 * 3600 * 1000).toISOString() }
    ],
  },
  "ChallengerBoostCo": {
    pendingBalance: 0,
    availableBalance: 240.00,
    totalWithdrawn: 150.00,
    history: [],
  }
};

let kycStates: Record<string, UserKYC> = {
  "DragonGoldUS": {
    status: "verified",
    documentType: "passport",
    documentNumber: "N44883921",
    submittedAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
    notes: "Tier-2 Seller Verified Status Activated"
  },
  "EsportsMerc": {
    status: "pending",
    documentType: "national_id",
    documentNumber: "662849102",
    submittedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
  },
  "GielinorWhale": {
    status: "verified",
    documentType: "national_id",
    documentNumber: "ID8927490",
    submittedAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
  },
  "ChallengerBoostCo": {
    status: "unverified"
  }
};

let userSecurities: Record<string, UserSecurity> = {
  "DragonGoldUS": { twoFAEnabled: true, backupCodes: ["992831", "220931", "554182"] },
  "EsportsMerc": { twoFAEnabled: false, backupCodes: [] },
  "GielinorWhale": { twoFAEnabled: true, backupCodes: ["112233", "445566"] },
  "ChallengerBoostCo": { twoFAEnabled: false, backupCodes: [] }
};

// Auto content moderator function (Guardrail Regex checking)
function analyzeRisk(text: string): { isBlocked: boolean; reason?: string } {
  const lowercase = text.toLowerCase();
  
  // 1. Email check
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  if (emailRegex.test(lowercase)) {
    return { 
      isBlocked: true, 
      reason: "Security Guardrail: Email exchange detected. Off-platform contacts are blocked to prevent invoice scam and wire fraud." 
    };
  }

  // 2. Direct external payment portals or external message systems
  const contactKeywords = [
    "whatsapp", "wa.me", "telegram", "@tele", "discord", "snapchat", "snap:", "discord:",
    "paypal", "payme", "payoneer", "skrill", "cashapp", "cash-app", "venmo", "zelle", 
    "cryptocurrency address", "send directly to wallet", "external contract", "wechat", "alipay"
  ];
  for (const keyword of contactKeywords) {
    if (lowercase.includes(keyword)) {
      return { 
        isBlocked: true, 
        reason: `Risk Violation: Phrase containing "${keyword}" blocklisted. All communication and payment processing must be maintained inside Eldorado's core escrow structure.` 
      };
    }
  }

  // 3. Strict Phone Number detection (checking for sequences of 8-15 digits while ignoring gaming stat levels like 'level 80' or prices '$150' or WoW unit amounts)
  const phoneSearch = text.replace(/[\s\-\(\)\+]/g, "");
  const hasSequentialDigits = /\d{8,15}/.test(phoneSearch);
  if (hasSequentialDigits) {
    // Avoid blocking standard game pricing tags or items counts (e.g. 10000000 gold) by ensuring it is not matched alone
    const keywordsOfLeeway = ["gold", "gems", "usd", "usdt", "btc", "items", "bow", "bows", "lvl", "level", "leveling"];
    const matchesLeeway = keywordsOfLeeway.some(word => lowercase.includes(word));
    if (!matchesLeeway) {
      return {
        isBlocked: true,
        reason: "Security Alert: Possible telephone number or external numeric identifier sharing detected."
      };
    }
  }

  return { isBlocked: false };
}

// REST server initialization
async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. REST routes (API Endpoints)
  
  // Get full backend snapshot
  app.get("/api/state", (req, res) => {
    // Return all data states
    res.json({
      listings,
      orders,
      chatMessages,
      wallets,
      kycStates,
      userSecurities
    });
  });

  // Reset database state (useful for user sandbox resets)
  app.post("/api/reset", (req, res) => {
    // Re-initialize default states
    listings = [
      {
        id: "lst-wow-gold",
        gameTitle: "World of Warcraft",
        category: "currency",
        title: "10,000,000 WoW Retail Gold - Fast Delivery",
        description: "Cheap retail gold across all US Realms. Face-to-Face trade or In-game Guild bank deposit. Extremely secure. Sourced from active guild raiders.",
        price: 32.50,
        unit: "per 1M Gold",
        stock: 50,
        server: "Sargeras / All US Realms",
        region: "US",
        sellerName: "DragonGoldUS",
        sellerTier: "diamond",
        created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
      },
      {
        id: "lst-val-reaper",
        gameTitle: "Valorant",
        category: "account",
        title: "Valorant Radiant Account - Reaver & Prime Sets Included",
        description: "WTS Radiant Tier account with major premium cosmetics. Champion 2023 Vandal, Reaver Sheriff, Prime Phantom, Kuronami Dagger. 82 skins total. Original email included (OGE). All credentials fully transferable.",
        price: 480.00,
        stock: 1,
        server: "NA-East",
        region: "NA",
        characterLevel: 184,
        rareItemsCount: 42,
        sellerName: "EsportsMerc",
        sellerTier: "gold",
        created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      },
      {
        id: "lst-osrs-twisted",
        gameTitle: "RuneScape",
        category: "item",
        title: "Twisted Bow (OSRS) - Super Rare Drop",
        description: "Old School RuneScape Twisted Bow item handoff. Standard delivery in World 302 Grand Exchange. Delivery documented via gameplay recording.",
        price: 1350.00,
        stock: 2,
        server: "Global Multi-world",
        region: "Global",
        sellerName: "GielinorWhale",
        sellerTier: "diamond",
        created_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      },
      {
        id: "lst-lol-boost",
        gameTitle: "League of Legends",
        category: "boosting",
        title: "Ranked Placement & Division Boosting - Gold to Emerald 1",
        description: "Professional boosting services from native Challenger tier booster. Dynamic duo-queue or solo offline-mode. Calculated price covers target rank speed improvements.",
        price: 15.00,
        unit: "per division",
        stock: 99,
        server: "NA / EUW / EUNE",
        region: "US / Europe",
        startingRank: "Gold IV",
        targetRank: "Emerald I",
        speed: "Express",
        sellerName: "ChallengerBoostCo",
        sellerTier: "silver",
        created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      }
    ];

    orders = [
      {
        id: "ord-88392",
        listingId: "lst-val-reaper",
        listingTitle: "Valorant Radiant Account - Reaver & Prime Sets Included",
        category: "account",
        price: 480.00,
        quantity: 1,
        totalPrice: 480.00,
        netPayout: 417.60,
        platformCommission: 62.40,
        billingCountry: "United States",
        paymentMethod: "Apple Pay (via Stripe)",
        status: "marked_delivered",
        buyerId: "usr-buyer-alpha",
        buyerName: "CyberSamurai",
        sellerId: "usr-seller-esports",
        sellerName: "EsportsMerc",
        deliveryProofType: "credentials",
        deliveryProofContent: "VA-USER: radiant_warrior_99 / PASS: ReaverVandal2024! - Original Email: r_warrior_99@gmail.com / Gmail Pass: TempPass331$",
        timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      },
      {
        id: "ord-11294",
        listingId: "lst-wow-gold",
        listingTitle: "10,000,000 WoW Retail Gold - Fast Delivery",
        category: "currency",
        price: 32.50,
        quantity: 5,
        totalPrice: 162.50,
        netPayout: 141.375,
        platformCommission: 21.125,
        billingCountry: "Germany",
        paymentMethod: "Visa Premium Ledger",
        status: "disputed",
        buyerId: "usr-buyer-alpha",
        buyerName: "CyberSamurai",
        sellerId: "usr-seller-dragon",
        sellerName: "DragonGoldUS",
        deliveryProofType: "screenshot",
        deliveryProofContent: "[DELIVERY SCREENSHOT LOG] Handed over 5,000,000 Gold directly inside Orgrimmar Valley of Strength on Sargeras US. Character traded name: 'GoldHoarderZ'.",
        timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
        disputeNotes: "Buyer claims the gold was never received, but I recorded the handoff. Standard Orgrimmar direct trade. Please check trade log screenshots. Buyer might be trying to scam me.",
        disputeOpenedBy: "seller",
      },
      {
        id: "ord-44291",
        listingId: "lst-osrs-twisted",
        listingTitle: "Twisted Bow (OSRS) - Super Rare Drop",
        category: "item",
        price: 1350.00,
        quantity: 1,
        totalPrice: 1350.00,
        netPayout: 1174.50,
        platformCommission: 175.50,
        billingCountry: "Brazil",
        paymentMethod: "Pix Framework",
        status: "order_confirmed",
        buyerId: "usr-buyer-beta",
        buyerName: "GigaChadGamer",
        sellerId: "usr-seller-whale",
        sellerName: "GielinorWhale",
        deliveryProofType: "code",
        deliveryProofContent: "Trade Hash: 0xa87cd981b276eae7df9cb90ea - world 302. Buyer accepted successfully.",
        timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        resolvedAt: new Date(Date.now() - 23 * 3600 * 1000).toISOString()
      }
    ];

    chatMessages = [
      {
        id: "msg-1",
        orderId: "ord-88392",
        senderRole: "buyer",
        senderName: "CyberSamurai",
        text: "Hey, are the credentials ready for release?",
        timestamp: new Date(Date.now() - 3.8 * 3600 * 1000).toISOString(),
        isBlocked: false,
      },
      {
        id: "msg-2",
        orderId: "ord-88392",
        senderRole: "seller",
        senderName: "EsportsMerc",
        text: "Yes, I have submitted the account username and transfer password directly inside the secure credentials holding area. Once you log in, change the fallback email, and verify all cosmetic bundles are present, please authorize the release!",
        timestamp: new Date(Date.now() - 3.7 * 3600 * 1000).toISOString(),
        isBlocked: false,
      },
      {
        id: "msg-3",
        orderId: "ord-11294",
        senderRole: "buyer",
        senderName: "CyberSamurai",
        text: "Where is the guild meetup realm? I'm waiting in Valiant Stage.",
        timestamp: new Date(Date.now() - 7.5 * 3600 * 1000).toISOString(),
        isBlocked: false,
      },
      {
        id: "msg-4",
        orderId: "ord-11294",
        senderRole: "seller",
        senderName: "DragonGoldUS",
        text: "Meet me at Orgrimmar Valley of Strength, standard face-to-face guild bank drop immediately.",
        timestamp: new Date(Date.now() - 7.4 * 3600 * 1000).toISOString(),
        isBlocked: false,
      },
      {
        id: "msg-5",
        orderId: "ord-11294",
        senderRole: "buyer",
        senderName: "CyberSamurai",
        text: "Can I just send you my WhatsApp so we can coordinate outside this lagging UI?",
        timestamp: new Date(Date.now() - 7.2 * 3600 * 1000).toISOString(),
        isBlocked: true,
        blockedReason: "Platform policy violation: External handler or direct payment keyword detected [whatsapp]."
      },
      {
        id: "msg-6",
        orderId: "ord-11294",
        senderRole: "seller",
        senderName: "DragonGoldUS",
        text: "Wait, the message was blocked by risk guardrails because you shared contacts. Let's just keep talking inside Eldorado ESCROW room, please.",
        timestamp: new Date(Date.now() - 7.1 * 3600 * 1000).toISOString(),
        isBlocked: false,
      },
      {
        id: "msg-7",
        orderId: "ord-11294",
        senderRole: "buyer",
        senderName: "CyberSamurai",
        text: "Alright fine. But I'm standing right here and nobody traded me. I want a refund.",
        timestamp: new Date(Date.now() - 6.8 * 3600 * 1000).toISOString(),
        isBlocked: false,
      }
    ];

    wallets = {
      "DragonGoldUS": {
        pendingBalance: 162.50,
        availableBalance: 480.00,
        totalWithdrawn: 1250.00,
        payoutAddress: "TY9EAnW5vPh6D4T8YstB4F6gA9pC78rZ12",
        payoutMethod: "usdt_trc20",
        history: [
          { id: "tx-old-1", type: "sale", amount: 350, description: "WoW gold trade #55391 completed", timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() },
          { id: "tx-old-2", type: "withdrawal", amount: 350, description: "Automatic USDT payout triggered", timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() }
        ],
      },
      "EsportsMerc": {
        pendingBalance: 480.00,
        availableBalance: 95.00,
        totalWithdrawn: 340.00,
        payoutAddress: "wise-merc-payout@wise.com",
        payoutMethod: "wise",
        history: [
          { id: "tx-old-3", type: "sale", amount: 150, description: "Boosting League Div IV completed", timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString() }
        ],
      },
      "GielinorWhale": {
        pendingBalance: 0,
        availableBalance: 1174.50,
        totalWithdrawn: 3800.00,
        payoutAddress: "OSRS-WHALE-TETHER-WALLET-ADDRESS-TRX",
        payoutMethod: "usdt_trc20",
        history: [
          { id: "tx-osrs-sales", type: "sale", amount: 1174.50, description: "Twisted Bow (OSRS) escrow release net balance (gross $1350 - 13% platform fee $175.50)", timestamp: new Date(Date.now() - 23 * 3600 * 1000).toISOString() }
        ],
      },
      "ChallengerBoostCo": {
        pendingBalance: 0,
        availableBalance: 240.00,
        totalWithdrawn: 150.00,
        history: [],
      }
    };

    kycStates = {
      "DragonGoldUS": {
        status: "verified",
        documentType: "passport",
        documentNumber: "N44883921",
        submittedAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
        notes: "Tier-2 Seller Verified Status Activated"
      },
      "EsportsMerc": {
        status: "pending",
        documentType: "national_id",
        documentNumber: "662849102",
        submittedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
      },
      "GielinorWhale": {
        status: "verified",
        documentType: "national_id",
        documentNumber: "ID8927490",
        submittedAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
      },
      "ChallengerBoostCo": {
        status: "unverified"
      }
    };

    userSecurities = {
      "DragonGoldUS": { twoFAEnabled: true, backupCodes: ["992831", "220931", "554182"] },
      "EsportsMerc": { twoFAEnabled: false, backupCodes: [] },
      "GielinorWhale": { twoFAEnabled: true, backupCodes: ["112233", "445566"] },
      "ChallengerBoostCo": { twoFAEnabled: false, backupCodes: [] }
    };

    res.json({ success: true, message: "Database reloaded with starting benchmark state" });
  });

  // Create products/gaming listings
  app.post("/api/listings", (req, res) => {
    const { 
      gameTitle, category, title, description, price, unit, stock, 
      server, region, characterLevel, rareItemsCount, startingRank, targetRank, speed,
      sellerName 
    } = req.body;

    if (!gameTitle || !category || !title || !price || isNaN(price)) {
      return res.status(400).json({ error: "Missing mandatory fields (gameTitle, category, title, price)" });
    }

    const tier = kycStates[sellerName]?.status === "verified" ? "diamond" : "unverified";

    const newListing: Listing = {
      id: `lst-${Math.random().toString(36).substring(2, 9)}`,
      gameTitle,
      category,
      title,
      description: description || "No detailed description supplied.",
      price: Number(price),
      unit: unit || undefined,
      stock: Number(stock) || 1,
      server: server || undefined,
      region: region || undefined,
      characterLevel: characterLevel ? Number(characterLevel) : undefined,
      rareItemsCount: rareItemsCount ? Number(rareItemsCount) : undefined,
      startingRank: startingRank || undefined,
      targetRank: targetRank || undefined,
      speed: speed || undefined,
      sellerName,
      sellerTier: tier === "diamond" ? "diamond" : "silver",
      created_at: new Date().toISOString()
    };

    listings.unshift(newListing);
    res.json({ listing: newListing, sellerReceive: Number((price * 0.87).toFixed(4)) });
  });

  // KYC Management
  app.post("/api/kyc", (req, res) => {
    const { sellerName, documentType, documentNumber } = req.body;
    if (!sellerName || !documentType || !documentNumber) {
      return res.status(400).json({ error: "Missing required KYC credentials details" });
    }

    kycStates[sellerName] = {
      status: "pending",
      documentType,
      documentNumber,
      submittedAt: new Date().toISOString()
    };

    res.json({ success: true, kyc: kycStates[sellerName] });
  });

  // Admin approves KYC
  app.post("/api/kyc/verify", (req, res) => {
    const { sellerName, action, notes } = req.body; // action: 'approve' | 'reject'
    if (!sellerName || !action) {
      return res.status(400).json({ error: "Missing sellerName or decision action" });
    }

    if (action === "approve") {
      kycStates[sellerName] = {
        ...kycStates[sellerName],
        status: "verified",
        notes: notes || "Approved by Administrator compliance engine."
      };
      // Upgrade active wallet or listing seller tiers
      listings.forEach(lst => {
        if (lst.sellerName === sellerName) {
          lst.sellerTier = "diamond";
        }
      });
    } else {
      kycStates[sellerName] = {
        ...kycStates[sellerName],
        status: "rejected",
        notes: notes || "Rejected due to low-resolution or mismatched information."
      };
    }

    res.json({ success: true, kyc: kycStates[sellerName] });
  });

  // Outbound 2FA Toggle Config
  app.post("/api/2fa", (req, res) => {
    const { sellerName, enable } = req.body;
    if (!sellerName) {
      return res.status(400).json({ error: "Missing entity sellerName" });
    }

    if (enable) {
      userSecurities[sellerName] = {
        twoFAEnabled: true,
        twoFASecret: `JBSWY3DPEHPK3PXP-${sellerName.toUpperCase()}`,
        backupCodes: Array.from({ length: 4 }, () => Math.floor(100000 + Math.random() * 900000).toString())
      };
    } else {
      userSecurities[sellerName] = {
        twoFAEnabled: false,
        backupCodes: []
      };
    }

    res.json({ success: true, security: userSecurities[sellerName] });
  });

  // Checkout initiating Escrow orders (simulating georouting and multi-currency billing formats)
  app.post("/api/checkout", (req, res) => {
    const { listingId, quantity, ipCountry, paymentMethod, buyerName } = req.body;
    const targetListing = listings.find(l => l.id === listingId);

    if (!targetListing) {
      return res.status(404).json({ error: "Listing catalog record not found" });
    }

    if (targetListing.stock < quantity) {
      return res.status(400).json({ error: "Insufficient stock items available" });
    }

    // Deduct stock limit
    targetListing.stock -= quantity;

    const totalPrice = Number((targetListing.price * quantity).toFixed(4));
    const platformCommission = Number((totalPrice * 0.13).toFixed(4));
    const netPayout = Number((totalPrice - platformCommission).toFixed(4));

    const newOrder: Order = {
      id: `ord-${Math.floor(10000 + Math.random() * 90000)}`,
      listingId: targetListing.id,
      listingTitle: targetListing.title,
      category: targetListing.category,
      price: targetListing.price,
      quantity,
      totalPrice,
      platformCommission,
      netPayout,
      billingCountry: ipCountry || "United States",
      paymentMethod: paymentMethod || "Visa (Stripe Direct)",
      status: "escrow_locked",
      buyerId: "usr-buyer-alpha",
      buyerName: buyerName || "CyberSamurai",
      sellerId: targetListing.sellerName, // matching key name
      sellerName: targetListing.sellerName,
      timestamp: new Date().toISOString()
    };

    orders.unshift(newOrder);

    // Initialize/modify wallet state elements
    if (!wallets[targetListing.sellerName]) {
      wallets[targetListing.sellerName] = { pendingBalance: 0, availableBalance: 0, totalWithdrawn: 0, history: [] };
    }
    
    wallets[targetListing.sellerName].pendingBalance = Number((wallets[targetListing.sellerName].pendingBalance + netPayout).toFixed(4));
    wallets[targetListing.sellerName].history.unshift({
      id: `tx-${Math.random().toString(36).substring(2, 7)}`,
      type: "escrow_hold",
      amount: netPayout,
      description: `Escrow Hold activated for order #${newOrder.id}`,
      timestamp: new Date().toISOString()
    });

    // Create a greeting message inside the chat channel
    chatMessages.push({
      id: `msg-sys-${Math.random().toString(36).substring(2, 7)}`,
      orderId: newOrder.id,
      senderRole: "admin",
      senderName: "SYSTEM-ESCROW",
      text: `Order initiated successfully! Capital of $${totalPrice.toFixed(2)} has been safely locked in the platform central escrow holding wallet. Seller ${targetListing.sellerName} is instructed to deliver the asset, then click "Mark as Delivered". Keep all communication inside this chat. Direct payments outside are blocklisted.`,
      timestamp: new Date().toISOString(),
      isBlocked: false
    });

    res.json({ order: newOrder });
  });

  // Seller provisioning assets/marking delivered
  app.post("/api/orders/deliver", (req, res) => {
    const { orderId, proofType, proofContent } = req.body;
    const ord = orders.find(o => o.id === orderId);

    if (!ord) {
      return res.status(404).json({ error: "Order tracker index not found" });
    }

    if (!proofContent || proofContent.trim().length === 0) {
      return res.status(400).json({ error: "Seller must provide detailed handoff credentials or delivery/screenshot logs as proof." });
    }

    ord.status = "marked_delivered";
    ord.deliveryProofType = proofType || "credentials";
    ord.deliveryProofContent = proofContent;

    chatMessages.push({
      id: `msg-${Math.random().toString(36).substring(2, 7)}`,
      orderId: ord.id,
      senderRole: "seller",
      senderName: ord.sellerName,
      text: `[SYSTEM LOG - DELIVERY COMPLETED] I have marked this order as fully delivered. Delivery confirmation proof detail is cached securely in the Escrow vault for auditing.`,
      timestamp: new Date().toISOString(),
      isBlocked: false
    });

    res.json({ order: ord });
  });

  // Buyer confirms order, releasing balance from Escrow to Seller available balance
  app.post("/api/orders/confirm", (req, res) => {
    const { orderId } = req.body;
    const ord = orders.find(o => o.id === orderId);

    if (!ord) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (ord.status === "order_confirmed") {
      return res.status(400).json({ error: "Order has already been confirmed and processed" });
    }

    const netPayout = ord.netPayout;

    // Transition state
    ord.status = "order_confirmed";
    ord.resolvedAt = new Date().toISOString();

    // Release from Pending to Settle Available balance
    if (wallets[ord.sellerName]) {
      const sellerWallet = wallets[ord.sellerName];
      sellerWallet.pendingBalance = Number((Math.max(0, sellerWallet.pendingBalance - netPayout)).toFixed(4));
      sellerWallet.availableBalance = Number((sellerWallet.availableBalance + netPayout).toFixed(4));
      sellerWallet.history.unshift({
        id: `tx-${Math.random().toString(36).substring(2, 7)}`,
        type: "sale",
        amount: netPayout,
        description: `Escrow Confirmed order #${ord.id}. Net balance deposited.`,
        timestamp: new Date().toISOString()
      });
    }

    chatMessages.push({
      id: `msg-${Math.random().toString(36).substring(2, 7)}`,
      orderId: ord.id,
      senderRole: "buyer",
      senderName: ord.buyerName,
      text: `[SYSTEM LOG] Buyer has confirmed receipt. Escrow release executed successfully. Platform fee 13% ($${ord.platformCommission.toFixed(2)}) routed to platform revenue wallet. Seller Net available balance updated.`,
      timestamp: new Date().toISOString(),
      isBlocked: false
    });

    res.json({ order: ord });
  });

  // Dispute trigger (Freezes payout release)
  app.post("/api/orders/dispute", (req, res) => {
    const { orderId, disputeNotes, disputeOpenedBy } = req.body;
    const ord = orders.find(o => o.id === orderId);

    if (!ord) {
      return res.status(404).json({ error: "Order directory trace failed" });
    }

    ord.status = "disputed";
    ord.disputeNotes = disputeNotes || "Discrepancy reported on delivered items.";
    ord.disputeOpenedBy = disputeOpenedBy || "buyer";

    chatMessages.push({
      id: `msg-${Math.random().toString(36).substring(2, 7)}`,
      orderId: ord.id,
      senderRole: disputeOpenedBy === "seller" ? "seller" : "buyer",
      senderName: disputeOpenedBy === "seller" ? ord.sellerName : ord.buyerName,
      text: `⚠️ [DISPUTE ENGAGED] Dispute flagged and filed with Platform Management. Core Escrow funds are frozen completely. master arbitrator review initiated.`,
      timestamp: new Date().toISOString(),
      isBlocked: false
    });

    res.json({ order: ord });
  });

  // Admin Adjudicates dispute
  app.post("/api/orders/adjudicate", (req, res) => {
    const { orderId, decision, adminNotes } = req.body; // decision: 'refund_buyer' | 'release_seller'
    const ord = orders.find(o => o.id === orderId);

    if (!ord) {
      return res.status(404).json({ error: "Order details not found" });
    }

    if (ord.status !== "disputed") {
      return res.status(400).json({ error: "Order is not currently marked under active dispute" });
    }

    const netPayout = ord.netPayout;

    if (decision === "release_seller") {
      ord.status = "order_confirmed";
      ord.adminDecision = "release_seller";
      ord.adminNotes = adminNotes || "Admin mediated: proof of handoff is adequate.";
      ord.resolvedAt = new Date().toISOString();

      // Release money to seller
      if (wallets[ord.sellerName]) {
        const sellerWallet = wallets[ord.sellerName];
        sellerWallet.pendingBalance = Number((Math.max(0, sellerWallet.pendingBalance - netPayout)).toFixed(4));
        sellerWallet.availableBalance = Number((sellerWallet.availableBalance + netPayout).toFixed(4));
        sellerWallet.history.unshift({
          id: `tx-${Math.random().toString(36).substring(2, 7)}`,
          type: "sale",
          amount: netPayout,
          description: `Dispute adjudicate RELEASE: admin released net balance for order #${ord.id}`,
          timestamp: new Date().toISOString()
        });
      }
    } else {
      // Refund buyer (cancel payout net, deduct seller pending)
      ord.status = "order_confirmed"; // Resolve transaction
      ord.adminDecision = "refund_buyer";
      ord.adminNotes = adminNotes || "Admin mediated: evidence of transfer missing or credential recovery detected.";
      ord.resolvedAt = new Date().toISOString();

      // Deduct from seller pending
      if (wallets[ord.sellerName]) {
        const sellerWallet = wallets[ord.sellerName];
        sellerWallet.pendingBalance = Number((Math.max(0, sellerWallet.pendingBalance - netPayout)).toFixed(4));
        sellerWallet.history.unshift({
          id: `tx-${Math.random().toString(36).substring(2, 7)}`,
          type: "refund",
          amount: -netPayout,
          description: `Dispute adjudicate REFUND: Admin reversed escrow funds for order #${ord.id} back to buyer`,
          timestamp: new Date().toISOString()
        });
      }
    }

    chatMessages.push({
      id: `msg-${Math.random().toString(36).substring(2, 7)}`,
      orderId: ord.id,
      senderRole: "admin",
      senderName: "MASTER-JUDGE",
      text: `⚖️ [ARBITRATION SETTLED] Platform Administrator has finalized this dispute. Verdict: ${decision === "release_seller" ? "RELEASE ESCROW TO SELLER" : "REFUND TRANSACTION FUNDS TO BUYER"}. Administrative documentation: "${adminNotes}"`,
      timestamp: new Date().toISOString(),
      isBlocked: false
    });

    res.json({ order: ord });
  });

  // Outbound withdrawal processing engine (USDT / Wise bank / Payoneer)
  app.post("/api/wallets/withdraw", (req, res) => {
    const { sellerName, amount, payoutMethod, payoutAddress, pin2FA } = req.body;
    
    const wallet = wallets[sellerName];
    if (!wallet) {
      return res.status(404).json({ error: "Seller financial records not found" });
    }

    const reqAmt = Number(amount);
    if (isNaN(reqAmt) || reqAmt <= 0) {
      return res.status(400).json({ error: "Invalid withdrawal value" });
    }

    if (wallet.availableBalance < reqAmt) {
      return res.status(400).json({ error: "Insufficient available settlement balance" });
    }

    // 2FA compulsion check for withdrawals
    const security = userSecurities[sellerName];
    if (security?.twoFAEnabled) {
      if (!pin2FA || pin2FA.trim().length === 0) {
        return res.status(403).json({ error: "Compulsory Verification Required: 2FA One-Time Token must be supplied for outbound fund liquidations" });
      }
    }

    // Process Ledger
    wallet.availableBalance = Number((wallet.availableBalance - reqAmt).toFixed(4));
    wallet.totalWithdrawn = Number((wallet.totalWithdrawn + reqAmt).toFixed(4));
    wallet.payoutMethod = payoutMethod;
    wallet.payoutAddress = payoutAddress;
    
    wallet.history.unshift({
      id: `tx-wd-${Math.random().toString(36).substring(2, 7)}`,
      type: "withdrawal",
      amount: reqAmt,
      description: `Outbound distribution processed to ${payoutMethod}: (${payoutAddress})`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, wallet });
  });

  // Filtered messaging send route
  app.post("/api/chat/send", (req, res) => {
    const { orderId, senderRole, senderName, text } = req.body;

    if (!orderId || !senderRole || !text) {
      return res.status(400).json({ error: "Incomplete chat message metadata" });
    }

    const judgment = analyzeRisk(text);

    const newMessage: Message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      orderId,
      senderRole,
      senderName: senderName || (senderRole === "admin" ? "Eldorado Admin" : senderRole.toUpperCase()),
      text,
      timestamp: new Date().toISOString(),
      isBlocked: judgment.isBlocked,
      blockedReason: judgment.reason
    };

    chatMessages.push(newMessage);
    res.json({ message: newMessage });
  });


  // 2. Integration of Vite Frontend bundle in DEV + PROD modes
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Eldorado-G2G backend engine active on port ${PORT}`);
  });
}

startServer();
