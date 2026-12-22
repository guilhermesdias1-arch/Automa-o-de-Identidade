import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { buildSentinelArmTemplate, SENTINEL_KQL_RULES } from '../data/sentinelData';
import { CodeBlock } from './CodeBlock';

export function SentinelSection() {
  const [query, setQuery] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<'Todas' | 'Alta' | 'Média'>('Todas');
  const [selectedRuleId, setSelectedRuleId] = useState<string>(SENTINEL_KQL_RULES[0].id);
  const [viewMode, setViewMode] = useState<'kql' | 'sample' | 'arm'>('kql');

  const filteredRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SENTINEL_KQL_RULES.filter((rule) => {
      const sevOk = severityFilter === 'Todas' || rule.severity === severityFilter;
      if (!sevOk) return false;
      if (!q) return true;
      return (
        rule.title.toLowerCase().includes(q) ||
        rule.code.toLowerCase().includes(q) ||
        rule.dataSources.some((ds) => ds.toLowerCase().includes(q)) ||
        rule.tactics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, severityFilter]);

  const selectedRule =
    filteredRules.find((r) => r.id === selectedRuleId) ??
    filteredRules[0] ??
    SENTINEL_KQL_RULES[0];

  const sampleColumns = selectedRule.sampleRows[0]
    ? Object.keys(selectedRule.sampleRows[0])
    : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-5 border-b border-[#E2E6EC]">
        <p className="text-xs text-[#64748B] mb-1">
          Entregável 04 · Microsoft Sentinel Analytics · Workspace law-iam-lab-01
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Regras KQL para detecção de abuso de identidade
        </h1>
        <p className="text-sm text-[#475569] mt-1.5 max-w-[70ch]">
          6 consultas analíticas cobrindo uso de Break-Glass, spray de senhas, alterações em grupos
          privilegiados, elevações PIM anômalas, registro de MFA sob risco e consentimento OAuth.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-[#EEF1F5] p-1 rounded-lg w-fit">
          {(['Todas', 'Alta', 'Média'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                severityFilter === sev
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Severidade: {sev}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por tática, tabela ou código..."
            aria-label="Filtrar regras KQL"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-2 focus:outline-offset-0 focus:outline-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Rules List + Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E6EC] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
            Catálogo ({filteredRules.length} regras)
          </div>
          <div className="divide-y divide-[#E2E6EC]">
            {filteredRules.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">
                Nenhuma regra encontrada para este filtro.
              </div>
            ) : (
              filteredRules.map((rule) => {
                const isSelected = rule.id === selectedRule.id;
                return (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => setSelectedRuleId(rule.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8] ${
                      isSelected ? 'bg-[#EFF6FF]/75' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                      <span className="text-[#475569] font-medium">{rule.code}</span>
                      <span
                        className={`font-sans font-semibold ${
                          rule.severity === 'Alta' ? 'text-[#B91C1C]' : 'text-[#B45309]'
                        }`}
                      >
                        {rule.severity}
                      </span>
                    </div>
                    <div className="text-[13.5px] font-semibold text-[#0F172A] leading-snug mt-1">
                      {rule.title}
                    </div>
                    <div className="text-xs text-[#64748B] mt-1.5">
                      {rule.dataSources.join(' · ')}
                      <span aria-hidden="true" className="mx-1.5">/</span>
                      <span className="font-mono">{rule.frequency}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-[#E2E6EC] rounded-lg p-6 space-y-4">
            <div className="pb-4 border-b border-[#E2E6EC] flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-[#64748B] tabular-nums">
                  {selectedRule.code} · Frequência {selectedRule.frequency} · Janela{' '}
                  {selectedRule.lookback} ·{' '}
                  <span
                    className={`font-sans font-semibold ${
                      selectedRule.severity === 'Alta' ? 'text-[#B91C1C]' : 'text-[#B45309]'
                    }`}
                  >
                    Severidade {selectedRule.severity}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-[#0F172A] mt-1">
                  {selectedRule.title}
                </h2>
              </div>

              <div className="flex items-center gap-1 bg-[#EEF1F5] p-1 rounded-lg shrink-0">
                {[
                  { id: 'kql', label: 'Consulta KQL' },
                  { id: 'sample', label: 'Saída LAB' },
                  { id: 'arm', label: 'Template ARM' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id as 'kql' | 'sample' | 'arm')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      viewMode === tab.id
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[13.5px] text-[#475569] leading-[1.6]">{selectedRule.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#F1F5F9] text-xs">
              <div>
                <div className="text-[#64748B]">Táticas associadas</div>
                <div className="text-[#0F172A] font-medium mt-1">
                  {selectedRule.tactics.join(' · ')}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Fontes de dados</div>
                <div className="font-mono text-[#0F172A] font-medium mt-1">
                  {selectedRule.dataSources.join(', ')}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#F1F5F9] text-xs">
              <div className="font-semibold text-[#0F172A]">Roteiro de triagem</div>
              <p className="text-[#475569] leading-[1.55] mt-1">{selectedRule.triageFocus}</p>
            </div>
          </div>

          {viewMode === 'kql' && (
            <CodeBlock
              title={`${selectedRule.code.toLowerCase()}.kql`}
              subtitle={`Microsoft Sentinel Scheduled Analytics Rule · ${selectedRule.dataSources.join(' + ')}`}
              code={selectedRule.kql}
              downloadName={`${selectedRule.code.toLowerCase()}.kql`}
              maxHeightClass="max-h-[340px]"
            />
          )}

          {viewMode === 'arm' && (
            <CodeBlock
              title={`${selectedRule.code.toLowerCase()}-sentinel-rule.json`}
              subtitle="Exportação declarativa ARM Template para deploy como código (IaC)"
              code={buildSentinelArmTemplate(selectedRule)}
              downloadName={`${selectedRule.code.toLowerCase()}-sentinel-rule.json`}
              maxHeightClass="max-h-[360px]"
            />
          )}

          {viewMode === 'sample' && (
            <div className="bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F4F6F9] border-b border-[#E2E6EC] text-xs text-[#475569]">
                Resultado sintético retornado pela consulta em ambiente de laboratório
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E6EC] bg-[#F8FAFC] text-xs font-mono font-semibold text-[#475569]">
                      {sampleColumns.map((col) => (
                        <th key={col} className="py-2.5 px-4 whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] font-mono text-xs text-[#0F172A]">
                    {selectedRule.sampleRows.map((row, idx) => (
                      <tr key={idx}>
                        {sampleColumns.map((col) => (
                          <td key={col} className="py-3 px-4 whitespace-nowrap tabular-nums">
                            {row[col]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
