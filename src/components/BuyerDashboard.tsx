/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Listing, Order, Message } from '../types.js';
import { 
  Search, ShieldAlert, CheckCircle, CreditCard, ShoppingBag, 
  Send, AlertTriangle, MessageSquare, Info, ShieldCheck, HelpCircle, FileText, ArrowRight, Globe
} from 'lucide-react';

interface BuyerDashboardProps {
  listings: Listing[];
  orders: Order[];
  chatMessages: Message[];
  selectedCountry: string;
  onInitiateCheckout: (listingId: string, quantity: number, paymentMethod: string) => void;
  onConfirmOrder: (orderId: string) => void;
  onOpenDispute: (orderId: string, disputeNotes: string) => void;
  onSendMessage: (orderId: string, text: string) => void;
}

export const BuyerDashboard: React.FC<BuyerDashboardProps> = ({
  listings,
  orders,
  chatMessages,
  selectedCountry,
  onInitiateCheckout,
  onConfirmOrder,
  onOpenDispute,
  onSendMessage,
}) => {
  // Query Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGame, setSelectedGame] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<string>('');

  // Active Checkout Modal State
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');

  // Chat Order Resolution State
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [messageInput, setMessageInput] = useState('');
  const [disputeNotesInput, setDisputeNotesInput] = useState('');
  const [isFilingDispute, setIsFilingDispute] = useState(false);

  // Filter Categories
  const games = ['All', 'World of Warcraft', 'Valorant', 'RuneScape', 'League of Legends'];
  const categories = [
    { code: 'All', label: 'All Verticals' },
    { code: 'currency', label: 'Virtual Currency' },
    { code: 'account', label: 'Gaming Accounts' },
    { code: 'item', label: 'Rare Items' },
    { code: 'boosting', label: 'Boosting & Coaching' },
  ];

  // Apply listing filters
  const filteredListings = listings.filter((l) => {
    const matchesSearch = l.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGame = selectedGame === 'All' || l.gameTitle === selectedGame;
    const matchesCategory = selectedCategory === 'All' || l.category === selectedCategory;
    const matchesPrice = !maxPrice || l.price <= parseFloat(maxPrice);
    return matchesSearch && matchesGame && matchesCategory && matchesPrice;
  });

  const getPaymentGateways = () => {
    switch (selectedCountry) {
      case 'US':
        return [
          { key: 'Stripe Direct (Universal Card)', type: 'Stripe API', label: 'Stripe Aggregation (Visa, Mastercard, Amex)', desc: 'North America default credit/debit router.', badge: 'Recommended' },
          { key: 'Apple Pay / Google Pay', type: 'Stripe Integrator', label: 'Apple Pay / Google Pay Standard Web Token', desc: 'Secure biometric layout confirmation.', badge: 'Instant' },
          { key: 'PayPal Legacy Portal', type: 'PayPal API', label: 'PayPal Payment Checkout', desc: 'Subject to alternate dispute chargeback regulations.', badge: 'Alternative' }
        ];
      case 'DE':
        return [
          { key: 'Stripe Direct (Universal Card)', type: 'Stripe API', label: 'Stripe Aggregation (Visa, Mastercard, Maestro)', desc: 'Priority Western European settlement.', badge: 'Recommended' },
          { key: 'Stripe Direct SEPA Bank Wire', type: 'Stripe API', label: 'SEPA Direct Debit Instant Gateway', desc: 'Transfer ledger using standard Euro banking IBAN router.', badge: 'No Card Needed' },
          { key: 'PayPal Legacy Portal', type: 'PayPal API', label: 'PayPal Standard Checkout', desc: 'Default Western fallback system.', badge: 'Alternative' }
        ];
      case 'BR':
        return [
          { key: 'Pix Direct Framework', type: 'Pix API Router', label: 'Pix Instant QR Generation', desc: 'Hyper-localized Brazilian central bank settlement. Zero chargebacks.', badge: 'LatAm Priority' },
          { key: 'Mercado Pago Direct Wallet', type: 'Mercado Pago API', label: 'Mercado Pago Digital Balance', desc: 'Seamless alternative payment option.', badge: 'Popular' },
          { key: 'Stripe Cards', type: 'Stripe Global', label: 'Visa, Elo & Hipercard routing', desc: 'Allows global credit option with conversion penalties.', badge: 'Alternative' }
        ];
      case 'KE':
        return [
          { key: 'Flutterwave Mobile Money', type: 'Flutterwave API', label: 'Mobile Money Gateway (M-Pesa, Airtel Pay)', desc: 'Instant regional ledger settlement for sub-Saharan telecom lines.', badge: 'Africa Priority' },
          { key: 'Paystack Card Ledger', type: 'Paystack API', label: 'Paystack Interswitch checkout', desc: 'Clean local debit routing panels.', badge: 'Localized' },
          { key: 'NOWPayments USDT TRC20', type: 'USDT Crypto Engine', label: 'Crypto Network: Tether USDT / Bitcoin', desc: 'Borderless fast liquidation option bypassing local bank cards.', badge: 'Zero Chargeback' }
        ];
      case 'VE':
      default:
        return [
          { key: 'NOWPayments USDT TRC20', type: 'USDT Crypto Engine', label: 'Tether TRC-20 Fast Network (NOWPayments)', desc: 'Highly recommended for regions with severe currency devaluations & strict banking sanctions. Zero chargeback risk.', badge: 'Priority Option' },
          { key: 'Coinbase Commerce USDT ERC20', type: 'USDT Crypto Engine', label: 'ERC-20 Secure Coinbase Gateway (BTC/LTC)', desc: 'Accept secure crypto liquidity tokens.', badge: 'Non-Custodial' },
          { key: 'Stripe Direct (Universal Card)', type: 'Stripe Global', label: 'Stripe International Gateway (USD)', desc: 'Cards allowed under high-risk verification profiles.', badge: 'Strict Verification Required' }
        ];
    }
  };

  const currentGateways = getPaymentGateways();

  const handleOpenCheckout = (listing: Listing) => {
    setActiveListing(listing);
    setQuantity(1);
    setSelectedPaymentMethod(getPaymentGateways()[0].key);
  };

  const handleCompletePay = () => {
    if (activeListing) {
      onInitiateCheckout(activeListing.id, quantity, selectedPaymentMethod);
      setActiveListing(null);
    }
  };

  const orderForChat = orders.find(o => o.id === selectedOrderId);
  const activeChatMessages = chatMessages.filter(m => m.orderId === selectedOrderId);

  return (
    <div className="space-y-6">
      
      {/* 2-Column Core Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2-Columns: Dynamic Listing Catalog */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Filter Card Shell */}
          <div className="bg-[#121620] p-5 rounded-xl border border-gray-800 space-y-4">
            <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-500" />
              Dynamic Product Catalog
            </h2>
            
            {/* Context Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative md:col-span-2">
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Query games, accounts, skins, items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-[#1a2030] text-sm text-gray-200 pl-9 pr-3 py-2 w-full rounded border border-gray-700/80 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <select
                  value={selectedGame}
                  onChange={(e) => setSelectedGame(e.target.value)}
                  className="bg-[#1a2030] text-sm text-gray-300 py-2 px-3 w-full rounded border border-gray-700 focus:outline-none focus:border-amber-500/50 cursor-pointer"
                >
                  {games.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <input
                  type="number"
                  placeholder="Max Price (USD)"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="bg-[#1a2030] text-sm text-gray-300 py-2 px-3 w-full rounded border border-gray-700 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>

            {/* Verticals buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              {categories.map((c) => (
                <button
                  key={c.code}
                  onClick={() => setSelectedCategory(c.code)}
                  className={`text-xs px-3.5 py-1.5 rounded font-medium transition-all ${
                    selectedCategory === c.code
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/45'
                      : 'bg-[#1a2030] text-gray-400 hover:text-white border border-transparent'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Listings List Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredListings.length === 0 ? (
              <div className="col-span-2 bg-[#121620] rounded-xl p-12 text-center border border-gray-800 text-gray-500">
                <ShoppingBag className="w-12 h-12 mx-auto text-gray-600 mb-3" />
                <p className="text-sm">No marketplace items match matching currently filtered parameters.</p>
              </div>
            ) : (
              filteredListings.map((listing) => {
                const isDiamond = listing.sellerTier === 'diamond';
                const isBoosting = listing.category === 'boosting';

                return (
                  <div 
                    key={listing.id} 
                    className="bg-[#121620] relative rounded-xl border border-gray-800/80 hover:border-amber-500/30 p-5 flex flex-col justify-between transition-all duration-300 group shadow-lg"
                  >
                    
                    {/* Game tag */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-amber-500 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/20">
                        {listing.gameTitle}
                      </span>
                      <span className="text-[11px] text-gray-400 font-mono">
                        Stock: <b className="text-gray-200">{listing.stock}</b>
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-gray-100 group-hover:text-amber-400 transition-colors text-base line-clamp-1">
                        {listing.title}
                      </h3>
                      
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {listing.description}
                      </p>

                      {/* Display specs metadata dynamically */}
                      <div className="flex flex-wrap gap-1.5 py-2">
                        {listing.server && (
                          <span className="text-[10px] font-mono bg-gray-800 text-gray-300 py-0.5 px-2 rounded">
                            Server: {listing.server}
                          </span>
                        )}
                        {listing.characterLevel && (
                          <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 py-0.5 px-2 rounded border border-blue-500/10">
                            Lv. {listing.characterLevel}
                          </span>
                        )}
                        {listing.rareItemsCount && (
                          <span className="text-[10px] font-mono bg-purple-500/10 text-purple-400 py-0.5 px-2 rounded border border-purple-500/10">
                            ✨ {listing.rareItemsCount} Rare Cosmetics
                          </span>
                        )}
                        {isBoosting && (
                          <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 py-0.5 px-2 rounded border border-emerald-500/10">
                            {listing.startingRank} ➜ {listing.targetRank} ({listing.speed})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-gray-800 pt-4 mt-4 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-gray-500 uppercase font-mono">Sourced Merchant</div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-300 font-semibold">{listing.sellerName}</span>
                          {isDiamond ? (
                            <span className="text-[9px] font-semibold bg-amber-500/10 text-[#e2a100] px-1 border border-amber-500/20 rounded uppercase font-mono" title="KYC Verified Elite Seller">
                              Diamond
                            </span>
                          ) : (
                            <span className="text-[9px] font-semibold bg-gray-800 text-gray-400 px-1 rounded uppercase font-mono" title="Regular Seller Profile">
                              Silver
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-lg font-display font-extrabold text-[#e2a100] tracking-tight">
                          ${listing.price.toFixed(2)}
                          {listing.unit && <span className="text-xs text-gray-500 font-sans font-medium"> / {listing.unit.replace("per ", "")}</span>}
                        </div>
                        
                        <button
                          id={`buy-btn-${listing.id}`}
                          onClick={() => handleOpenCheckout(listing)}
                          disabled={listing.stock <= 0}
                          className="mt-1 transition-all text-xs bg-amber-500 hover:bg-[#e2a100] text-black font-bold py-1.5 px-3.5 rounded cursor-pointer disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed"
                        >
                          {listing.stock <= 0 ? 'Out of Stock' : 'Checkout Asset'}
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Right 1-Column: ESCROW & CHAT RESOLUTION COMPLIANCE CONTAINER */}
        <div className="space-y-6">
          
          <div className="bg-[#121620] rounded-xl border border-gray-800 flex flex-col h-[640px] overflow-hidden shadow-lg">
            
            <div className="bg-[#192030] p-4 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-white text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Escrow Settlement & Chat
                </h3>
                <p className="text-[10px] text-gray-400">Locked safehold exchange center</p>
              </div>
              <div className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 py-0.5 px-2 rounded-full font-mono">
                SECURE
              </div>
            </div>

            {/* Select active Order block */}
            <div className="p-3 bg-[#111421] border-b border-gray-800/80">
              <label htmlFor="active-escrow-select" className="block text-[10px] font-mono text-gray-400 mb-1 uppercase tracking-wider">
                Select Active Escrow Order:
              </label>
              <select
                id="active-escrow-select"
                value={selectedOrderId}
                onChange={(e) => {
                  setSelectedOrderId(e.target.value);
                  setIsFilingDispute(false);
                }}
                className="bg-[#181d2e] text-xs text-gray-200 border border-gray-700 w-full rounded py-1.5 px-2.5 focus:outline-none focus:border-amber-500/50 cursor-pointer"
              >
                <option value="">-- No Order Selected --</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    #{o.id} - {o.listingTitle.slice(0, 24)}... (${o.totalPrice.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            {/* Order Resolution Panel & Live Messaging */}
            {!selectedOrderId ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-gray-500 text-center space-y-3">
                <MessageSquare className="w-10 h-10 text-gray-700" />
                <p className="text-xs">
                  Choose one of your purchased game assets from the dropdown checklist above to interact inside the physical escrow vault and talk directly to the seller.
                </p>
              </div>
            ) : !orderForChat ? (
              <div className="flex-1 p-6 text-center text-xs text-gray-500 font-mono">
                Error sourcing selected order sequence.
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                
                {/* Active Order Details state block */}
                <div className="bg-[#192030]/50 p-3.5 border-b border-gray-800 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-300">Order Reference:</span>
                    <span className="font-mono text-gray-100">#{orderForChat.id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-300">Escrow Total Held:</span>
                    <span className="font-mono text-amber-400 font-semibold">${orderForChat.totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-300">Billing Geo/Gate:</span>
                    <span className="text-[10px] text-gray-400 font-mono">{orderForChat.billingCountry} - {orderForChat.paymentMethod}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="font-medium text-gray-300">Delivery Status:</span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded font-mono ${
                      orderForChat.status === 'escrow_locked' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15' :
                      orderForChat.status === 'marked_delivered' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/15' :
                      orderForChat.status === 'disputed' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {orderForChat.status === 'escrow_locked' && '🔒 Escrow Locked'}
                      {orderForChat.status === 'marked_delivered' && '⚡ Seller Provisioned'}
                      {orderForChat.status === 'disputed' && '⚠️ Dispute Frozen'}
                      {orderForChat.status === 'order_confirmed' && '✅ Released / Settled'}
                    </span>
                  </div>

                  {/* Core Handover credentials area strictly exposed to buyer after seller provisioning */}
                  {orderForChat.deliveryProofContent && (
                    <div className="mt-3 p-2.5 bg-[#111421] border border-blue-500/25 rounded-md text-[11px] space-y-1">
                      <div className="text-blue-400 font-semibold flex items-center gap-1 font-mono uppercase tracking-widest text-[9px]">
                        <FileText className="w-3 h-3" /> Secure Handover Vault Credentials:
                      </div>
                      <div className="font-mono text-gray-200 select-all whitespace-pre-wrap break-all bg-black/40 p-2 rounded">
                        {orderForChat.deliveryProofContent}
                      </div>
                      <span className="text-[9px] text-gray-500">
                        This data was logged immutably under security protocol 26A-G2G. Confirm below.
                      </span>
                    </div>
                  )}

                  {/* Interactive Settlement Buttons */}
                  <div className="pt-2 flex gap-1.5">
                    {orderForChat.status === 'marked_delivered' && (
                      <button
                        id={`confirm-escrow-${orderForChat.id}`}
                        onClick={() => onConfirmOrder(orderForChat.id)}
                        className="flex-1 text-center bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold text-xs py-2 px-3 rounded cursor-pointer shadow-md transition-all"
                      >
                        Release Escrow & Funds Net
                      </button>
                    )}

                    {(orderForChat.status === 'escrow_locked' || orderForChat.status === 'marked_delivered') && (
                      <button
                        id={`open-dispute-btn-${orderForChat.id}`}
                        onClick={() => setIsFilingDispute(!isFilingDispute)}
                        className="flex-1 text-center bg-red-500/10 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-xs py-2 px-3 rounded cursor-pointer transition-all"
                      >
                        {isFilingDispute ? 'Cancel Dispute Request' : 'Engage dispute ⚠️'}
                      </button>
                    )}
                  </div>

                  {/* Manual Dispute Form Drawer */}
                  {isFilingDispute && (
                    <div className="bg-[#241315] border border-red-500/20 p-3 rounded-lg space-y-2 mt-2">
                      <div className="flex items-center gap-1 text-red-400 font-bold font-display text-[11px]">
                        <AlertTriangle className="w-3.5 h-3.5" /> File Arbitration Request
                      </div>
                      <textarea
                        value={disputeNotesInput}
                        onChange={(e) => setDisputeNotesInput(e.target.value)}
                        placeholder="State clear reasons why you wish to freeze this transaction (e.g. invalid password, gold wasn't transferred...)"
                        rows={3}
                        className="bg-[#110d0e] text-xs text-gray-200 p-2 w-full border border-red-500/25 rounded focus:outline-none focus:border-red-500"
                      />
                      <button
                        id={`submit-dispute-${orderForChat.id}`}
                        onClick={() => {
                          onOpenDispute(orderForChat.id, disputeNotesInput);
                          setDisputeNotesInput('');
                          setIsFilingDispute(false);
                        }}
                        disabled={!disputeNotesInput.trim()}
                        className="bg-red-500 text-white font-semibold text-xs py-1.5 px-3 w-full rounded cursor-pointer transition-all disabled:opacity-40"
                      >
                        Lock Escrow Funds & Initiate Audit
                      </button>
                    </div>
                  )}
                </div>

                {/* Live Message Room chat thread */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#0e111a]">
                  <div className="text-center">
                    <span className="text-[10px] font-mono bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full">
                      Start of Encrypted Log
                    </span>
                  </div>
                  
                  {activeChatMessages.map((m) => {
                    const isAdmin = m.senderRole === 'admin';
                    const isSelf = m.senderRole === 'buyer';

                    return (
                      <div key={m.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'} max-w-full space-y-1`}>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-400">
                          <span className={isAdmin ? 'text-red-400 font-semibold' : isSelf ? 'text-blue-400' : 'text-amber-500'}>
                            {m.senderName} ({m.senderRole.toUpperCase()})
                          </span>
                          <span className="text-[9px] text-gray-600">
                            {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        <div className={`p-2.5 rounded-lg text-xs leading-relaxed max-w-[85%] whitespace-pre-wrap break-words ${
                          m.isBlocked
                            ? 'bg-red-500/10 text-red-500 border border-red-500/20 font-mono italic'
                            : isAdmin
                            ? 'bg-purple-900/35 text-purple-200 border border-purple-500/20'
                            : isSelf
                            ? 'bg-amber-500 text-black font-medium'
                            : 'bg-[#181d2e] text-gray-200 border border-gray-800'
                        }`}>
                          {m.isBlocked ? (
                            <div className="space-y-1">
                              <div>[Message Censored due to Security Violations]</div>
                              <div className="text-[10px] text-red-400 flex items-center gap-1">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                {m.blockedReason}
                              </div>
                            </div>
                          ) : (
                            m.text
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Message input area */}
                <div className="p-3 bg-[#111421] border-t border-gray-800/80 flex items-center gap-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && messageInput.trim()) {
                        onSendMessage(orderForChat.id, messageInput);
                        setMessageInput('');
                      }
                    }}
                    placeholder="Ask details, coordinate or review delivery..."
                    className="bg-[#181d2e] text-xs text-gray-200 p-2.5 flex-1 rounded border border-gray-800 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    id="buyer-send-msg-btn"
                    onClick={() => {
                      if (messageInput.trim()) {
                        onSendMessage(orderForChat.id, messageInput);
                        setMessageInput('');
                      }
                    }}
                    disabled={!messageInput.trim()}
                    className="bg-amber-500 hover:bg-[#e2a100] text-black p-2.5 rounded transition-all cursor-pointer disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            )}
          </div>

          {/* Quick Informational Cards */}
          <div className="bg-[#121620] p-4.5 rounded-xl border border-gray-800 space-y-3 shrink-0">
            <h4 className="text-xs font-display font-bold text-gray-200 flex items-center gap-1.5 uppercase font-mono tracking-wider">
              <Info className="w-4 h-4 text-blue-400" />
              Buyer Security Guarantee
            </h4>
            <p className="text-xs text-gray-400 leading-normal">
              Our 100% Secure Eldorado-Escrow protects buyers completely. We secure payment currency immediately. Payout is split only when you authenticate the asset and click **Confirm Order**. Sharing external handles results in automatic penalty flags.
            </p>
          </div>

        </div>

      </div>

      {/* Dynamic Checkout Overlay Trigger Modal */}
      {activeListing && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-[#121620] border border-gray-800 w-full max-w-lg rounded-xl overflow-hidden shadow-2xl space-y-5 p-6 animate-fade-in">
            
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-display font-extrabold text-[#e2a100]">Secure Escrow Checkout</h3>
                <p className="text-xs text-gray-400">Order verification & billing routing</p>
              </div>
              <button
                id="close-checkout-modal-btn"
                onClick={() => setActiveListing(null)}
                className="text-gray-500 hover:text-white transition-all text-xs font-mono bg-gray-800 py-1 px-2.5 rounded"
              >
                Close ESC
              </button>
            </div>

            {/* Catalog details summary */}
            <div className="bg-[#181d2e] p-4 rounded border border-gray-800 text-xs space-y-2">
              <div className="font-bold text-gray-200 text-sm">{activeListing.title}</div>
              <div className="text-gray-400">Category vertical: <span className="text-amber-500 font-mono capitalize">{activeListing.category}</span></div>
              <div className="text-gray-400">Sourced Merchant: <span className="text-gray-200 font-semibold">{activeListing.sellerName}</span></div>
              
              <div className="flex items-center justify-between border-t border-gray-800 pt-3.5 mt-2">
                <span className="text-gray-400 text-base font-semibold">Unit Price:</span>
                <span className="text-gray-100 text-base font-mono font-bold">${activeListing.price.toFixed(2)}</span>
              </div>
            </div>

            {/* Form selectors */}
            <div className="space-y-4">
              
              {/* Quantity config with unit restrictions */}
              <div className="flex items-center justify-between">
                <div>
                  <label htmlFor="checkout-qty-input" className="block text-xs font-medium text-gray-300">Purchase Volume:</label>
                  <p className="text-[10px] text-gray-500">Available stock is currently {activeListing.stock} items</p>
                </div>
                <input
                  id="checkout-qty-input"
                  type="number"
                  min={1}
                  max={activeListing.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(activeListing.stock, parseInt(e.target.value) || 1)))}
                  className="bg-[#181d2e] border border-gray-700 rounded text-center w-20 py-1.5 focus:outline-none focus:border-amber-500 text-sm font-mono text-gray-200"
                />
              </div>

              {/* Dynamic routing check based on GeoIP */}
              <div className="space-y-2 bg-[#1b2132]/35 p-3 rounded border border-gray-800">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-300">
                  <Globe className="w-3.5 h-3.5 text-blue-400" />
                  Intelligent Geo-Routing Priority
                </div>
                <p className="text-[10px] text-gray-400">
                  Visitor IP represents <b>{selectedCountry}</b>. Layout priorities successfully formatted:
                </p>

                {/* Gateways radio selector */}
                <div className="mt-2.5 space-y-2">
                  {currentGateways.map((gObj) => (
                    <label 
                      key={gObj.key}
                      className={`flex items-start gap-3 p-2.5 bg-[#121620] border rounded cursor-pointer hover:border-amber-500/40 select-none ${
                        selectedPaymentMethod === gObj.key ? 'border-amber-500/80' : 'border-gray-850'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_select"
                        value={gObj.key}
                        checked={selectedPaymentMethod === gObj.key}
                        onChange={() => setSelectedPaymentMethod(gObj.key)}
                        className="mt-1 accent-amber-500"
                      />
                      <div className="flex-1 text-xs">
                        <div className="flex items-center justify-between font-semibold text-gray-200">
                          {gObj.label}
                          <span className="text-[9px] font-mono bg-amber-500/10 text-amber-500 px-1 border border-amber-500/20 rounded">
                            {gObj.badge}
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-500 font-mono mt-0.5">{gObj.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

            </div>

            {/* Total platform cost sum */}
            <div className="border-t border-gray-800 pt-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400">Escrow Contract Lock Amount:</div>
                <div className="text-[9px] text-[#e2a100] font-mono select-none">Disruptive flat 13% fee split processed upon release</div>
              </div>
              <div className="text-xl font-display font-extrabold text-[#e2a100]">
                ${(activeListing.price * quantity).toFixed(2)}
              </div>
            </div>

            {/* Action lock */}
            <div className="flex gap-2 pt-2">
              <button
                id="do-simulation-checkout"
                onClick={handleCompletePay}
                className="flex-1 bg-amber-500 hover:bg-[#e2a100] text-black font-extrabold text-sm py-3 rounded-lg shadow-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <CreditCard className="w-4 h-4" />
                Process Payment & Lock Escrow
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
