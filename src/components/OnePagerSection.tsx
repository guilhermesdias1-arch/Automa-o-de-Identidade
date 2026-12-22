import { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { COMPARISON_METRICS, LAB_METADATA } from '../data/iamData';

const CASE_MARKDOWN = `# Case IAM Híbrido — Automação e Governança (Active Directory + Entra ID)
> LAB / Portfólio Técnico · Domínios anonimizados: corp.exemplo-lab.internal / exemplo-lab.onmicrosoft.com / exemplo-lab.test · Nenhum dado real de usuário.

## 1. Problema
Processos manuais de onboarding e offboarding elevavam o tempo médio de entrega para 4h 20m, deixavam contas desligadas ativas por mais de 3 horas e geravam privilégios permanentes sem trilha de aprovação ou revisão periódica. A ausência de correlação entre AD DS e Entra ID dificultava a detecção rápida de abuso de identidade.

## 2. Arquitetura
Origem RH/ITSM (ticket + aprovação) → Orquestrador PowerShell 7 + Microsoft Graph API (Managed Identity, -WhatIf, logs JSON) → AD DS segmentado (Tier 0 / Tier 1 / Tier 2) → Entra Connect Sync (Delta) → Entra ID (MFA resistente a phishing, Conditional Access, PIM Just-in-Time, Access Reviews e 2 contas Break-Glass cloud-only) → Microsoft Sentinel (6 regras KQL analíticas sobre IAM_Lifecycle_CL, SigninLogs e AuditLogs).

## 3. Evidência
- Scripts: Invoke-HybridOnboarding.ps1, Invoke-HybridOffboarding.ps1, Send-ApprovalWebhook.ps1, Audit-PrivilegedGroups.ps1.
- Governança: 8 políticas declarativas em JSON compatível com Microsoft Graph API (CA-001..CA-004, PIM-001..PIM-002, AR-001, BG-001).
- Hardening: scanner semanal detectando drift em Domain Admins, ausência em Protected Users, SPNs com senha antiga e grupos sem managedBy.
- Detecção: 6 regras KQL (DET-001..DET-006) com exportação ARM Template e simulação de saída em LAB.

## 4. Métrica (LAB / Simulação)
- Tempo de provisionamento: -35% (de 4h 20m para 2h 48m médio em 60 ciclos simulados)
- Incidentes de identidade: -50% (de 18 para 9 ocorrências/trimestre)
- Tempo de offboarding: 4m 12s (de 3h 35m para revogação de sessão + bloqueio AD + limpeza de licenças)
- Contas órfãs em grupos privilegiados: de 11 achados para 0
`;

export function OnePagerSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(CASE_MARKDOWN);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CASE_MARKDOWN;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar (hidden on print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC]">
        <div>
          <p className="text-xs text-[#64748B]">
            Entregável 05 · Formato executivo pronto para apresentação ou exportação PDF A4
          </p>
          <h1 className="text-xl font-bold text-[#0F172A] mt-0.5">
            Case de 1 página: Problema → Arquitetura → Evidência → Métrica
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                Markdown copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copiar Markdown
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Imprimir / Salvar PDF
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <article className="print-only-full max-w-[960px] mx-auto bg-white border border-[#E2E6EC] rounded-lg p-8 md:p-10 space-y-6">
        {/* Document Header */}
        <header className="pb-5 border-b border-[#0F172A] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono text-[#64748B] tracking-wide">
              {LAB_METADATA.environment} · {LAB_METADATA.onPremDomain} · {LAB_METADATA.cloudTenant}
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] mt-1">
              Automação de Ciclo de Vida e Governança de Identidade Híbrida
            </h2>
          </div>
          <div className="text-left sm:text-right text-[11px] text-[#64748B] font-mono shrink-0">
            <div>AD DS + Entra ID + Sentinel</div>
            <div>Dados sintéticos · Sem PII</div>
          </div>
        </header>

        {/* 1. Problema */}
        <section className="print-break-inside-avoid grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-[#0F172A]">01. Problema</h3>
            <p className="text-[11px] text-[#64748B] mt-0.5">Diagnóstico inicial</p>
          </div>
          <div className="md:col-span-9 text-[13.5px] leading-[1.6] text-[#334155] space-y-2">
            <p>
              No cenário base de laboratório, provisionamento e desligamento manuais geravam fila
              média de 4h 20m para novas admissões e mantinham contas desligadas ativas por até
              3h 35m antes da revogação completa de sessões em nuvem.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs text-[#475569]">
              <div className="border border-[#E2E6EC] rounded p-3">
                <div className="font-semibold text-[#0F172A]">Privilégio excessivo</div>
                <p className="mt-0.5">
                  Atribuições permanentes e aninhamento não revisado em grupos Tier 0/1.
                </p>
              </div>
              <div className="border border-[#E2E6EC] rounded p-3">
                <div className="font-semibold text-[#0F172A]">Baixa rastreabilidade</div>
                <p className="mt-0.5">
                  Execuções avulsas sem aprovação estruturada ou log consolidado no SIEM.
                </p>
              </div>
              <div className="border border-[#E2E6EC] rounded p-3">
                <div className="font-semibold text-[#0F172A]">Risco de detecção tardia</div>
                <p className="mt-0.5">
                  Sem alertas dedicados para spray de senhas, PIM fora do horário ou Break-Glass.
                </p>
              </div>
            </div>
          </div>
        </section>

        <hr className="border-[#E2E6EC]" />

        {/* 2. Arquitetura */}
        <section className="print-break-inside-avoid grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-[#0F172A]">02. Arquitetura</h3>
            <p className="text-[11px] text-[#64748B] mt-0.5">Fluxo ponta a ponta</p>
          </div>
          <div className="md:col-span-9 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11px]">
              {[
                { step: '1. Gatilho', name: 'RH / ITSM', detail: 'Ticket + aprovação' },
                { step: '2. Orquestração', name: 'PowerShell 7', detail: 'Graph API + JSON' },
                { step: '3. On-Premises', name: 'AD DS Tiered', detail: 'OU 0/1/2 + RBAC' },
                { step: '4. Nuvem', name: 'Entra ID', detail: 'CA · PIM · MFA' },
                { step: '5. SIEM', name: 'Sentinel KQL', detail: '6 regras ativas' },
              ].map((block) => (
                <div
                  key={block.step}
                  className="bg-[#F8FAFC] border border-[#CBD5E1] rounded p-2.5"
                >
                  <div className="font-mono text-[10px] text-[#1D4ED8]">{block.step}</div>
                  <div className="font-semibold text-[#0F172A] mt-0.5">{block.name}</div>
                  <div className="text-[#64748B] mt-0.5">{block.detail}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#475569] leading-[1.55]">
              Autenticação via identidade gerenciada sem segredos em código, suporte a{' '}
              <span className="font-mono text-[#0F172A]">-WhatIf</span> para homologação,
              exclusão restrita às duas contas cloud-only{' '}
              <span className="font-mono text-[#0F172A]">bg-emergencia-01/02</span> e ingestão
              contínua de logs na tabela <span className="font-mono text-[#0F172A]">IAM_Lifecycle_CL</span>.
            </p>
          </div>
        </section>

        <hr className="border-[#E2E6EC]" />

        {/* 3. Evidência */}
        <section className="print-break-inside-avoid grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-[#0F172A]">03. Evidência</h3>
            <p className="text-[11px] text-[#64748B] mt-0.5">Artefatos entregues</p>
          </div>
          <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs text-[#334155]">
            <div className="border-b border-[#F1F5F9] pb-2">
              <div className="font-semibold text-[#0F172A]">Runbooks de ciclo de vida</div>
              <div className="font-mono text-[11px] text-[#64748B] mt-0.5">
                Invoke-HybridOnboarding.ps1 · Offboarding · Approval
              </div>
              <p className="mt-1 text-[#475569]">
                Validação de duplicidade, gate de aprovação, delta sync, licença e revogação de tokens.
              </p>
            </div>
            <div className="border-b border-[#F1F5F9] pb-2">
              <div className="font-semibold text-[#0F172A]">Políticas de governança</div>
              <div className="font-mono text-[11px] text-[#64748B] mt-0.5">
                8 definições JSON Graph API (CA, MFA, PIM, AR, BG)
              </div>
              <p className="mt-1 text-[#475569]">
                MFA resistente a phishing, bloqueio legado, elevação máxima de 2h em Tier 0 e revisões trimestrais.
              </p>
            </div>
            <div className="border-b border-[#F1F5F9] sm:border-b-0 pb-2 sm:pb-0">
              <div className="font-semibold text-[#0F172A]">Hardening automatizado</div>
              <div className="font-mono text-[11px] text-[#64748B] mt-0.5">
                Audit-PrivilegedGroups.ps1 · Modelo Tier 0/1/2
              </div>
              <p className="mt-1 text-[#475569]">
                Checagem de Domain Admins, Protected Users, contas com SPN/senha antiga e atributo managedBy.
              </p>
            </div>
            <div>
              <div className="font-semibold text-[#0F172A]">Detecção no Sentinel</div>
              <div className="font-mono text-[11px] text-[#64748B] mt-0.5">
                6 regras KQL (DET-001 a DET-006) + export ARM
              </div>
              <p className="mt-1 text-[#475569]">
                Alertas para Break-Glass, spray de senhas, drift de grupos, PIM fora do horário, MFA sob risco e OAuth.
              </p>
            </div>
          </div>
        </section>

        <hr className="border-[#E2E6EC]" />

        {/* 4. Métrica */}
        <section className="print-break-inside-avoid grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold text-[#0F172A]">04. Métrica</h3>
            <p className="text-[11px] text-[#64748B] mt-0.5">Impacto medido em LAB</p>
          </div>
          <div className="md:col-span-9">
            <div className="overflow-x-auto border border-[#E2E6EC] rounded-md">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E6EC] text-[#475569] font-semibold">
                    <th className="py-2.5 px-3">Indicador</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Antes</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Depois</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Variação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC]">
                  {COMPARISON_METRICS.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 px-3 font-medium text-[#0F172A]">{m.label}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#64748B] tabular-nums whitespace-nowrap">
                        {m.beforeDisplay}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {m.afterDisplay}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#15803D] tabular-nums whitespace-nowrap">
                        {m.deltaLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#64748B] mt-3 leading-[1.5]">
              Nota metodológica: todos os valores representam medições de portfólio/laboratório com
              identidades sintéticas e domínios anonimizados ({LAB_METADATA.onPremDomain} /{' '}
              {LAB_METADATA.upnSuffix}).
            </p>
          </div>
        </section>
      </article>
    </div>
  );
}
