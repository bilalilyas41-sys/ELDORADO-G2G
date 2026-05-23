/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Listing, Order, Message, UserKYC } from '../types.js';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area
} from 'recharts';
import { 
  ShieldAlert, UserCheck, AlertTriangle, Scale, TrendingUp, DollarSign, List,
  CheckCircle, XCircle, Info, MessageSquare, ShieldCheck, RefreshCw, FileText
} from 'lucide-react';

interface AdminDashboardProps {
  listings: Listing[];
  orders: Order[];
  chatMessages: Message[];
  kycStates: Record<string, UserKYC>;
  onVerifyKYC: (sellerName: string, action: 'approve' | 'reject', notes: string) => void;
  onAdjudicateOrder: (orderId: string, decision: 'refund_buyer' | 'release_seller', adminNotes: string) => void;
  onResetDatabase: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  listings,
  orders,
  chatMessages,
  kycStates,
  onVerifyKYC,
  onAdjudicateOrder,
  onResetDatabase,
}) => {
  // Dispute arbitration interaction states
  const [selectedDisputeOrderId, setSelectedDisputeOrderId] = useState('');
  const [adminVerdictNotes, setAdminVerdictNotes] = useState('');
  
  // KYC queue comments
  const [kycFeedback, setKycFeedback] = useState<Record<string, string>>({});

  // Compute stats metrics dynamically based on actual database states
  const platformEarningsSum = orders
    .filter(o => o.status === 'order_confirmed')
    .reduce((sum, o) => sum + o.platformCommission, 0);

  const pendingEscrowCapital = orders
    .filter(o => o.status === 'escrow_locked' || o.status === 'marked_delivered' || o.status === 'disputed')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const disputedOrders = orders.filter(o => o.status === 'disputed');
  
  // List pending KYC reviews
  const pendingKYCList = Object.keys(kycStates).reduce<Array<UserKYC & { sellerName: string }>>((acc, name) => {
    const k = kycStates[name];
    if (k && k.status === 'pending') {
      acc.push({ sellerName: name, ...k });
    }
    return acc;
  }, []);

  // Recharts metric dataset mapping (13% Platform split summaries over mock daily/weekly timestamps)
  const mockRevenueHistory = [
    { name: 'May 17', grossVolume: 450, commissions: 58.50 },
    { name: 'May 18', grossVolume: 820, commissions: 106.60 },
    { name: 'May 19', grossVolume: 310, commissions: 40.30 },
    { name: 'May 20', grossVolume: 1200, commissions: 156.00 },
    { name: 'May 21', grossVolume: 1500, commissions: 195.00 },
    { name: 'May 22', grossVolume: 950, commissions: 123.50 },
    { name: 'Today (Live)', grossVolume: orders.reduce((s, o) => s + (o.status === 'order_confirmed' ? o.totalPrice : 0), 0), commissions: platformEarningsSum }
  ];

  const handleKycApprovals = (name: string, decision: 'approve' | 'reject') => {
    const note = kycFeedback[name] || `Admin choice: processed on ${new Date().toLocaleDateString()}`;
    onVerifyKYC(name, decision, note);
    // Remove feedback entry
    setKycFeedback(prev => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const currentSelectedDisputedOrder = orders.find(o => o.id === selectedDisputeOrderId);
  const disputeChatLogs = chatMessages.filter(m => m.orderId === selectedDisputeOrderId);

  return (
    <div className="space-y-6">
      
      {/* Platform Ledger summaries cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-[#121620] p-4.5 rounded-xl border border-gray-800 space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block font-semibold">
            Accumulated Revenue Ledger (13% Split)
          </span>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span className="text-2xl font-display font-black text-emerald-400">
              ${platformEarningsSum.toFixed(2)}
            </span>
          </div>
          <span className="text-[9px] text-gray-500 font-mono block uppercase">
            Strictly off confirmed checkout orders
          </span>
        </div>

        <div className="bg-[#121620] p-4.5 rounded-xl border border-gray-800 space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block font-semibold">
            Capital Safely Locked in Escrow
          </span>
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-5 h-5 text-amber-500" />
            <span className="text-2xl font-display font-black text-amber-400">
              ${pendingEscrowCapital.toFixed(2)}
            </span>
          </div>
          <span className="text-[9px] text-gray-500 font-mono block uppercase">
            Buyer funds held in holding split
          </span>
        </div>

        <div className="bg-[#121620] p-4.5 rounded-xl border border-gray-800 space-y-1 font-mono">
          <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block font-semibold">
            Active Disputes Frozen
          </span>
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-2xl font-display font-black text-red-500">
              {disputedOrders.length}
            </span>
          </div>
          <span className="text-[9px] text-gray-550 block uppercase">
            Funds locked under arbitration rules
          </span>
        </div>

        <div className="bg-[#121620] p-4.5 rounded-xl border border-gray-800 space-y-1 font-mono">
          <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block font-semibold">
            Product Listings Count
          </span>
          <div className="flex items-center gap-1.5">
            <List className="w-5 h-5 text-blue-400" />
            <span className="text-2xl font-display font-black text-blue-450">
              {listings.length}
            </span>
          </div>
          <span className="text-[9px] text-gray-500 block uppercase">
            Trading across 4 gaming verticals
          </span>
        </div>

      </div>

      {/* 2-Column Core Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: Recharts visualizations & dispute pipeline list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Recharts Area Spline Graphic element */}
          <div className="bg-[#121620] p-5 rounded-xl border border-gray-800 space-y-4 shadow-lg">
            <div>
              <h3 className="text-sm font-display font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Disruptive Platform Commission split ledger (13% Aggregate)
              </h3>
              <p className="text-[11px] text-gray-400 leading-normal">
                Strategic benchmark metrics tracing gross platform transactions vs monetization fee split (13% flat model).
              </p>
            </div>

            {/* Area Spline Recharts widget */}
            <div className="h-[250px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={mockRevenueHistory}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="commColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.6} />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111522', borderColor: '#374151', borderRadius: '6px', fontSize: '11px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="commissions" 
                    stroke="#10b981" 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#commColor)" 
                    name="13% Platform revenue (USD)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Master Arbitration Area Dispute room */}
          <div className="bg-[#121620] p-5 rounded-xl border border-gray-800 space-y-4 shadow-lg">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-800 pb-3 gap-2">
              <div>
                <h3 className="text-sm font-display font-extrabold text-[#ef4444] uppercase tracking-wider flex items-center gap-1.5">
                  <Scale className="w-4 h-4" />
                  Arbitration & Dispute Escrow Decision Desk
                </h3>
                <p className="text-[11px] text-gray-400">Mediate buyer-seller claims and release frozen cashholds</p>
              </div>

              {disputedOrders.length > 0 && (
                <div className="text-xs bg-red-500/15 text-red-400 px-3 py-1 rounded-full font-mono border border-red-500/10 animate-pulse">
                  ⚠️ {disputedOrders.length} DISPUTES MANDATING REVIEW
                </div>
              )}
            </div>

            {disputedOrders.length === 0 ? (
              <div className="p-10 text-center bg-black/15 border border-dashed border-gray-800 rounded-lg text-gray-500 text-xs font-mono select-none">
                No active escrow disputes in queue. Complete system ledger checks clean!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Left Column: Disputes List checkbox */}
                <div className="md:col-span-1 space-y-2 max-h-[300px] overflow-y-auto">
                  <span className="text-[9px] uppercase font-mono tracking-wider text-gray-400 block mb-1">Disputed Escrow instances:</span>
                  {disputedOrders.map((o) => (
                    <div
                      key={o.id}
                      onClick={() => setSelectedDisputeOrderId(o.id)}
                      className={`p-3 rounded border text-xs cursor-pointer transition-all ${
                        selectedDisputeOrderId === o.id ? 'border-red-500 bg-[#241315]/80' : 'border-gray-850 bg-[#161a26]/40 hover:bg-gray-800 text-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>#{o.id}</span>
                        <span className="text-red-400">${o.totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="text-[10px] mt-1 text-gray-400 line-clamp-1">{o.listingTitle}</div>
                      <div className="text-[9px] font-mono text-gray-500 mt-1 uppercase">By: {o.disputeOpenedBy}</div>
                    </div>
                  ))}
                </div>

                {/* Right 2-Columns: Auditing active item */}
                <div className="md:col-span-2 bg-[#171b26]/55 border border-gray-850 p-4 rounded-lg text-xs space-y-3.5">
                  {!selectedDisputeOrderId ? (
                    <div className="h-full flex flex-col items-center justify-center p-6 text-gray-500 text-center text-xs">
                      <Scale className="w-10 h-10 mb-2 text-gray-700" />
                      Select a disputed transaction ticker on the left to inspect trade documents, chat transcripts, and submit dynamic settlements.
                    </div>
                  ) : !currentSelectedDisputedOrder ? (
                    <div className="p-4 text-center text-xs text-gray-500">Error sourcing index sequence</div>
                  ) : (
                    <div className="space-y-4">
                      
                      {/* Audited specifications info */}
                      <div className="grid grid-cols-2 gap-2 bg-[#121620] p-2.5 rounded border border-gray-800 text-[11px] font-mono">
                        <div>
                          <span className="text-gray-500 uppercase block text-[9px]">Buyer account:</span>
                          <span className="text-gray-200 font-bold">{currentSelectedDisputedOrder.buyerName}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 uppercase block text-[9px]">Sourced Merchant:</span>
                          <span className="text-gray-200 font-bold">{currentSelectedDisputedOrder.sellerName}</span>
                        </div>
                        <div className="col-span-2 pt-1 border-t border-gray-800/60 mt-1">
                          <span className="text-gray-400 uppercase text-[9px] block">Discrepancy Notes filed:</span>
                          <p className="text-red-300 bg-red-950/20 p-2 border border-red-500/10 rounded mt-1 select-all font-sans italic">
                            "{currentSelectedDisputedOrder.disputeNotes}"
                          </p>
                        </div>
                      </div>

                      {/* immutable delivery code logs proof */}
                      {currentSelectedDisputedOrder.deliveryProofContent && (
                        <div className="p-2.5 bg-[#121a24] border border-blue-500/20 rounded text-[11px]">
                          <span className="text-blue-400 font-mono font-black uppercase text-[9px] tracking-wider block mb-1">
                            Uploaded Seller Credentials / Proof Log:
                          </span>
                          <div className="bg-black/30 text-gray-200 font-mono rounded p-2 select-all whitespace-pre-wrap break-all border border-blue-800/10">
                            {currentSelectedDisputedOrder.deliveryProofContent}
                          </div>
                        </div>
                      )}

                      {/* Chat room logs audit ledger */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-gray-400 block uppercase">Certified Chat Logs Transcript:</span>
                        <div className="h-[140px] overflow-y-auto bg-black/40 border border-gray-800 p-2 rounded-md space-y-2">
                          {disputeChatLogs.map((m) => (
                            <div key={m.id} className="text-[10.5px] font-mono leading-normal">
                              <span className={m.senderRole === 'admin' ? 'text-red-400 font-bold' : m.senderRole === 'seller' ? 'text-emerald-400' : 'text-[#e2a100]'}>
                                [{m.senderName} ({m.senderRole.toUpperCase()})]:
                              </span>{' '}
                              <span className={m.isBlocked ? 'text-red-500 italic' : 'text-gray-300'}>
                                {m.isBlocked ? `[Blocked Attempt to share info (keywords: ${m.blockedReason?.slice(m.blockedReason.lastIndexOf('[') + 1, -2)})]` : m.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Judge adjudication interface details */}
                      <div className="bg-red-950/10 border border-red-500/25 p-3.5 rounded-lg space-y-3">
                        <span className="text-[10.5px] font-[#ef4444] font-bold uppercase tracking-wider block">
                          Master Arbitrage Verdict Decision Panel
                        </span>
                        
                        <div className="space-y-1">
                          <label htmlFor="verdict-logs" className="text-gray-400 text-[10px]">Registry commentary log notes:</label>
                          <input
                            id="verdict-logs"
                            type="text"
                            placeholder="Add legal mediation notes explaining the payout decision ledger..."
                            value={adminVerdictNotes}
                            onChange={(e) => setAdminVerdictNotes(e.target.value)}
                            className="bg-black/40 border border-gray-850 p-2 rounded text-xs text-gray-200 w-full focus:outline-none focus:border-red-500"
                          />
                        </div>

                        <div className="flex gap-2">
                          
                          <button
                            id={`adjudicate-refund-btn-${currentSelectedDisputedOrder.id}`}
                            onClick={() => {
                              onAdjudicateOrder(currentSelectedDisputedOrder.id, 'refund_buyer', adminVerdictNotes);
                              setSelectedDisputeOrderId('');
                              setAdminVerdictNotes('');
                            }}
                            className="flex-1 bg-red-650 hover:bg-red-700 text-white font-extrabold py-2 px-3 rounded-lg cursor-pointer text-xs"
                          >
                            Reverse Escrow (Refund Buyer)
                          </button>
                          
                          <button
                            id={`adjudicate-release-btn-${currentSelectedDisputedOrder.id}`}
                            onClick={() => {
                              onAdjudicateOrder(currentSelectedDisputedOrder.id, 'release_seller', adminVerdictNotes);
                              setSelectedDisputeOrderId('');
                              setAdminVerdictNotes('');
                            }}
                            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold py-2 px-3 rounded-lg cursor-pointer text-xs"
                          >
                            Release Net Payout to Seller
                          </button>

                        </div>
                      </div>

                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>

        {/* Right Column: Pending Compliance KYC reviews */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="bg-[#121620] p-5 rounded-xl border border-gray-800 space-y-4 shadow-lg flex flex-col justify-between">
            
            <div className="space-y-4">
              <h3 className="text-sm font-display font-bold text-gray-100 flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-800 pb-2">
                <UserCheck className="w-4 h-4 text-blue-400" />
                Sellers Compliance KYC Queue
              </h3>

              {pendingKYCList.length === 0 ? (
                <div className="p-8 text-center bg-black/20 rounded text-gray-500 text-xs font-mono select-none">
                  Sellers KYC approvals are 100% current.
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[480px] overflow-y-auto">
                  {pendingKYCList.map((k) => (
                    <div key={k.sellerName} className="p-3 bg-[#171c2a] border border-blue-500/15 rounded-lg space-y-3 text-xs">
                      
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-gray-200">Merchant: {k.sellerName}</span>
                        <span className="text-[10px] font-mono text-amber-500 capitalize">{k.documentType}</span>
                      </div>

                      <div className="font-mono text-[10px] bg-black/20 p-2 rounded text-gray-300">
                        <div>Document Registry ID: <b className="text-gray-100">{k.documentNumber}</b></div>
                        <div className="text-[9px] text-gray-500 mt-0.5">Submitted at: {new Date(k.submittedAt!).toLocaleString()}</div>
                      </div>

                      {/* commentary form */}
                      <div className="space-y-1">
                        <label htmlFor={`kyc-memo-${k.sellerName}`} className="text-gray-400 text-[10px] uppercase">Compliance notes memo:</label>
                        <input
                          id={`kyc-memo-${k.sellerName}`}
                          type="text"
                          placeholder="Approve/reject memo commentary..."
                          value={kycFeedback[k.sellerName] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setKycFeedback(prev => ({ ...prev, [k.sellerName]: val }));
                          }}
                          className="bg-black/30 border border-gray-800 text-[11px] font-mono text-gray-200 p-1 w-full rounded focus:outline-none"
                        />
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          id={`reject-kyc-btn-${k.sellerName}`}
                          onClick={() => handleKycApprovals(k.sellerName, 'reject')}
                          className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold py-1.5 border border-red-500/25 rounded cursor-pointer transition-all uppercase text-[10px]"
                        >
                          Reject scan
                        </button>
                        <button
                          id={`approve-kyc-btn-${k.sellerName}`}
                          onClick={() => handleKycApprovals(k.sellerName, 'approve')}
                          className="flex-1 bg-[#2563eb] hover:bg-blue-600 text-white font-extrabold py-1.5 rounded cursor-pointer transition-all uppercase text-[10px]"
                        >
                          Approve ID
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-blue-500/5 text-blue-400 text-xs rounded border border-blue-500/10 leading-relaxed font-sans pt-4.5 mt-4">
              <span className="font-bold flex items-center gap-1 uppercase tracking-wider mb-1 text-[10px]">
                <Info className="w-4 h-4 text-blue-400" /> compliance engine instructions
              </span>
              Under G2G regulation frameworks, all merchants must present certified valid international documents to qualify for Diamond badge tiers, bypassing baseline daily withdrawal caps.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
