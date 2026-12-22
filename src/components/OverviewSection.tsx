import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  ARCHITECTURE_NODES,
  COMPARISON_METRICS,
  HERO_METRICS,
  LAB_METADATA,
} from '../data/iamData';

type NavTab = 'overview' | 'flows' | 'policies' | 'hardening' | 'sentinel' | 'case';

interface OverviewSectionProps {
  onNavigate: (tab: NavTab) => void;
}

export function OverviewSection({ onNavigate }: OverviewSectionProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('orchestrator');
  const selectedNode =
    ARCHITECTURE_NODES.find((node) => node.id === selectedNodeId) ?? ARCHITECTURE_NODES[0];

  return (
    <div className="space-y-12">
      {/* Split Hero: Left Copy + Right Interactive Architecture Map */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between py-2">
          <div>
            <p className="text-xs text-[#64748B] tracking-wide mb-4">
              {LAB_METADATA.environment}
              <span aria-hidden="true" className="mx-2 text-[#CBD5E1]">·</span>
              {LAB_METADATA.cloudTenant}
            </p>
            <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-tight text-[#0F172A] text-balance">
              Automação e governança de identidade híbrida
            </h1>
            <p className="mt-5 text-[15.5px] leading-[1.65] text-[#475569] max-w-[54ch]">
              Arquitetura de laboratório integrando Active Directory DS, Entra Connect Sync, Microsoft
              Graph API, PIM Just-in-Time e Microsoft Sentinel para reduzir tempo operacional e
              eliminar privilégios permanentes.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('case')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                Abrir Case de 1 Página
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('flows')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F4F6F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                Simular Onboarding
              </button>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#E2E6EC] text-xs text-[#64748B] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono">
            <span>{LAB_METADATA.onPremDomain}</span>
            <span aria-hidden="true" className="text-[#CBD5E1]">/</span>
            <span>{LAB_METADATA.siemWorkspace}</span>
            <span aria-hidden="true" className="text-[#CBD5E1]">/</span>
            <span className="font-sans">Dados sintéticos</span>
          </div>
        </div>

        {/* Right Interactive SVG Architecture Diagram */}
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E6EC]">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Arquitetura de referência em 5 camadas
            </h2>
            <span className="text-xs text-[#64748B]">Selecione um bloco para inspecionar</span>
          </div>

          <div className="my-5 overflow-x-auto">
            <svg
              viewBox="0 0 760 220"
              className="w-full min-w-[600px] h-auto"
              role="img"
              aria-label="Diagrama da arquitetura híbrida de identidade entre RH, Orquestrador PowerShell, AD DS, Entra ID e Microsoft Sentinel"
            >
              {/* Connecting lines */}
              <line x1="128" y1="74" x2="162" y2="74" stroke="#94A3B8" strokeWidth="1.5" />
              <polygon points="162,74 154,69 154,79" fill="#94A3B8" />

              <line x1="292" y1="74" x2="326" y2="74" stroke="#94A3B8" strokeWidth="1.5" />
              <polygon points="326,74 318,69 318,79" fill="#94A3B8" />

              <line x1="456" y1="74" x2="490" y2="74" stroke="#94A3B8" strokeWidth="1.5" />
              <polygon points="490,74 482,69 482,79" fill="#94A3B8" />

              <line x1="620" y1="74" x2="654" y2="74" stroke="#94A3B8" strokeWidth="1.5" />
              <polygon points="654,74 646,69 646,79" fill="#94A3B8" />

              {/* Audit return path below */}
              <path
                d="M 227 124 L 227 174 L 690 174 L 690 124"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <polygon points="690,124 685,132 695,132" fill="#94A3B8" />
              <rect x="345" y="162" width="225" height="24" rx="4" fill="#F4F6F9" stroke="#E2E6EC" />
              <text
                x="457.5"
                y="178"
                textAnchor="middle"
                fill="#475569"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                IAM_Lifecycle_CL + SigninLogs
              </text>

              {/* Layer label row */}
              {[
                { id: 'hr', x: 8, title: 'Origem RH', sub: 'ITSM + Webhook' },
                { id: 'orchestrator', x: 162, title: 'PowerShell', sub: 'Graph API + Logs' },
                { id: 'adds', x: 326, title: 'AD DS Tiered', sub: 'On-Premises' },
                { id: 'entra', x: 490, title: 'Entra ID', sub: 'CA · PIM · MFA' },
                { id: 'sentinel', x: 644, title: 'Sentinel', sub: 'Regras KQL' },
              ].map((item) => {
                const isSelected = selectedNodeId === item.id;
                const width = item.id === 'hr' ? 120 : item.id === 'sentinel' ? 108 : 130;
                return (
                  <g
                    key={item.id}
                    onClick={() => setSelectedNodeId(item.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodeId(item.id);
                      }
                    }}
                  >
                    <rect
                      x={item.x}
                      y={24}
                      width={width}
                      height={100}
                      rx="6"
                      fill={isSelected ? '#EFF6FF' : '#F8FAFC'}
                      stroke={isSelected ? '#1D4ED8' : '#CBD5E1'}
                      strokeWidth={isSelected ? '2' : '1'}
                    />
                    <text
                      x={item.x + width / 2}
                      y={64}
                      textAnchor="middle"
                      fill={isSelected ? '#1E3A8A' : '#0F172A'}
                      fontSize="13"
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {item.title}
                    </text>
                    <text
                      x={item.x + width / 2}
                      y={86}
                      textAnchor="middle"
                      fill={isSelected ? '#1D4ED8' : '#64748B'}
                      fontSize="10.5"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {item.sub}
                    </text>
                  </g>
                );
              })}

              <text x="12" y="208" fill="#64748B" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
                Fluxo primário: aprovação obrigatória → provisionamento / revogação → sincronização delta → detecção contínua
              </text>
            </svg>
          </div>

          {/* Selected Node Detail Panel */}
          <div className="pt-4 border-t border-[#E2E6EC] grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-7">
              <div className="text-xs text-[#1D4ED8] font-medium">{selectedNode.layer}</div>
              <h3 className="text-[15px] font-semibold text-[#0F172A] mt-0.5">
                {selectedNode.label}
              </h3>
              <p className="text-[13.5px] text-[#475569] leading-[1.55] mt-1.5">
                {selectedNode.summary}
              </p>
            </div>
            <div className="md:col-span-5 flex flex-col justify-between gap-3">
              <ul className="space-y-1.5 text-xs text-[#334155]">
                {selectedNode.controls.map((control) => (
                  <li key={control} className="leading-[1.45]">
                    · {control}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onNavigate(selectedNode.targetTab)}
                className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                Ver artefato: {selectedNode.artifact}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Metric Strip */}
      <section aria-label="Principais indicadores do laboratório" className="bg-white border border-[#E2E6EC] rounded-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6EC]">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="p-6">
              <div className="text-[clamp(1.75rem,2.4vw,2.25rem)] font-bold tracking-tight text-[#0F172A] tabular-nums font-mono">
                {metric.value}
              </div>
              <div className="mt-1.5 text-sm font-semibold text-[#0F172A]">{metric.label}</div>
              <div className="mt-1 text-xs text-[#64748B] leading-[1.45]">{metric.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Before vs After Comparison & Deliverable Proof Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-lg p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E2E6EC]">
            <div>
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Comparativo operacional: manual vs automação híbrida
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                Resultados de bancada sintética (60 ciclos de provisionamento e 40 desligamentos simulados)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-[#CBD5E1] rounded-[2px]" aria-hidden="true" />
                Antes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-[#1D4ED8] rounded-[2px]" aria-hidden="true" />
                Depois
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {COMPARISON_METRICS.map((item) => {
              const afterWidth = Math.max(4, Math.round((item.after / item.before) * 100));
              return (
                <div key={item.id} className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#0F172A]">{item.label}</span>
                    <span className="text-xs font-medium text-[#15803D] font-mono tabular-nums">
                      {item.deltaLabel}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <div className="w-full h-2.5 bg-[#F1F5F9] rounded-[2px] overflow-hidden">
                        <div className="h-full bg-[#CBD5E1] rounded-[2px]" style={{ width: '100%' }} />
                      </div>
                      <span className="w-20 text-right text-xs font-mono text-[#64748B] tabular-nums shrink-0">
                        {item.beforeDisplay}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-full h-2.5 bg-[#F1F5F9] rounded-[2px] overflow-hidden">
                        <div
                          className="h-full bg-[#1D4ED8] rounded-[2px]"
                          style={{ width: `${afterWidth}%` }}
                        />
                      </div>
                      <span className="w-20 text-right text-xs font-mono font-semibold text-[#0F172A] tabular-nums shrink-0">
                        {item.afterDisplay}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#64748B]">{item.context}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Deliverable Navigation Summary */}
        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E6EC]">
            <h2 className="text-lg font-semibold text-[#0F172A]">Entregáveis do case</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Artefatos técnicos anonimizados prontos para inspeção e download
            </p>
          </div>
          <div className="divide-y divide-[#E2E6EC]">
            {[
              {
                index: '01.',
                title: 'Fluxos PowerShell e Graph API',
                detail: 'Onboarding, offboarding, aprovação ITSM e trilha JSON.',
                tab: 'flows' as NavTab,
              },
              {
                index: '02.',
                title: 'MFA, CA, PIM e Break-Glass',
                detail: '8 políticas com JSON Graph API e plano de teste em LAB.',
                tab: 'policies' as NavTab,
              },
              {
                index: '03.',
                title: 'Hardening de contas privilegiadas',
                detail: 'Modelo Tier 0/1/2, scanner de desvio e script de correção.',
                tab: 'hardening' as NavTab,
              },
              {
                index: '04.',
                title: 'Detecção KQL no Sentinel',
                detail: '6 regras analíticas com resultado simulado e exportação ARM.',
                tab: 'sentinel' as NavTab,
              },
              {
                index: '05.',
                title: 'Case executivo de 1 página',
                detail: 'Problema → Arquitetura → Evidência → Métrica (pronto para PDF).',
                tab: 'case' as NavTab,
              },
            ].map((row) => (
              <button
                key={row.tab}
                type="button"
                onClick={() => onNavigate(row.tab)}
                className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8]"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#0F172A]">
                    <span className="font-mono text-[#64748B] mr-2 tabular-nums">{row.index}</span>
                    {row.title}
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">{row.detail}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
