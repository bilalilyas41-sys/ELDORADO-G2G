/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserRole } from '../types.js';
import { Shield, Globe, Award, Database, RefreshCw, Layers } from 'lucide-react';

interface RoleHeaderProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  selectedCountry: string;
  onChangeCountry: (countryCode: string) => void;
  onResetDatabase: () => void;
  isResetting: boolean;
}

export const countries = [
  { code: 'US', name: 'United States (Stripe / Apple Pay prioritized)', flag: '🇺🇸', region: 'North America' },
  { code: 'DE', name: 'Germany (Stripe SEPA Ledger prioritized)', flag: '🇩🇪', region: 'Europe' },
  { code: 'BR', name: 'Brazil (Pix Framework prioritized)', flag: '🇧🇷', region: 'Latin America' },
  { code: 'KE', name: 'Kenya (Flutterwave / M-Pesa prioritized)', flag: '🇰🇪', region: 'Africa' },
  { code: 'VE', name: 'Venezuela (Cryptocurrency checkout priority)', flag: '🇻🇪', region: 'Unbanked / MENA / Alternative' },
];

export const RoleHeader: React.FC<RoleHeaderProps> = ({
  currentRole,
  onChangeRole,
  selectedCountry,
  onChangeCountry,
  onResetDatabase,
  isResetting,
}) => {
  const currentCountryObj = countries.find(c => c.code === selectedCountry) || countries[0];

  return (
    <div className="bg-[#121620] border-b border-amber-500/20 px-4 py-3 sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Brand & Platform Identity */}
        <div className="flex items-center gap-3">
          <div className="bg-[#e2a100] text-black font-display font-extrabold px-3 py-1.5 rounded text-sm italic tracking-widest shadow-md flex items-center gap-2">
            <Layers className="w-4 h-5 animate-pulse" />
            ELDORADO • G2G Hybrid
          </div>
          <span className="text-xs bg-amber-500/10 text-amber-500 font-mono py-1 px-2.5 rounded border border-amber-500/20 tracking-wider">
            13% Flat Fee Disruptive rate
          </span>
        </div>

        {/* Dynamic Sandbox Controls Switchboard */}
        <div className="flex flex-wrap items-center gap-3 md:gap-4 bg-[#1b2132] px-4 py-2 rounded-lg border border-gray-800">
          
          {/* Geo-IP Simulation Router */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-400 flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              Simulated IP:
            </span>
            <select
              id="geo-routing-select"
              value={selectedCountry}
              onChange={(e) => onChangeCountry(e.target.value)}
              className="bg-[#111522] text-xs text-gray-200 border border-gray-700 rounded px-2.5 py-1 focus:outline-none focus:border-amber-500/50 cursor-pointer font-medium"
            >
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="h-5 w-px bg-gray-800 hidden sm:block"></div>

          {/* Persona Role Switcher */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-gray-400 mr-1 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-[#e2a100]" />
              Actor Shell:
            </span>
            
            <button
              id="role-buyer-btn"
              onClick={() => onChangeRole('buyer')}
              className={`text-xs font-medium px-3 py-1 rounded transition-all duration-200 ${
                currentRole === 'buyer'
                  ? 'bg-amber-500 text-black shadow-md font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              Buyer Portal
            </button>
            
            <button
              id="role-seller-btn"
              onClick={() => onChangeRole('seller')}
              className={`text-xs font-medium px-3 py-1 rounded transition-all duration-200 ${
                currentRole === 'seller'
                  ? 'bg-amber-500 text-black shadow-md font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              Seller Console
            </button>
            
            <button
              id="role-admin-btn"
              onClick={() => onChangeRole('admin')}
              className={`text-xs font-medium px-3 py-1 rounded transition-all duration-200 ${
                currentRole === 'admin'
                  ? 'bg-[#ef4444] text-white shadow-md font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              Admin Master
            </button>
          </div>

          <div className="h-5 w-px bg-gray-800 hidden sm:block"></div>

          {/* Reset button to clear simulation changes */}
          <button
            id="reset-db-btn"
            onClick={onResetDatabase}
            disabled={isResetting}
            title="Reload initial pristine mock database"
            className="text-xs bg-[#121620] hover:bg-gray-800 text-gray-300 border border-gray-700 hover:border-gray-600 px-3 py-1 rounded transition-all duration-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isResetting ? 'animate-spin' : ''}`} />
            {isResetting ? 'Syncing...' : 'Reset'}
          </button>
        </div>

      </div>
    </div>
  );
};
