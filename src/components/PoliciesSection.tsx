import { useMemo, useState } from 'react';
import { Search, ShieldCheck, AlertTriangle } from 'lucide-react';
import {
  GOVERNANCE_POLICIES,
  type GovernancePolicy,
  type PolicyCategory,
} from '../data/governanceData';
import { CodeBlock } from './CodeBlock';

const CATEGORIES: Array<'Todas' | PolicyCategory> = [
  'Todas',
  'MFA',
  'Conditional Access',
  'PIM',
  'Revisões de Acesso',
  'Break-Glass',
];

function getStateClass(state: GovernancePolicy['state']) {
  if (state === 'Imposta' || state === 'Ativa') return 'text-[#15803D]';
  if (state === 'Somente Relatório') return 'text-[#B45309]';
  return 'text-[#B91C1C]';
}

export function PoliciesSection() {
  const [category, setCategory] = useState<'Todas' | PolicyCategory>('Todas');
  const [query, setQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(GOVERNANCE_POLICIES[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOVERNANCE_POLICIES.filter((p) => {
      const matchesCat = category === 'Todas' || p.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.targetScope.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const selectedPolicy =
    filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? GOVERNANCE_POLICIES[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-5 border-b border-[#E2E6EC]">
        <p className="text-xs text-[#64748B] mb-1">
          Entregável 02 · Controles Preventivos e Governança de Privilégios
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Políticas de MFA, Conditional Access, PIM e Break-Glass
        </h1>
        <p className="text-sm text-[#475569] mt-1.5 max-w-[70ch]">
          Baseline completa de acesso condicional, elevação Just-in-Time, revisões trimestrais de
          acesso e protocolo de emergência cloud-only com JSON exportável para Microsoft Graph API.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 bg-[#EEF1F5] p-1 rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                category === cat
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar política ou escopo..."
            aria-label="Buscar política ou escopo"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-2 focus:outline-offset-0 focus:outline-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Main Table + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E6EC] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                  <th className="py-3 px-4 whitespace-nowrap">Código</th>
                  <th className="py-3 px-4">Política</th>
                  <th className="py-3 px-4 whitespace-nowrap">Categoria</th>
                  <th className="py-3 px-4 whitespace-nowrap">Estado</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Revisão</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] text-[13px]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 px-4 text-center text-[#64748B]">
                      Nenhuma política corresponde ao filtro atual.
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => {
                            setCategory('Todas');
                            setQuery('');
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] rounded-md hover:bg-[#DBEAFE] cursor-pointer"
                        >
                          Limpar filtros
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((policy) => {
                    const isSelected = selectedPolicy.id === policy.id;
                    return (
                      <tr
                        key={policy.id}
                        onClick={() => setSelectedId(policy.id)}
                        className={`transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#EFF6FF]/70' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-xs font-medium text-[#0F172A] whitespace-nowrap tabular-nums">
                          {policy.code}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#0F172A] leading-snug">
                            {policy.name}
                          </div>
                          <div className="text-xs text-[#64748B] mt-0.5 truncate max-w-[34ch]">
                            {policy.targetScope}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#475569] whitespace-nowrap">
                          {policy.category}
                        </td>
                        <td
                          className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${getStateClass(
                            policy.state
                          )}`}
                        >
                          {policy.state}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#64748B] text-right whitespace-nowrap">
                          {policy.reviewCadence}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Policy Detail Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E2E6EC] rounded-lg p-5 space-y-4">
            <div className="pb-3 border-b border-[#E2E6EC]">
              <div className="text-xs text-[#64748B] font-mono tabular-nums">
                {selectedPolicy.code} · {selectedPolicy.category} ·{' '}
                <span className={getStateClass(selectedPolicy.state)}>{selectedPolicy.state}</span>
              </div>
              <h2 className="text-base font-semibold text-[#0F172A] mt-1">
                {selectedPolicy.name}
              </h2>
              <p className="text-[13px] text-[#475569] leading-[1.55] mt-1.5">
                {selectedPolicy.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs">
              <div>
                <div className="text-[#64748B]">Controle de concessão</div>
                <div className="text-[#0F172A] font-medium mt-0.5">
                  {selectedPolicy.grantControl}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Exclusões documentadas</div>
                <div className="font-mono text-[#0F172A] mt-0.5">{selectedPolicy.exclusions}</div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#F1F5F9]">
              <div className="text-xs font-semibold text-[#0F172A] mb-2">Condições principais</div>
              <ul className="space-y-1.5 text-xs text-[#475569]">
                {selectedPolicy.conditions.map((cond) => (
                  <li key={cond} className="leading-[1.5]">
                    · {cond}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-[#F1F5F9]">
              <div className="text-xs font-semibold text-[#0F172A] mb-1">Validação em LAB</div>
              <p className="text-xs text-[#475569] leading-[1.55]">{selectedPolicy.labTestPlan}</p>
            </div>
          </div>

          <CodeBlock
            title={`${selectedPolicy.code.toLowerCase()}-policy.json`}
            subtitle="Representação declarativa compatível com Microsoft Graph API"
            code={selectedPolicy.graphJson}
            downloadName={`${selectedPolicy.code.toLowerCase()}-policy.json`}
            maxHeightClass="max-h-[260px]"
          />
        </div>
      </div>

      {/* Break-Glass Operational Checklist */}
      <section className="bg-white border border-[#E2E6EC] rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E6EC]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#0F172A]">
              Protocolo operacional de contas Break-Glass
            </h2>
          </div>
          <span className="text-xs text-[#64748B] font-mono">
            bg-emergencia-01 / bg-emergencia-02 (cloud-only)
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-[13px]">
          <div>
            <div className="font-semibold text-[#0F172A] mb-1">01. Isolamento técnico</div>
            <p className="text-[#475569] leading-[1.6]">
              Identidades nativas <span className="font-mono text-xs">@exemplo-lab.onmicrosoft.com</span>{' '}
              sem sincronização com AD DS e excluídas explicitamente de Conditional Access para
              sobreviver a falhas de federação ou MFA.
            </p>
          </div>
          <div>
            <div className="font-semibold text-[#0F172A] mb-1">02. Custódia física</div>
            <p className="text-[#475569] leading-[1.6]">
              Duas chaves FIDO2 distintas armazenadas em cofres separados com acesso auditado e
              senha de recuperação dividida entre dois custodiantes.
            </p>
          </div>
          <div>
            <div className="font-semibold text-[#0F172A] mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
              03. Detecção e exercício
            </div>
            <p className="text-[#475569] leading-[1.6]">
              Qualquer login ou alteração gera alerta de severidade Alta no Sentinel (regra{' '}
              <span className="font-mono text-xs">DET-001</span>), com simulação semestral e
              rotação obrigatória pós-teste.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
