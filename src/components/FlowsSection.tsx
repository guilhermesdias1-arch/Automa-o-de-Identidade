import { useEffect, useState } from 'react';
import { Check, ChevronRight, Download, Play, RotateCcw } from 'lucide-react';
import { FLOW_SCENARIOS, FLOW_SCRIPTS, type FlowScenario } from '../data/iamData';
import { CodeBlock } from './CodeBlock';

export function FlowsSection() {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(FLOW_SCENARIOS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [completedCount, setCompletedCount] = useState<number>(1);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [selectedScriptId, setSelectedScriptId] = useState<string>(FLOW_SCRIPTS[0].id);

  const scenario: FlowScenario =
    FLOW_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? FLOW_SCENARIOS[0];
  const currentStep = scenario.steps[activeStepIndex] ?? scenario.steps[0];
  const selectedScript =
    FLOW_SCRIPTS.find((s) => s.id === selectedScriptId) ?? FLOW_SCRIPTS[0];

  useEffect(() => {
    if (!isRunning) return;
    if (completedCount >= scenario.steps.length) {
      setIsRunning(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const nextIndex = completedCount;
      setCompletedCount((prev) => prev + 1);
      setActiveStepIndex(nextIndex);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isRunning, completedCount, scenario.steps.length]);

  const handleSelectScenario = (id: string) => {
    setSelectedScenarioId(id);
    setActiveStepIndex(0);
    setCompletedCount(1);
    setIsRunning(false);
    const target = FLOW_SCENARIOS.find((s) => s.id === id);
    if (target?.kind === 'offboarding') {
      setSelectedScriptId('offboarding-ps1');
    } else {
      setSelectedScriptId('onboarding-ps1');
    }
  };

  const handleRunSimulation = () => {
    if (completedCount >= scenario.steps.length) {
      setCompletedCount(1);
      setActiveStepIndex(0);
    }
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setActiveStepIndex(0);
    setCompletedCount(1);
  };

  const handleDownloadLogs = () => {
    const bundle = {
      environment: 'LAB-HIBRIDO',
      scenario: scenario.label,
      ticketId: scenario.ticketId,
      userPrincipalName: `${scenario.userId}@exemplo-lab.test`,
      executedSteps: scenario.steps.slice(0, completedCount).map((s) => s.logSample),
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${scenario.id}-audit-log.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalDurationSec = scenario.steps
    .slice(0, completedCount)
    .reduce((acc, s) => acc + s.durationSec, 0);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return mins > 0 ? `${mins}m ${String(rem).padStart(2, '0')}s` : `${rem}s`;
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E2E6EC]">
        <div>
          <p className="text-xs text-[#64748B] mb-1">
            Entregável 01 · PowerShell 7 + Microsoft Graph API + Trilha JSON
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Fluxos automatizados de onboarding e offboarding
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 max-w-[68ch]">
            Simule cada etapa do ciclo de vida com dados fictícios, valide os gates de aprovação e
            inspecione os runbooks prontos para execução com suporte a <span className="font-mono text-[#0F172A]">-WhatIf</span>.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
          <button
            type="button"
            onClick={handleRunSimulation}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            {isRunning
              ? 'Executando etapas...'
              : completedCount >= scenario.steps.length
                ? 'Executar novamente'
                : 'Executar simulação'}
          </button>
        </div>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-[#EEF1F5] p-1 rounded-lg w-fit">
        {FLOW_SCENARIOS.map((item) => {
          const isSelected = item.id === selectedScenarioId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectScenario(item.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                isSelected
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Context Metadata Row (unboxed, typographic separators) */}
      <div className="bg-white border border-[#E2E6EC] rounded-lg px-6 py-4 grid grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
        <div>
          <div className="text-[#64748B]">Identidade sintética</div>
          <div className="font-mono text-[#0F172A] font-medium mt-1">
            {scenario.userId}@exemplo-lab.test
          </div>
        </div>
        <div>
          <div className="text-[#64748B]">Ticket / Aprovador</div>
          <div className="font-mono text-[#0F172A] font-medium mt-1 tabular-nums">
            {scenario.ticketId} · {scenario.managerId}
          </div>
        </div>
        <div>
          <div className="text-[#64748B]">Departamento / Papel</div>
          <div className="text-[#0F172A] font-medium mt-1">
            {scenario.department} · {scenario.role}
          </div>
        </div>
        <div>
          <div className="text-[#64748B]">SKU / Tipo</div>
          <div className="font-mono text-[#0F172A] font-medium mt-1">
            {scenario.licenseSku} · {scenario.kind === 'onboarding' ? 'Admissão' : 'Revogação'}
          </div>
        </div>
        <div>
          <div className="text-[#64748B]">Tempo acumulado</div>
          <div className="font-mono text-[#1D4ED8] font-semibold mt-1 tabular-nums">
            {formatDuration(totalDurationSec)} ({completedCount}/{scenario.steps.length})
          </div>
        </div>
      </div>

      {/* Interactive Step Pipeline + Log Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E6EC] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0F172A]">Etapas da automação</h2>
            <span className="text-xs text-[#64748B] font-mono tabular-nums">
              {completedCount}/{scenario.steps.length} concluídas
            </span>
          </div>
          <div className="divide-y divide-[#E2E6EC]">
            {scenario.steps.map((step, index) => {
              const isCompleted = index < completedCount;
              const isActive = index === activeStepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    setActiveStepIndex(index);
                    if (index >= completedCount) {
                      setCompletedCount(index + 1);
                    }
                  }}
                  className={`w-full text-left px-5 py-3.5 flex items-start justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8] ${
                    isActive ? 'bg-[#EFF6FF]/70' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-mono font-semibold shrink-0 tabular-nums ${
                        isCompleted
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#F1F5F9] text-[#64748B]'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3 h-3" aria-hidden="true" /> : index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#0F172A] leading-snug">
                        {step.title}
                      </div>
                      <div className="text-xs text-[#64748B] mt-0.5">
                        {step.system}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="font-mono tabular-nums">{step.durationSec}s</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 mt-1 shrink-0 ${
                      isActive ? 'text-[#1D4ED8]' : 'text-[#94A3B8]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-[#E2E6EC] rounded-lg p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E2E6EC]">
              <div>
                <div className="text-xs text-[#1D4ED8] font-medium">
                  Etapa {activeStepIndex + 1} de {scenario.steps.length} · {currentStep.system}
                </div>
                <h3 className="text-base font-semibold text-[#0F172A] mt-0.5">
                  {currentStep.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleDownloadLogs}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Exportar logs JSON
              </button>
            </div>
            <p className="text-[13.5px] text-[#475569] leading-[1.6] mt-3">
              {currentStep.summary}
            </p>
            <div className="mt-3 pt-3 border-t border-[#F1F5F9] flex flex-wrap gap-x-6 gap-y-2 text-xs">
              <div>
                <span className="text-[#64748B]">Operação: </span>
                <span className="font-mono text-[#0F172A]">{currentStep.action}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Duração média: </span>
                <span className="font-mono text-[#0F172A] tabular-nums">
                  {currentStep.durationSec}s
                </span>
              </div>
            </div>
          </div>

          <CodeBlock
            title={`log-${currentStep.id}.json`}
            subtitle={`Evento estruturado enviado para law-iam-lab-01 · Tabela IAM_Lifecycle_CL`}
            code={JSON.stringify(currentStep.logSample, null, 2)}
            downloadName={`${scenario.id}-${currentStep.id}.json`}
            maxHeightClass="max-h-[290px]"
          />
        </div>
      </div>

      {/* Scripts Explorer */}
      <section className="space-y-4 pt-4 border-t border-[#E2E6EC]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Scripts PowerShell 7 e Microsoft Graph API
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Autenticação por identidade gerenciada, sem segredos em código e com domínios anonimizados
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-[#EEF1F5] p-1 rounded-lg">
            {FLOW_SCRIPTS.map((script) => (
              <button
                key={script.id}
                type="button"
                onClick={() => setSelectedScriptId(script.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                  script.id === selectedScriptId
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {script.filename}
              </button>
            ))}
          </div>
        </div>

        <CodeBlock
          title={selectedScript.filename}
          subtitle={selectedScript.description}
          code={selectedScript.code}
          downloadName={selectedScript.filename}
          maxHeightClass="max-h-[480px]"
        />
      </section>
    </div>
  );
}
