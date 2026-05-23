/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Listing, Order, Message, UserWallet, UserKYC, UserSecurity } from '../types.js';
import { 
  PlusCircle, ShieldCheck, Wallet, ArrowUpRight, History, CreditCard, Send, Lock,
  FileCheck, ShieldAlert, AlertTriangle, MessageSquare, ListPlus, ToggleLeft, ToggleRight, KeyRound
} from 'lucide-react';

interface SellerDashboardProps {
  listings: Listing[];
  orders: Order[];
  chatMessages: Message[];
  sellerName: string;
  wallet: UserWallet;
  kyc: UserKYC;
  security: UserSecurity;
  onListProduct: (form: Partial<Listing>) => void;
  onSubmitKYC: (form: { documentType: string; documentNumber: string }) => void;
  onDeliverOrder: (orderId: string, proofType: 'credentials' | 'screenshot' | 'code', proofContent: string) => void;
  onSendMessage: (orderId: string, text: string) => void;
  onToggle2FA: (enable: boolean) => void;
  onProcessWithdrawal: (amount: number, method: 'usdt_trc20' | 'wise' | 'payoneer', address: string, pin2FA: string) => Promise<boolean>;
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  listings,
  orders,
  chatMessages,
  sellerName,
  wallet,
  kyc,
  security,
  onListProduct,
  onSubmitKYC,
  onDeliverOrder,
  onSendMessage,
  onToggle2FA,
  onProcessWithdrawal,
}) => {
  // New listing form state
  const [listGame, setListGame] = useState('World of Warcraft');
  const [listCategory, setListCategory] = useState<'currency' | 'account' | 'item' | 'boosting'>('account');
  const [listTitle, setListTitle] = useState('');
  const [listDesc, setListDesc] = useState('');
  const [listPrice, setListPrice] = useState<string>('');
  const [listUnit, setListUnit] = useState('');
  const [listStock, setListStock] = useState<number>(1);
  const [listServer, setListServer] = useState('');
  const [listRegion, setListRegion] = useState('');
  
  // Custom specifications tags
  const [lvlSpec, setLvlSpec] = useState<string>('');
  const [rareSpec, setRareSpec] = useState<string>('');
  const [startingRank, setStartingRank] = useState('');
  const [targetRank, setTargetRank] = useState('');
  const [boostSpeed, setBoostSpeed] = useState<'Standard' | 'Express' | 'Super Express'>('Standard');

  // Delivery proof state
  const [activeFulfillOrderId, setActiveFulfillOrderId] = useState('');
  const [deliveryType, setDeliveryType] = useState<'credentials' | 'screenshot' | 'code'>('credentials');
  const [deliveryProofContent, setDeliveryProofContent] = useState('');

  // KYC upload form
  const [kycDocType, setKycDocType] = useState('national_id');
  const [kycDocNum, setKycDocNum] = useState('');

  // Withdraw cash form
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState<'usdt_trc20' | 'wise' | 'payoneer'>('usdt_trc20');
  const [withdrawAddr, setWithdrawAddr] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [cashoutSuccess, setCashoutSuccess] = useState<string | null>(null);
  const [cashoutError, setCashoutError] = useState<string | null>(null);

  // Chat center state
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [msgInput, setMsgInput] = useState('');

  // Sourced orders tied to this seller
  const sellerOrders = orders.filter(o => o.sellerId === sellerName);
  const orderForChat = orders.find(o => o.id === selectedOrderId);
  const currentChatMsgs = chatMessages.filter(m => m.orderId === selectedOrderId);

  // Listing creation transparent fee computation
  const inputPriceNum = parseFloat(listPrice) || 0;
  const adminPercentageDeduction = Number((inputPriceNum * 0.13).toFixed(4));
  const sellerFinalPayout = Number((inputPriceNum - adminPercentageDeduction).toFixed(4));

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listTitle || !listPrice || isNaN(parseFloat(listPrice))) return;

    onListProduct({
      gameTitle: listGame,
      category: listCategory,
      title: listTitle,
      description: listDesc,
      price: parseFloat(listPrice),
      unit: listUnit || undefined,
      stock: listStock,
      server: listServer || undefined,
      region: listRegion || undefined,
      characterLevel: lvlSpec ? parseInt(lvlSpec) : undefined,
      rareItemsCount: rareSpec ? parseInt(rareSpec) : undefined,
      startingRank: startingRank || undefined,
      targetRank: targetRank || undefined,
      speed: listCategory === 'boosting' ? boostSpeed : undefined,
    });

    // Reset controls
    setListTitle('');
    setListDesc('');
    setListPrice('');
    setListUnit('');
    setListStock(1);
    setListServer('');
    setListRegion('');
    setLvlSpec('');
    setRareSpec('');
    setStartingRank('');
    setTargetRank('');
  };

  const handleWithdrawFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    setCashoutSuccess(null);
    setCashoutError(null);

    const amt = parseFloat(withdrawAmt);
    if (!withdrawAddr || isNaN(amt) || amt <= 0) {
      setCashoutError('Provide a valid cashout wallet address/IBAN and a positive monetary sum.');
      return;
    }

    const completed = await onProcessWithdrawal(amt, withdrawMethod, withdrawAddr, otpToken);
    if (completed) {
      setCashoutSuccess(`Successfully requested outbound distribution of $${amt.toFixed(2)} to your simulated payout profile.`);
      setWithdrawAmt('');
      setWithdrawAddr('');
      setOtpToken('');
    } else {
      setCashoutError('Outbound balance rejection: Ensure you verified compulsory 2FA PIN controls or have adequate settled available balance.');
    }
  };

  const handleKycSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kycDocNum.trim()) return;
    onSubmitKYC({ documentType: kycDocType, documentNumber: kycDocNum });
    setKycDocNum('');
  };

  return (
    <div className="space-y-6">
      
      {/* 3-Part Modular Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* State Wallet Ledger representation */}
        <div className="bg-[#121620] pb-6 pt-5 px-5 rounded-xl border border-gray-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-300 flex items-center gap-1.5 font-display uppercase tracking-wider">
              <Wallet className="w-4 h-4 text-amber-500" />
              Dynamic Financial Ledger
            </span>
            <span className="text-[10px] font-mono text-gray-400">USD Equivalent</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#192030] p-3 rounded border border-gray-850">
              <span className="block text-[10px] uppercase font-mono text-gray-500">Locked in Escrow</span>
              <span className="text-lg font-display font-extrabold text-[#e2a100]">
                ${(wallet?.pendingBalance || 0).toFixed(2)}
              </span>
            </div>
            
            <div className="bg-[#192030] p-3 rounded border border-gray-850">
              <span className="block text-[10px] uppercase font-mono text-gray-500">Available Settlement</span>
              <span className="text-lg font-display font-extrabold text-emerald-400">
                ${(wallet?.availableBalance || 0).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs bg-[#121620] border-t border-gray-800 pt-3">
            <span className="text-gray-400">Aggregated Total Outflow Payouts:</span>
            <span className="font-mono font-bold text-gray-300">${(wallet?.totalWithdrawn || 0).toFixed(2)}</span>
          </div>
        </div>

        {/* KYC Compliance Status Card */}
        <div className="bg-[#121620] pb-6 pt-5 px-5 rounded-xl border border-gray-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-300 flex items-center gap-1.5 font-display uppercase tracking-wider">
              <FileCheck className="w-4 h-4 text-blue-400" />
              Verified Seller KYC
            </span>
            
            {/* dynamic kyc system badges */}
            <span className={`text-[10px] font-bold uppercase py-0.5 px-2 rounded-full font-mono ${
              kyc.status === 'verified' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
              kyc.status === 'pending' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse' :
              kyc.status === 'rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
              'bg-gray-800 text-gray-400 border border-gray-700'
            }`}>
              {kyc.status}
            </span>
          </div>

          {kyc.status === 'unverified' && (
            <form onSubmit={handleKycSubmission} className="space-y-2 mt-3">
              <p className="text-[10px] text-gray-400 leading-normal">
                Compulsory compliance logic based on G2G standards: List items with elite verified privileges. Upload documents below.
              </p>
              <div className="flex gap-2">
                <select
                  value={kycDocType}
                  onChange={(e) => setKycDocType(e.target.value)}
                  className="bg-[#1a2030] text-xs text-gray-300 px-2 py-1.5 rounded border border-gray-700 focus:outline-none"
                >
                  <option value="national_id">National ID Card</option>
                  <option value="passport">Passport Booklet</option>
                  <option value="proof_of_address">Proof of Address Bill</option>
                </select>
                <input
                  type="text"
                  placeholder="Document Registry #"
                  value={kycDocNum}
                  onChange={(e) => setKycDocNum(e.target.value)}
                  className="bg-[#1a2030] text-xs text-gray-300 px-2.5 py-1.5 flex-1 rounded border border-gray-700 focus:outline-none focus:border-blue-400"
                />
                <button
                  type="submit"
                  disabled={!kycDocNum.trim()}
                  className="bg-blue-500 hover:bg-blue-600 text-black font-semibold text-xs py-1.5 px-3 rounded cursor-pointer transition-all disabled:opacity-40"
                >
                  Verify
                </button>
              </div>
            </form>
          )}

          {kyc.status === 'pending' && (
            <div className="p-3 bg-[#172033]/55 border border-blue-500/15 rounded text-xs text-blue-200 mt-2 space-y-1">
              <div className="font-semibold text-[11px] flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> ID Pending Compliance Review
              </div>
              <p className="text-[10px] text-gray-400 font-mono">
                Document Number Submitted: {kyc.documentNumber}. Switch simulated role to **Admin Master** back on top to review and approve KYC on-the-fly!
              </p>
            </div>
          )}

          {kyc.status === 'verified' && (
            <div className="p-3 bg-[#11231a] border border-emerald-500/15 rounded text-xs text-emerald-200 mt-2 space-y-1">
              <div className="font-bold flex items-center gap-1 font-mono uppercase text-[9px] tracking-wider text-emerald-400">
                ⭐ Shield Privileges Authorized
              </div>
              <p className="text-[10px] text-gray-400 leading-normal">
                Your listings carry the diamond badge trigger. Withdrawal speeds and pricing constraints are optimized. {kyc.notes || ""}
              </p>
            </div>
          )}

          {kyc.status === 'rejected' && (
            <div className="p-2.5 bg-red-950/40 border border-red-500/20 rounded text-xs text-red-200 mt-2">
              <span className="block font-semibold">Verification Mismatch:</span>
              <p className="text-[10px] text-gray-400">{kyc.notes || "Low quality image scan. Resituate and upload."}</p>
              <button
                onClick={() => onListProduct({ sellerName: sellerName })} // simple trigger reset kyc in wrapper
                className="mt-1.5 text-[9px] bg-red-500/25 text-red-100 hover:bg-red-500/40 font-mono py-1 px-2 rounded uppercase"
              >
                Re-open form
              </button>
            </div>
          )}
        </div>

        {/* 2FA Compulsion Toggle settings */}
        <div className="bg-[#121620] pb-6 pt-5 px-5 rounded-xl border border-gray-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-300 flex items-center gap-1.5 font-display uppercase tracking-wider">
              <Lock className="w-4 h-4 text-emerald-400" />
              Two-Factor Protection
            </span>
            <button
              onClick={() => onToggle2FA(!security.twoFAEnabled)}
              title="Secure critical modifications and settlements"
              className="text-gray-400 hover:text-white transition-all cursor-pointer"
            >
              {security.twoFAEnabled ? (
                <ToggleRight className="w-9 h-6 text-emerald-400 capitalize" />
              ) : (
                <ToggleLeft className="w-9 h-6 text-gray-600 capitalize" />
              )}
            </button>
          </div>

          <div className="mt-3.5 space-y-1.5">
            <div className="text-[11px] text-gray-400 leading-normal">
              compulsory system: Enabling 2FA forces sellers to supply simulated temporary code to proceed with payouts.
            </div>

            {security.twoFAEnabled ? (
              <div className="p-2 bg-[#121f1d] border border-emerald-500/15 rounded text-[10px] space-y-1 text-emerald-300 font-mono">
                <div className="font-semibold flex items-center gap-1"><KeyRound className="w-3 h-3 text-emerald-400" /> 2FA SETTLED STATUS ACTIVATED</div>
                <div>Demo active secrets TOTP: <span className="bg-black/30 px-1 py-0.5 rounded text-gray-200">992831</span></div>
                <div>Emergency recovery: <span className="text-gray-400">{security.backupCodes[0]}</span></div>
              </div>
            ) : (
              <div className="p-2 bg-[#201719] border border-red-500/10 rounded text-[9px] text-red-300 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                Unsecured Funds Ledger Option
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 2-Column Core Setup */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Creator of listing forms */}
        <div className="lg:col-span-1 bg-[#121620] p-5 rounded-xl border border-gray-800 space-y-4 shadow-lg">
          
          <h3 className="text-sm font-display font-bold text-gray-100 flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-800 pb-2">
            <PlusCircle className="w-4 h-4 text-[#e2a100]" />
            List Gaming Digital Asset
          </h3>

          <form onSubmit={handleCreateListing} className="space-y-3 text-xs">
            
            {/* Game Selector */}
            <div className="space-y-1">
              <label htmlFor="list-game-select" className="text-gray-400 block">Game Title Franchise:</label>
              <select
                id="list-game-select"
                value={listGame}
                onChange={(e) => setListGame(e.target.value)}
                className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1.5 px-2.5 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="World of Warcraft">World of Warcraft</option>
                <option value="Valorant">Valorant</option>
                <option value="RuneScape">RuneScape</option>
                <option value="League of Legends">League of Legends</option>
              </select>
            </div>

            {/* Verticals Type selector */}
            <div className="space-y-1">
              <label htmlFor="list-cat-select" className="text-gray-400 block">Listing Category Type:</label>
              <select
                id="list-cat-select"
                value={listCategory}
                onChange={(e) => setListCategory(e.target.value as any)}
                className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1.5 px-2.5 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="account">Gaming Accounts (e.g. skin counts, levels)</option>
                <option value="currency">Virtual Currency (e.g. gold volumes)</option>
                <option value="item">Virtual Items (e.g. rare drop trading)</option>
                <option value="boosting">Boosting & Coaching Service (e.g. per division)</option>
              </select>
            </div>

            {/* Pricing / Volumes */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label htmlFor="list-price-input" className="text-gray-400 block">Pricing (USD):</label>
                <input
                  id="list-price-input"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 480.00"
                  value={listPrice}
                  onChange={(e) => setListPrice(e.target.value)}
                  className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1.5 px-2.5 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="list-stock-input" className="text-gray-400 block">Initial Stock/Qty:</label>
                <input
                  id="list-stock-input"
                  type="number"
                  min={1}
                  required
                  placeholder="1"
                  value={listStock}
                  onChange={(e) => setListStock(Math.max(1, parseInt(e.target.value) || 1))}
                  className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1.5 px-2.5 focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>
            </div>

            {/* Extra Unit spec for currency/boosting */}
            {(listCategory === 'currency' || listCategory === 'boosting') && (
              <div className="space-y-1 bg-[#151924] p-2.5 rounded border border-gray-800">
                <label htmlFor="list-unit-input" className="text-amber-400 block text-[10px] font-mono uppercase">Unit Denomination suffix:</label>
                <input
                  id="list-unit-input"
                  type="text"
                  placeholder={listCategory === 'currency' ? 'e.g. per 1M Gold, per 10k Gems' : 'e.g. per division, per match hour'}
                  value={listUnit}
                  onChange={(e) => setListUnit(e.target.value)}
                  className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1 px-2 focus:outline-none focus:border-amber-400"
                />
              </div>
            )}

            {/* General title & description */}
            <div className="space-y-1">
              <label htmlFor="list-title-input" className="text-gray-400 block">Advertisement Heading:</label>
              <input
                id="list-title-input"
                type="text"
                required
                placeholder="Valorant Radiant high tier login skin sets..."
                value={listTitle}
                onChange={(e) => setListTitle(e.target.value)}
                className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1.5 px-2.5 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="list-desc-input" className="text-gray-400 block">Details / Full Description:</label>
              <textarea
                id="list-desc-input"
                rows={2}
                placeholder="Detail full list specs including region details, OGE details or level tags..."
                value={listDesc}
                onChange={(e) => setListDesc(e.target.value)}
                className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1.5 px-2.5 focus:outline-none"
              />
            </div>

            {/* Dynamic category-specific spec sheets */}
            {listCategory === 'account' && (
              <div className="grid grid-cols-2 gap-2 bg-[#141824] p-2.5 rounded border border-gray-850">
                <div>
                  <label htmlFor="lvl-spec" className="text-[10px] font-mono text-gray-400 uppercase">Character Level:</label>
                  <input
                    id="lvl-spec"
                    type="number"
                    placeholder="180"
                    value={lvlSpec}
                    onChange={(e) => setLvlSpec(e.target.value)}
                    className="bg-[#111420] text-xs text-gray-200 border border-gray-750 rounded p-1 w-full font-mono mt-0.5"
                  />
                </div>
                <div>
                  <label htmlFor="rare-spec" className="text-[10px] font-mono text-gray-400 uppercase">Premium Skins Qty:</label>
                  <input
                    id="rare-spec"
                    type="number"
                    placeholder="40"
                    value={rareSpec}
                    onChange={(e) => setRareSpec(e.target.value)}
                    className="bg-[#111420] text-xs text-gray-200 border border-gray-750 rounded p-1 w-full font-mono mt-0.5"
                  />
                </div>
              </div>
            )}

            {listCategory === 'boosting' && (
              <div className="p-2.5 bg-[#141824] border border-gray-850 rounded spacing space-y-2 text-[10px] font-mono">
                <span className="text-amber-500 uppercase font-bold text-[9px] tracking-wide block">Service Parameters:</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label htmlFor="boost-origin-rank" className="text-gray-400">Start Division:</label>
                    <input
                      id="boost-origin-rank"
                      type="text"
                      placeholder="Gold I"
                      value={startingRank}
                      onChange={(e) => setStartingRank(e.target.value)}
                      className="bg-black/40 text-xs p-1 w-full border border-gray-800 rounded mt-0.5 text-gray-200"
                    />
                  </div>
                  <div>
                    <label htmlFor="boost-dest-rank" className="text-gray-400">Target Division:</label>
                    <input
                      id="boost-dest-rank"
                      type="text"
                      placeholder="Emerald I"
                      value={targetRank}
                      onChange={(e) => setTargetRank(e.target.value)}
                      className="bg-black/40 text-xs p-1 w-full border border-gray-800 rounded mt-0.5 text-gray-200"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="boost-speed-select" className="text-gray-400 text-[10px]">Pace Factor:</label>
                  <select
                    id="boost-speed-select"
                    value={boostSpeed}
                    onChange={(e) => setBoostSpeed(e.target.value as any)}
                    className="bg-black/40 text-xs p-1 mt-0.5 w-full border border-gray-800 text-gray-300 rounded cursor-pointer"
                  >
                    <option value="Standard">Standard Pace</option>
                    <option value="Express">Express (Native Booster Priorities)</option>
                    <option value="Super Express">Super Express (24h stream live coverage)</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="server-input" className="text-gray-400 text-[10px]">Server Domain:</label>
                <input
                  id="server-input"
                  type="text"
                  placeholder="e.g. NA East, World 302"
                  value={listServer}
                  onChange={(e) => setListServer(e.target.value)}
                  className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1 px-2 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="region-input" className="text-gray-400 text-[10px]">Global Region:</label>
                <input
                  id="region-input"
                  type="text"
                  placeholder="e.g. NA, Europe, Global"
                  value={listRegion}
                  onChange={(e) => setListRegion(e.target.value)}
                  className="bg-[#1a2030] text-gray-200 border border-gray-700 rounded w-full py-1 px-2 focus:outline-none"
                />
              </div>
            </div>

            {/* **Transparent UI Reporting Matrices** */}
            <div className="text-[10px] bg-black/40 rounded border border-gray-800 p-2 text-gray-400 space-y-1.5 leading-normal">
              <span className="font-semibold text-gray-300 uppercase block text-[9px] tracking-wider font-mono">
                Transparent Monetization Split
              </span>
              <div className="flex justify-between font-mono">
                <span>Configure Price:</span>
                <span className="text-gray-200">${inputPriceNum.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-mono text-red-400">
                <span>Eldorado Commission (13%):</span>
                <span>-${adminPercentageDeduction.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-800 my-1"></div>
              <div className="flex justify-between font-bold text-emerald-400 font-mono text-[11px]">
                <span>Net Transfer payout:</span>
                <span>${sellerFinalPayout.toFixed(2)}</span>
              </div>
              <div className="text-[9px] text-[#e2a100]">
                Platform fee applied strictly upon buyer manual delivery confirmation.
              </div>
            </div>

            <button
              id="list-product-submit"
              type="submit"
              className="w-full bg-amber-500 hover:bg-[#e2a100] text-black font-extrabold text-xs py-2.5 rounded shadow-md cursor-pointer transition-all"
            >
              List Commercial digital Asset
            </button>
          </form>

        </div>

        {/* Middle Column: Fulfill / Deliver order proof log */}
        <div className="lg:col-span-1 bg-[#121620] p-5 rounded-xl border border-gray-800 space-y-5 shadow-lg flex flex-col justify-between">
          
          <div className="space-y-4">
            <h3 className="text-sm font-display font-bold text-gray-100 flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-800 pb-2">
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              Proof Provisioning & Orders
            </h3>

            {sellerOrders.length === 0 ? (
              <div className="p-8 text-center bg-black/20 rounded text-gray-500 text-xs text-mono select-none">
                No orders registered by buyers yet.
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="space-y-1 border-b border-gray-800 pb-2.5">
                  <span className="text-[10px] text-gray-400 block uppercase font-mono tracking-wider">Select order to Fulfill:</span>
                  
                  <div className="space-y-2 max-h-[140px] overflow-y-auto">
                    {sellerOrders.map((o) => (
                      <div 
                        key={o.id}
                        onClick={() => setActiveFulfillOrderId(o.id)}
                        className={`p-2 rounded text-xs cursor-pointer border transition-all ${
                          activeFulfillOrderId === o.id ? 'border-amber-500 bg-[#1e1c14]' : 'border-gray-80s0 bg-[#161a26]/40 text-gray-400 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>#{o.id}</span>
                          <span className="text-amber-500 font-mono">${o.totalPrice.toFixed(2)}</span>
                        </div>
                        <div className="text-[10px] line-clamp-1 mt-0.5">{o.listingTitle}</div>
                        <div className="text-[9px] uppercase font-mono text-gray-500 mt-1">Status: {o.status.replace("_", " ")}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {activeFulfillOrderId && (() => {
                  const currentActiveOrder = sellerOrders.find(o => o.id === activeFulfillOrderId);
                  if (!currentActiveOrder) return null;

                  return (
                    <div className="bg-[#151924] p-3 rounded-lg border border-gray-850 space-y-3 text-xs">
                      <div className="font-bold flex items-center justify-between">
                        <span className="text-gray-300">Order #{currentActiveOrder.id} Details:</span>
                        <span className="font-mono text-xs bg-gray-800 py-0.5 px-2 rounded">{currentActiveOrder.status}</span>
                      </div>

                      {currentActiveOrder.status === 'escrow_locked' ? (
                        <div className="space-y-3.5">
                          
                          {/* CRITICAL: forced to submit immutable cryptographic or multimedia delivery proof logs natively inside the page before a fund release can happen */}
                          <div className="bg-amber-500/10 p-2.5 rounded border border-amber-500/20 text-[10px] text-amber-300 leading-relaxed font-mono">
                            <span className="font-bold uppercase flex items-center gap-1 text-amber-400">
                              <ShieldAlert className="w-3.5 h-3.5" /> Compulsory proof mandate:
                            </span>
                            You are programmatically forced to document details/receipt logs or screenshots here. Buyer is prompted with credentials inside escrow holding vault immediately.
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="proof-type-select" className="text-gray-400 text-[10px] uppercase font-mono block">Delivery Proof Method:</label>
                            <select
                              id="proof-type-select"
                              value={deliveryType}
                              onChange={(e) => setDeliveryType(e.target.value as any)}
                              className="bg-[#1a2030] text-xs text-gray-200 border border-gray-700 w-full rounded py-1 px-2 cursor-pointer focus:outline-none"
                            >
                              <option value="credentials">Credentials Handoff (Username, temp key)</option>
                              <option value="screenshot">Media Screenshot (Direct transaction verification logs)</option>
                              <option value="code">Cryptographic verification code</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="proof-content-input" className="text-gray-400 text-[10px] uppercase font-mono block">Immutable Handoff Logs:</label>
                            <textarea
                              id="proof-content-input"
                              rows={3}
                              placeholder={
                                deliveryType === 'credentials' ? 'Input username / full pass credentials securely' :
                                deliveryType === 'screenshot' ? 'Input screenshot URL trigger, or timestamp face-to-face handover text proofs' :
                                'Input gameplay transaction hash or tracking payload log'
                              }
                              value={deliveryProofContent}
                              onChange={(e) => setDeliveryProofContent(e.target.value)}
                              className="bg-[#1a2030] text-xs text-gray-200 border border-gray-700 w-full rounded p-2 focus:outline-none focus:border-emerald-400 font-mono"
                            />
                          </div>

                          <button
                            id={`submit-fulfill-btn-${currentActiveOrder.id}`}
                            onClick={() => {
                              onDeliverOrder(currentActiveOrder.id, deliveryType, deliveryProofContent);
                              setDeliveryProofContent('');
                            }}
                            disabled={!deliveryProofContent.trim()}
                            className="w-full bg-[#10b981] hover:bg-emerald-600 text-black font-extrabold text-xs py-2 rounded shadow transition-all cursor-pointer disabled:opacity-40"
                          >
                            Upload Proof & Mark Delivered
                          </button>
                        </div>
                      ) : (
                        <div className="p-3 bg-emerald-500/5 text-emerald-400 text-[11px] rounded border border-emerald-500/10 font-mono italic">
                          This order record is successfully marked as delivered. Waiting for buyer verification to execute platform commission split ledger release!
                        </div>
                      )}
                    </div>
                  );
                })()}

              </div>
            )}
          </div>

          {/* Outbound Financial Withdrawal Form */}
          <div className="pt-4 border-t border-gray-800 space-y-3 mt-4 text-xs">
            <h4 className="font-display font-bold text-gray-200 flex items-center gap-1 uppercase tracking-wider text-xs">
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              Wallet Balance Outflow
            </h4>

            <form onSubmit={handleWithdrawFunds} className="space-y-2.5">
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="withdrawal-method" className="text-gray-400 text-[10px]">Settlement Channel:</label>
                  <select
                    id="withdrawal-method"
                    value={withdrawMethod}
                    onChange={(e) => setWithdrawMethod(e.target.value as any)}
                    className="bg-[#1a2030] text-gray-200 border border-gray-700 w-full rounded p-1 shadow cursor-pointer text-[11px] mt-0.5"
                  >
                    <option value="usdt_trc20">USDT (TRC-20 Fast Network)</option>
                    <option value="wise">Wise Low-Cost Fiat</option>
                    <option value="payoneer">Payoneer Settlement Ledger</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="withdrawal-amt" className="text-gray-400 text-[10px]">Extraction sum (USD):</label>
                  <input
                    id="withdrawal-amt"
                    type="number"
                    step="0.01"
                    placeholder="Available Balance"
                    value={withdrawAmt}
                    onChange={(e) => setWithdrawAmt(e.target.value)}
                    className="bg-[#1a2030] text-gray-200 border border-gray-700 w-full rounded p-1 text-[11px] mt-0.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label id="payout-addr-label" className="text-gray-400 text-[10px]">
                  {withdrawMethod === 'usdt_trc20' ? 'TRON Cryptocurrency TRC-20 Address:' :
                   withdrawMethod === 'wise' ? 'Wise Registered Payee Email Address:' :
                   'Payoneer Global Merchant Registry Account Email:'}
                </label>
                <input
                  aria-labelledby="payout-addr-label"
                  type="text"
                  required
                  placeholder={withdrawMethod === 'usdt_trc20' ? 'e.g. TY9EAnW5vPh6D4T8YstB4F...' : 'e.g. transfer-account@email.com'}
                  value={withdrawAddr}
                  onChange={(e) => setWithdrawAddr(e.target.value)}
                  className="bg-[#1a2030] text-gray-200 border border-gray-700 w-full rounded p-1 text-[11px] font-mono mt-0.5"
                />
              </div>

              {/* Secure TOTP input matching requirements */}
              {security.twoFAEnabled && (
                <div className="bg-[#181d2e] p-2 rounded border border-blue-500/25">
                  <label htmlFor="2fa-withdrawal-pin" className="text-blue-200 font-mono text-[10px] font-semibold block uppercase tracking-widest">
                    ⚠️ COMPULSORY 2FA PIN REQUIRED:
                  </label>
                  <input
                    id="2fa-withdrawal-pin"
                    type="password"
                    maxLength={6}
                    placeholder="Enter security pin e.g. 992831"
                    value={otpToken}
                    onChange={(e) => setOtpToken(e.target.value)}
                    className="bg-black/40 text-gray-200 border border-gray-800 rounded w-full py-1 px-2.5 font-mono text-xs tracking-widest text-center mt-1 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              {cashoutSuccess && (
                <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono uppercase">
                  {cashoutSuccess}
                </div>
              )}
              {cashoutError && (
                <div className="p-2 bg-red-500/10 text-red-400 border border-red-500/25 text-[10px] font-mono">
                  {cashoutError}
                </div>
              )}

              <button
                id="submit-payout-ref"
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold text-[11px] py-1.5 rounded transition-all cursor-pointer shadow-md uppercase"
              >
                Liquidate Available Balance out
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Dynamic Escrow Chat Box corresponding to transactions */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="bg-[#121620] rounded-xl border border-gray-800 flex flex-col h-[640px] overflow-hidden shadow-lg">
            
            <div className="bg-[#192030] p-4 border-b border-gray-800">
              <h3 className="font-display font-bold text-white text-sm flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                Seller Active ESCROW Chat Center
              </h3>
              <p className="text-[10px] text-gray-400">Low-latency communication vault</p>
            </div>

            <div className="p-3 bg-[#111421] border-b border-gray-800/80">
              <label htmlFor="seller-chat-select" className="block text-[10px] font-mono text-gray-400 mb-1 uppercase tracking-wider">
                Coordinate with Buyer chat room:
              </label>
              <select
                id="seller-chat-select"
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="bg-[#181d2e] text-xs text-gray-200 border border-gray-700 w-full rounded py-1.5 px-2.5 focus:outline-none focus:border-amber-500/50 cursor-pointer"
              >
                <option value="">-- No Chat Room --</option>
                {sellerOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    Room: Order #{o.id} ({o.buyerName})
                  </option>
                ))}
              </select>
            </div>

            {!selectedOrderId ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-gray-500 text-center space-y-3">
                <MessageSquare className="w-10 h-10 text-gray-700" />
                <p className="text-xs">
                  Select an active customer chat channel from the selection above to discuss deliveries and coordinates directly safely.
                </p>
              </div>
            ) : !orderForChat ? (
              <div className="flex-1 p-6 text-center text-xs text-gray-500 font-mono">
                Failed sourcing chat session index.
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                
                <div className="bg-[#192030]/50 p-2.5 border-b border-gray-800 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Active Customer:</span>
                    <span className="text-gray-200 font-bold">{orderForChat.buyerName}</span>
                  </div>
                  <div className="flex justify-between mt-0.5">
                    <span className="text-gray-400">Pending Escrow Held:</span>
                    <span className="text-amber-500 font-bold">${orderForChat.totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                {/* Messages list */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0e111a]">
                  {currentChatMsgs.map((m) => {
                    const isSelf = m.senderRole === 'seller';
                    const isAdmin = m.senderRole === 'admin';

                    return (
                      <div key={m.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'} max-w-full space-y-1`}>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-400">
                          <span className={isAdmin ? 'text-red-400 font-semibold' : isSelf ? 'text-emerald-400' : 'text-amber-500'}>
                            {m.senderName} ({m.senderRole.toUpperCase()})
                          </span>
                          <span className="text-[9px] text-gray-650">
                            {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        <div className={`p-2.5 rounded-lg text-xs leading-relaxed max-w-[85%] whitespace-pre-wrap break-words ${
                          m.isBlocked
                            ? 'bg-red-500/10 text-red-500 border border-red-500/20 font-mono italic'
                            : isAdmin
                            ? 'bg-purple-900/35 text-purple-200 border border-purple-500/20'
                            : isSelf
                            ? 'bg-emerald-500 text-black font-medium'
                            : 'bg-[#181d2e] text-gray-200 border border-gray-850'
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

                {/* Input send bar */}
                <div className="p-3 bg-[#111421] border-t border-gray-800/80 flex items-center gap-2">
                  <input
                    type="text"
                    value={msgInput}
                    onChange={(e) => setMsgInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && msgInput.trim()) {
                        onSendMessage(orderForChat.id, msgInput);
                        setMsgInput('');
                      }
                    }}
                    placeholder="Coordinate dispatch details securely with buyer..."
                    className="bg-[#181d2e] text-xs text-gray-200 p-2.5 flex-1 rounded border border-gray-800 focus:outline-none focus:border-emerald-400"
                  />
                  <button
                    id="seller-send-msg"
                    onClick={() => {
                      if (msgInput.trim()) {
                        onSendMessage(orderForChat.id, msgInput);
                        setMsgInput('');
                      }
                    }}
                    disabled={!msgInput.trim()}
                    className="bg-emerald-500 hover:bg-emerald-600 text-black p-2.5 rounded transition-all cursor-pointer disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
