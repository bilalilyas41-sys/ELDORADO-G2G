/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { UserRole, Listing, Order, Message, UserWallet, UserKYC, UserSecurity } from './types.js';
import { RoleHeader } from './components/RoleHeader.tsx';
import { BuyerDashboard } from './components/BuyerDashboard.tsx';
import { SellerDashboard } from './components/SellerDashboard.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { ShieldCheck, Layers, HelpCircle, Gamepad2, Info } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('buyer');
  const [selectedCountry, setSelectedCountry] = useState<string>('US'); // Simulated Geo-IP location

  // Server state buffers
  const [listings, setListings] = useState<Listing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [wallets, setWallets] = useState<Record<string, UserWallet>>({});
  const [kycStates, setKycStates] = useState<Record<string, UserKYC>>({});
  const [userSecurities, setUserSecurities] = useState<Record<string, UserSecurity>>({});

  // UI state controllers
  const [activeSellerIdentity, setActiveSellerIdentity] = useState<string>('EsportsMerc'); // Defaults to onboarding pending seller
  const [isResetting, setIsResetting] = useState(false);
  const [hasConnectionError, setHasConnectionError] = useState(false);

  // Synchronous State fetcher
  const fetchBackendState = async () => {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error('API server unreachable');
      const data = await res.json();
      setListings(data.listings);
      setOrders(data.orders);
      setChatMessages(data.chatMessages);
      setWallets(data.wallets);
      setKycStates(data.kycStates);
      setUserSecurities(data.userSecurities);
      setHasConnectionError(false);
    } catch (err) {
      console.error('State retrieval cycle error:', err);
      setHasConnectionError(true);
    }
  };

  // Poll state every 4 seconds to maintain real-time responsiveness inside sandbox switches
  useEffect(() => {
    fetchBackendState();
    const interval = setInterval(fetchBackendState, 4000);
    return () => clearInterval(interval);
  }, []);

  // Database sandbox reset
  const handleResetDatabase = async () => {
    setIsResetting(true);
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      const parsed = await res.json();
      console.log('Database snapshot loaded:', parsed.message);
      await fetchBackendState();
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  // Submit Listing Form Action
  const handleListProduct = async (form: Partial<Listing>) => {
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, sellerName: activeSellerIdentity })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Checkout initiating Escrow orders
  const handleInitiateCheckout = async (listingId: string, quantity: number, paymentMethod: string) => {
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId,
          quantity,
          ipCountry: selectedCountry,
          paymentMethod,
          buyerName: 'CyberSamurai'
        })
      });
      if (res.ok) {
        await fetchBackendState();
        // Automatically switch buyer view to the newly generated order in the Escrow Resolution chat panel
        setCurrentRole('buyer');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Marks order as complete/released
  const handleConfirmOrder = async (orderId: string) => {
    try {
      const res = await fetch('/api/orders/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Seller marks order package as delivered
  const handleDeliverOrder = async (orderId: string, proofType: string, proofContent: string) => {
    try {
      const res = await fetch('/api/orders/deliver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, proofType, proofContent })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Dispute lock engagement
  const handleOpenDispute = async (orderId: string, disputeNotes: string) => {
    try {
      const res = await fetch('/api/orders/dispute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          disputeNotes,
          disputeOpenedBy: currentRole === 'seller' ? 'seller' : 'buyer'
        })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin adjudication resolution
  const handleAdjudicateOrder = async (orderId: string, decision: 'refund_buyer' | 'release_seller', adminNotes: string) => {
    try {
      const res = await fetch('/api/orders/adjudicate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, decision, adminNotes })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Outbound financial payout requests
  const handleProcessWithdrawal = async (amount: number, method: string, address: string, pin2FA: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/wallets/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerName: activeSellerIdentity, amount, payoutMethod: method, payoutAddress: address, pin2FA })
      });
      if (res.ok) {
        await fetchBackendState();
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Submit KYC document files
  const handleSubmitKYC = async (form: { documentType: string; documentNumber: string }) => {
    try {
      const res = await fetch('/api/kyc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerName: activeSellerIdentity, ...form })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin approves/rejects KYC on compliance panels
  const handleVerifyKYC = async (sellerName: string, action: 'approve' | 'reject', notes: string) => {
    try {
      const res = await fetch('/api/kyc/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerName, action, notes })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Setup/toggle 2FA controls
  const handleToggle2FA = async (enable: boolean) => {
    try {
      const res = await fetch('/api/2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerName: activeSellerIdentity, enable })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Send messaging text channels
  const handleSendMessage = async (orderId: string, text: string) => {
    try {
      const senderName = currentRole === 'admin' 
        ? 'MASTER-JUDGE' 
        : currentRole === 'seller' ? activeSellerIdentity : 'CyberSamurai';

      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, senderRole: currentRole, senderName, text })
      });
      if (res.ok) {
        await fetchBackendState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle default profile values
  const currentSellerWallet = wallets[activeSellerIdentity] || { pendingBalance: 0, availableBalance: 0, totalWithdrawn: 0, history: [] };
  const currentSellerKYC = kycStates[activeSellerIdentity] || { status: 'unverified' };
  const currentSellerSecurity = userSecurities[activeSellerIdentity] || { twoFAEnabled: false, backupCodes: [] };

  return (
    <div className="min-h-screen bg-[#0c0f16] flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      
      {/* Switchboard Controller Navigation System */}
      <RoleHeader
        currentRole={currentRole}
        onChangeRole={setCurrentRole}
        selectedCountry={selectedCountry}
        onChangeCountry={setSelectedCountry}
        onResetDatabase={handleResetDatabase}
        isResetting={isResetting}
      />

      {/* Network offline indicator wrapper banner */}
      {hasConnectionError && (
        <div className="bg-red-500 text-white text-xs font-mono py-2 text-center select-none animate-pulse">
          ⚠️ Connection state: Backend dev-server is starting or currently offline. Re-verifying sockets sync...
        </div>
      )}

      {/* Main Dynamic Workspace Panel Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Buyer Section */}
        {currentRole === 'buyer' && (
          <BuyerDashboard
            listings={listings}
            orders={orders.filter(o => o.buyerId === 'usr-buyer-alpha')}
            chatMessages={chatMessages}
            selectedCountry={selectedCountry}
            onInitiateCheckout={handleInitiateCheckout}
            onConfirmOrder={handleConfirmOrder}
            onOpenDispute={handleOpenDispute}
            onSendMessage={handleSendMessage}
          />
        )}

        {/* Seller Section */}
        {currentRole === 'seller' && (
          <div className="space-y-6">
            
            {/* Merchant selection toolbar */}
            <div className="bg-[#121620] p-4 rounded-xl border border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest block font-bold">
                  Simulated Seller Profile Account:
                </span>
                <span className="text-xs text-gray-400">
                  Observe and test verification rules, payouts, list fees, and dispute mediation logs.
                </span>
              </div>
              
              <div className="flex gap-2">
                {Object.keys(wallets).map(name => {
                  const verified = kycStates[name]?.status === 'verified';
                  const active = activeSellerIdentity === name;

                  return (
                    <button
                      key={name}
                      onClick={() => setActiveSellerIdentity(name)}
                      className={`text-xs px-3 py-1.5 rounded transition bg-[#1b2132] capitalize border font-medium ${
                        active 
                          ? 'border-amber-500 text-amber-500 bg-amber-500/5' 
                          : 'border-transparent text-gray-400 hover:text-white'
                      }`}
                    >
                      {name} {verified ? '⭐' : '📋'}
                    </button>
                  );
                })}
              </div>
            </div>

            <SellerDashboard
              listings={listings.filter(l => l.sellerName === activeSellerIdentity)}
              orders={orders.filter(o => o.sellerId === activeSellerIdentity)}
              chatMessages={chatMessages}
              sellerName={activeSellerIdentity}
              wallet={currentSellerWallet}
              kyc={currentSellerKYC}
              security={currentSellerSecurity}
              onListProduct={handleListProduct}
              onSubmitKYC={handleSubmitKYC}
              onDeliverOrder={handleDeliverOrder}
              onSendMessage={handleSendMessage}
              onToggle2FA={handleToggle2FA}
              onProcessWithdrawal={handleProcessWithdrawal}
            />
          </div>
        )}

        {/* Admin section */}
        {currentRole === 'admin' && (
          <AdminDashboard
            listings={listings}
            orders={orders}
            chatMessages={chatMessages}
            kycStates={kycStates}
            onVerifyKYC={handleVerifyKYC}
            onAdjudicateOrder={handleAdjudicateOrder}
            onResetDatabase={handleResetDatabase}
          />
        )}

      </main>

      {/* Decorative Brand footer */}
      <footer className="bg-[#090b10] border-t border-gray-900 py-6 text-center text-xs text-gray-500 space-y-1 mt-12 shrink-0">
        <div>© 2026 Eldorado - G2G Hybrid Gaming Asset Escrow Systems. Global billing APMs.</div>
        <div className="font-mono text-[10px] text-gray-650 uppercase">
          Flat 13% commission model active • TRC-20 NOWPayments • Wise settlement ledger routing
        </div>
      </footer>

    </div>
  );
}
