/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'buyer' | 'seller' | 'admin';

export type GameCategory = 'currency' | 'account' | 'item' | 'boosting';

export interface Listing {
  id: string;
  gameTitle: string;
  category: GameCategory;
  title: string;
  description: string;
  price: number;
  unit?: string; // for currency, e.g. "per 1M Gold"
  stock: number;
  server?: string;
  region?: string;
  characterLevel?: number;
  rareItemsCount?: number;
  startingRank?: string;
  targetRank?: string;
  speed?: 'Standard' | 'Express' | 'Super Express';
  sellerName: string;
  sellerTier: 'unverified' | 'silver' | 'gold' | 'diamond';
  created_at: string;
}

export interface Order {
  id: string;
  listingId: string;
  listingTitle: string;
  category: GameCategory;
  price: number;
  quantity: number;
  totalPrice: number;
  netPayout: number;
  platformCommission: number;
  billingCountry: string;
  paymentMethod: string;
  status: 'escrow_locked' | 'marked_delivered' | 'order_confirmed' | 'disputed';
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  deliveryProofType?: 'credentials' | 'screenshot' | 'code';
  deliveryProofContent?: string;
  timestamp: string;
  disputeNotes?: string;
  disputeOpenedBy?: 'buyer' | 'seller';
  adminDecision?: 'refund_buyer' | 'release_seller';
  adminNotes?: string;
  resolvedAt?: string;
}

export interface Message {
  id: string;
  orderId: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  timestamp: string;
  isBlocked: boolean;
  blockedReason?: string;
}

export interface UserWallet {
  pendingBalance: number;
  availableBalance: number;
  totalWithdrawn: number;
  payoutAddress?: string;
  payoutMethod?: 'usdt_trc20' | 'wise' | 'payoneer';
  history: Array<{
    id: string;
    type: 'sale' | 'withdrawal' | 'refund' | 'escrow_hold';
    amount: number;
    description: string;
    timestamp: string;
  }>;
}

export interface UserKYC {
  status: 'unverified' | 'pending' | 'verified' | 'rejected';
  documentType?: 'national_id' | 'passport' | 'proof_of_address';
  documentNumber?: string;
  submittedAt?: string;
  notes?: string;
}

export interface UserSecurity {
  twoFAEnabled: boolean;
  twoFASecret?: string;
  backupCodes: string[];
}
