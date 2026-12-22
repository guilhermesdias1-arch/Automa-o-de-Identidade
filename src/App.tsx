/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { FlowsSection } from './components/FlowsSection';
import { HardeningSection } from './components/HardeningSection';
import { OnePagerSection } from './components/OnePagerSection';
import { OverviewSection } from './components/OverviewSection';
import { PoliciesSection } from './components/PoliciesSection';
import { SentinelSection } from './components/SentinelSection';
import { LAB_METADATA } from './data/iamData';

type NavTab = 'overview' | 'flows' | 'policies' | 'hardening' | 'sentinel' | 'case';

const NAV_LINKS: Array<{ id: Exclude<NavTab, 'case'>; label: string }> = [
  { id: 'overview', label: 'Resumo' },
  { id: 'flows', label: 'Fluxos' },
  { id: 'policies', label: 'Políticas' },
  { id: 'hardening', label: 'Hardening' },
  { id: 'sentinel', label: 'Sentinel KQL' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      {/* 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#E2E6EC]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="text-[17px] font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            IAM Lab Híbrido
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavigate(link.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] ${
                    isActive
                      ? 'text-[#0F172A] border-[#1D4ED8]'
                      : 'text-[#64748B] border-transparent hover:text-[#0F172A]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => handleNavigate('case')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              activeTab === 'case'
                ? 'bg-[#0F172A] text-white'
                : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
            }`}
          >
            Case 1 Página
          </button>
        </div>

        {/* Mobile navigation row (keeps total header compact on small viewports) */}
        <nav
          aria-label="Navegação móvel"
          className="md:hidden border-t border-[#F1F5F9] overflow-x-auto"
        >
          <div className="px-4 flex items-center gap-5 h-10 text-xs font-medium">
            {NAV_LINKS.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavigate(link.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-[#0F172A] border-[#1D4ED8]'
                      : 'text-[#64748B] border-transparent'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-8 md:py-10">
        {activeTab === 'overview' && <OverviewSection onNavigate={handleNavigate} />}
        {activeTab === 'flows' && <FlowsSection />}
        {activeTab === 'policies' && <PoliciesSection />}
        {activeTab === 'hardening' && <HardeningSection />}
        {activeTab === 'sentinel' && <SentinelSection />}
        {activeTab === 'case' && <OnePagerSection />}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-[#E2E6EC] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#64748B]">
          <div>
            {LAB_METADATA.environment} · {LAB_METADATA.editionNote}
          </div>
          <div className="font-mono">
            {LAB_METADATA.onPremDomain} / {LAB_METADATA.cloudTenant}
          </div>
        </div>
      </footer>
    </div>
  );
}
