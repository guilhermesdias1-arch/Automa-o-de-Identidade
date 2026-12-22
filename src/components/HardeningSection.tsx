import { useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import {
  HARDENING_SCRIPT,
  INITIAL_HARDENING_FINDINGS,
  TIER_DEFINITIONS,
  type HardeningFinding,
} from '../data/governanceData';
import { CodeBlock } from './CodeBlock';

interface RemediationLog {
  id: string;
  timestamp: string;
  asset: string;
  action: string;
}

export function HardeningSection() {
  const [findings, setFindings] = useState<HardeningFinding[]>(INITIAL_HARDENING_FINDINGS);
  const [tierFilter, setTierFilter] = useState<'Todos' | 'Tier 0' | 'Tier 1' | 'Tier 2'>('Todos');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Pendente' | 'Remediado'>('Todos');
  const [logs, setLogs] = useState<RemediationLog[]>([]);

  const filtered = useMemo(() => {
    return findings.filter((item) => {
      const tierOk = tierFilter === 'Todos' || item.tier === tierFilter;
      const statusOk = statusFilter === 'Todos' || item.status === statusFilter;
      return tierOk && statusOk;
    });
  }, [findings, tierFilter, statusFilter]);

  const pendingCount = findings.filter((f) => f.status === 'Pendente').length;
  const remediatedCount = findings.filter((f) => f.status === 'Remediado').length;

  const handleRemediate = (finding: HardeningFinding) => {
    if (finding.status === 'Remediado') return;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    setFindings((prev) =>
      prev.map((item) =>
        item.id === finding.id ? { ...item, status: 'Remediado', lastChecked: now } : item
      )
    );
    setLogs((prev) => [
      {
        id: `${finding.id}-${Date.now()}`,
        timestamp: now,
        asset: finding.asset,
        action: finding.recommendation,
      },
      ...prev,
    ]);
  };

  const handleRemediateAll = () => {
    const targets = findings.filter((f) => f.status === 'Pendente');
    if (targets.length === 0) return;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    setFindings((prev) =>
      prev.map((item) =>
        item.status === 'Pendente' ? { ...item, status: 'Remediado', lastChecked: now } : item
      )
    );
    setLogs((prev) => [
      ...targets.map((t) => ({
        id: `${t.id}-${Date.now()}`,
        timestamp: now,
        asset: t.asset,
        action: t.recommendation,
      })),
      ...prev,
    ]);
  };

  const handleReset = () => {
    setFindings(INITIAL_HARDENING_FINDINGS);
    setLogs([]);
  };

  const severityColor = (sev: HardeningFinding['severity']) => {
    if (sev === 'Crítica') return 'text-[#B91C1C]';
    if (sev === 'Alta') return 'text-[#B45309]';
    return 'text-[#475569]';
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E2E6EC]">
        <div>
          <p className="text-xs text-[#64748B] mb-1">
            Entregável 03 · Modelo Tier 0 / 1 / 2 e Auditoria Contínua
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Automação de hardening de grupos e contas privilegiadas
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 max-w-[70ch]">
            Separação administrativa em camadas no domínio <span className="font-mono text-[#0F172A]">corp.exemplo-lab.internal</span> com
            scanner semanal de desvio (aninhamento inesperado, Protected Users, SPNs antigos e grupos sem proprietário).
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Resetar achados
          </button>
          <button
            type="button"
            onClick={handleRemediateAll}
            disabled={pendingCount === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Remediar pendentes ({pendingCount})
          </button>
        </div>
      </div>

      {/* Tiered Admin Model 3-column hairline grid */}
      <section className="bg-white border border-[#E2E6EC] rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E6EC]">
          {TIER_DEFINITIONS.map((tier) => (
            <div key={tier.tier} className="p-6 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#1D4ED8]">{tier.tier}</span>
                <span className="text-[11px] font-mono text-[#64748B]">{tier.namingRule}</span>
              </div>
              <h2 className="text-base font-semibold text-[#0F172A]">{tier.title}</h2>
              <p className="text-xs text-[#475569] leading-[1.55]">{tier.scope}</p>
              <ul className="pt-2 border-t border-[#F1F5F9] space-y-1.5 text-xs text-[#334155]">
                {tier.controls.map((c) => (
                  <li key={c} className="leading-[1.5]">
                    · {c}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Drift Audit Table */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Achados simulados de auditoria
            </h2>
            <span className="text-xs text-[#64748B] font-mono tabular-nums">
              {pendingCount} pendentes · {remediatedCount} remediados
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-[#EEF1F5] p-1 rounded-lg">
              {(['Todos', 'Tier 0', 'Tier 1', 'Tier 2'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tierFilter === tier
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 bg-[#EEF1F5] p-1 rounded-lg">
              {(['Todos', 'Pendente', 'Remediado'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E6EC] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                  <th className="py-3 px-4 whitespace-nowrap">Tier</th>
                  <th className="py-3 px-4 whitespace-nowrap">Ativo anonimizado</th>
                  <th className="py-3 px-4">Desvio detectado e correção</th>
                  <th className="py-3 px-4 whitespace-nowrap">Severidade</th>
                  <th className="py-3 px-4 whitespace-nowrap">Estado</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] text-[13px]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-[#64748B]">
                      Nenhum achado para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-[#0F172A] whitespace-nowrap">
                        {item.tier}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs font-medium text-[#0F172A]">
                          {item.asset}
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">{item.assetType}</div>
                      </td>
                      <td className="py-3.5 px-4 min-w-[260px]">
                        <div className="text-[#0F172A] leading-snug">{item.issue}</div>
                        <div className="text-xs text-[#64748B] mt-1">{item.recommendation}</div>
                      </td>
                      <td
                        className={`py-3.5 px-4 text-xs font-semibold whitespace-nowrap ${severityColor(
                          item.severity
                        )}`}
                      >
                        {item.severity}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-xs font-medium whitespace-nowrap ${
                          item.status === 'Remediado' ? 'text-[#15803D]' : 'text-[#B45309]'
                        }`}
                      >
                        {item.status}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {item.status === 'Pendente' ? (
                          <button
                            type="button"
                            onClick={() => handleRemediate(item)}
                            className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md hover:bg-[#DBEAFE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                          >
                            Aplicar correção
                          </button>
                        ) : (
                          <span className="text-xs font-mono text-[#64748B] tabular-nums">
                            {item.lastChecked}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Simulated Remediation Log */}
        {logs.length > 0 && (
          <div className="bg-[#F8FAFC] border border-[#E2E6EC] rounded-lg p-4">
            <div className="text-xs font-semibold text-[#0F172A] mb-2">
              Registro de remediações simuladas nesta sessão
            </div>
            <div className="space-y-1.5 font-mono text-xs text-[#334155]">
              {logs.map((entry) => (
                <div key={entry.id} className="flex flex-wrap gap-x-3 tabular-nums">
                  <span className="text-[#64748B]">{entry.timestamp}</span>
                  <span className="text-[#15803D] font-semibold">REMEDIADO</span>
                  <span className="text-[#0F172A]">{entry.asset}</span>
                  <span className="font-sans text-[#475569]">— {entry.action}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Hardening Script */}
      <section className="space-y-3 pt-4 border-t border-[#E2E6EC]">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Script de auditoria e proteção de contas privilegiadas
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Executado semanalmente via tarefa agendada em servidor de gerenciamento Tier 0 com relatório JSON para o Sentinel
          </p>
        </div>
        <CodeBlock
          title="Audit-PrivilegedGroups.ps1"
          subtitle="Domain Admins drift · Protected Users · SPN/Kerberoasting · managedBy"
          code={HARDENING_SCRIPT}
          downloadName="Audit-PrivilegedGroups.ps1"
          maxHeightClass="max-h-[440px]"
        />
      </section>
    </div>
  );
}
