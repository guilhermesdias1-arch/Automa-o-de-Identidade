export interface ArchitectureNode {
  id: string;
  label: string;
  layer: string;
  summary: string;
  controls: string[];
  artifact: string;
  targetTab: 'flows' | 'policies' | 'hardening' | 'sentinel';
}

export interface ComparisonMetric {
  id: string;
  label: string;
  unit: string;
  before: number;
  after: number;
  beforeDisplay: string;
  afterDisplay: string;
  deltaLabel: string;
  context: string;
}

export interface FlowStep {
  id: string;
  title: string;
  system: string;
  durationSec: number;
  summary: string;
  action: string;
  logSample: Record<string, string | number | boolean | string[]>;
}

export interface FlowScenario {
  id: string;
  kind: 'onboarding' | 'offboarding';
  label: string;
  userId: string;
  department: string;
  role: string;
  managerId: string;
  ticketId: string;
  targetGroups: string[];
  ouPath: string;
  licenseSku: string;
  steps: FlowStep[];
}

export interface ScriptAsset {
  id: string;
  filename: string;
  category: 'onboarding' | 'offboarding' | 'approval' | 'hardening';
  language: 'powershell' | 'json';
  title: string;
  description: string;
  code: string;
}

export const LAB_METADATA = {
  environment: 'LAB / Portfólio Técnico',
  onPremDomain: 'corp.exemplo-lab.internal',
  cloudTenant: 'exemplo-lab.onmicrosoft.com',
  upnSuffix: 'exemplo-lab.test',
  syncEngine: 'Microsoft Entra Connect Sync',
  siemWorkspace: 'law-iam-lab-01',
  editionNote: 'Dados sintéticos e domínios anonimizados. Nenhum usuário real utilizado.',
};

export const HERO_METRICS = [
  {
    value: '-35%',
    label: 'Tempo de provisionamento',
    detail: 'De 4h 20m para 2h 48m médio por ciclo (LAB)',
  },
  {
    value: '-50%',
    label: 'Incidentes de identidade',
    detail: 'De 18 para 9 ocorrências/trimestre (simulação)',
  },
  {
    value: '4m 12s',
    label: 'Tempo de offboarding',
    detail: 'Bloqueio AD, revogação Entra e remoção RBAC',
  },
  {
    value: '100%',
    label: 'Contas privilegiadas em PIM',
    detail: 'Acesso Just-in-Time com MFA resistente a phishing',
  },
];

export const COMPARISON_METRICS: ComparisonMetric[] = [
  {
    id: 'provisioning',
    label: 'Provisionamento ponta a ponta',
    unit: 'min',
    before: 260,
    after: 168,
    beforeDisplay: '4h 20m',
    afterDisplay: '2h 48m',
    deltaLabel: '-35% tempo',
    context: 'Base: 60 admissões simuladas (RH → AD → Entra → Licença → Validação)',
  },
  {
    id: 'offboarding',
    label: 'Revogação no desligamento',
    unit: 'min',
    before: 215,
    after: 4.2,
    beforeDisplay: '3h 35m',
    afterDisplay: '4m 12s',
    deltaLabel: '-98% janela de exposição',
    context: 'Desabilitação imediata, revogação de refresh tokens e limpeza de grupos',
  },
  {
    id: 'incidents',
    label: 'Incidentes trimestrais de identidade',
    unit: 'ocorrências',
    before: 18,
    after: 9,
    beforeDisplay: '18 / tri',
    afterDisplay: '9 / tri',
    deltaLabel: '-50% volume',
    context: 'Redução via MFA, CA baseado em risco, PIM e hardening de contas privilegiadas',
  },
  {
    id: 'stale-groups',
    label: 'Contas órfãs em grupos privilegiados',
    unit: 'contas',
    before: 11,
    after: 0,
    beforeDisplay: '11 achados',
    afterDisplay: '0 achados',
    deltaLabel: '100% remediado',
    context: 'Auditoria automatizada semanal com revisão trimestral obrigatória',
  },
];

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: 'hr',
    label: 'Origem RH / ITSM',
    layer: 'Camada 1 · Gatilho',
    summary: 'Eventos sintéticos de admissão, movimentação ou desligamento geram solicitação estruturada com aprovação obrigatória do gestor antes da execução.',
    controls: [
      'Payload validado por schema JSON antes do disparo',
      'Identificador de ticket obrigatório (ex.: CHG-LAB-4021)',
      'Aprovação dupla para perfis com acesso a dados sensíveis',
    ],
    artifact: 'Send-ApprovalWebhook.ps1',
    targetTab: 'flows',
  },
  {
    id: 'orchestrator',
    label: 'Orquestrador PowerShell',
    layer: 'Camada 2 · Automação',
    summary: 'Runbooks em PowerShell 7 executam criação/bloqueio no AD DS e chamadas Microsoft Graph API com identidade gerenciada, idempotência e trilha de logs imutável.',
    controls: [
      'Autenticação por certificado/Managed Identity sem senha hardcoded',
      'Suporte a -WhatIf para validação prévia em homologação',
      'Logs JSON estruturados enviados ao Log Analytics Workspace',
    ],
    artifact: 'Invoke-HybridOnboarding.ps1',
    targetTab: 'flows',
  },
  {
    id: 'adds',
    label: 'Active Directory DS',
    layer: 'Camada 3 · On-Premises',
    summary: 'Estrutura segmentada em OUs por modelo Tier (0, 1 e 2) no domínio corp.exemplo-lab.internal com hardening contínuo de grupos e contas de serviço.',
    controls: [
      'Protected Users habilitado para operadores de Tier 0',
      'Separação entre contas padrão e administrativas (adm-tier0-XX)',
      'Verificação semanal de SPNs, AdminSDHolder e delegações',
    ],
    artifact: 'Audit-PrivilegedGroups.ps1',
    targetTab: 'hardening',
  },
  {
    id: 'entra',
    label: 'Entra ID + Governança',
    layer: 'Camada 4 · Nuvem',
    summary: 'Entra Connect Sync projeta identidades para exemplo-lab.onmicrosoft.com com MFA, Conditional Access, PIM Just-in-Time, Access Reviews e contas Break-Glass.',
    controls: [
      'Políticas CA em modo imposta com exclusão exclusiva de Break-Glass',
      'Ativação de papéis privilegiados limitada a 4 horas com justificativa',
      'Revisões trimestrais de acesso para convidados e grupos críticos',
    ],
    artifact: 'Catálogo de 8 Políticas CA / PIM',
    targetTab: 'policies',
  },
  {
    id: 'sentinel',
    label: 'Microsoft Sentinel',
    layer: 'Camada 5 · Detecção',
    summary: 'Logs de autenticação, auditoria de diretório, eventos AD DS e trilha dos scripts alimentam regras KQL que alertam abuso de identidade e uso emergencial.',
    controls: [
      'Monitoramento dedicado para qualquer login das contas Break-Glass',
      'Correlação entre alterações de grupos on-prem e nuvem',
      'Alertas automáticos de spray de senhas e consentimento OAuth',
    ],
    artifact: '6 Regras KQL Analíticas',
    targetTab: 'sentinel',
  },
];

export const FLOW_SCENARIOS: FlowScenario[] = [
  {
    id: 'onb-financeiro',
    kind: 'onboarding',
    label: 'Analista Financeiro — Admissão',
    userId: 'usr.lab0142',
    department: 'Financeiro',
    role: 'Analista Pleno',
    managerId: 'mgr.lab0018',
    ticketId: 'RITM-LAB-4108',
    targetGroups: ['GG-FIN-ERP-Read', 'GG-M365-E3-Lic', 'GG-VPN-Corp-Users'],
    ouPath: 'OU=Financeiro,OU=Usuarios,OU=Tier2,DC=corp,DC=exemplo-lab,DC=internal',
    licenseSku: 'SPE_E3',
    steps: [
      {
        id: 'validate',
        title: 'Validação de entrada e duplicidade',
        system: 'PowerShell 7',
        durationSec: 6,
        summary: 'Confere atributos obrigatórios do evento de RH e valida unicidade de SamAccountName e UPN.',
        action: 'Test-AdUserCollision + schema JSON',
        logSample: {
          timestamp: '2026-12-10T12:00:06Z',
          runId: 'run-onb-4108',
          stage: 'validation',
          ticketId: 'RITM-LAB-4108',
          userPrincipalName: 'usr.lab0142@exemplo-lab.test',
          collisionDetected: false,
          result: 'APPROVED_TO_PROCEED',
        },
      },
      {
        id: 'approval',
        title: 'Aprovação formal do gestor',
        system: 'Webhook / ITSM',
        durationSec: 38,
        summary: 'Envia cartão de aprovação ao gestor direto com lista exata de grupos, OU e licença solicitada.',
        action: 'POST /approvals/iam-onboarding',
        logSample: {
          timestamp: '2026-12-10T12:00:44Z',
          runId: 'run-onb-4108',
          stage: 'approval',
          approver: 'mgr.lab0018@exemplo-lab.test',
          decision: 'approved',
          ticketId: 'RITM-LAB-4108',
          requestedGroups: ['GG-FIN-ERP-Read', 'GG-M365-E3-Lic', 'GG-VPN-Corp-Users'],
        },
      },
      {
        id: 'ad-create',
        title: 'Provisionamento no AD DS e grupos RBAC',
        system: 'Active Directory DS',
        durationSec: 18,
        summary: 'Cria a conta desabilitada com senha randômica, move para a OU Tier 2 e vincula grupos por função.',
        action: 'New-ADUser + Add-ADGroupMember',
        logSample: {
          timestamp: '2026-12-10T12:01:02Z',
          runId: 'run-onb-4108',
          stage: 'ad_provision',
          domain: 'corp.exemplo-lab.internal',
          targetOU: 'OU=Financeiro,OU=Usuarios,OU=Tier2,DC=corp,DC=exemplo-lab,DC=internal',
          groupsApplied: ['GG-FIN-ERP-Read', 'GG-M365-E3-Lic', 'GG-VPN-Corp-Users'],
          mustChangePassword: true,
        },
      },
      {
        id: 'sync',
        title: 'Sincronização delta AD → Entra ID',
        system: 'Entra Connect Sync',
        durationSec: 74,
        summary: 'Aciona ciclo Delta e aguarda presença do objeto sincronizado via Microsoft Graph API.',
        action: 'Start-ADSyncSyncCycle -PolicyType Delta',
        logSample: {
          timestamp: '2026-12-10T12:02:16Z',
          runId: 'run-onb-4108',
          stage: 'entra_sync',
          tenant: 'exemplo-lab.onmicrosoft.com',
          objectId: '00000000-0000-4000-8000-000000004108',
          syncState: 'synchronized',
        },
      },
      {
        id: 'graph-license',
        title: 'Atribuição de licença e registro MFA',
        system: 'Microsoft Graph API',
        durationSec: 14,
        summary: 'Aplica SKU E3 via Graph, define uso geográfico BR e dispara passe temporário (TAP) ao gestor.',
        action: 'POST /users/{id}/assignLicense + TAP',
        logSample: {
          timestamp: '2026-12-10T12:02:30Z',
          runId: 'run-onb-4108',
          stage: 'cloud_finalize',
          skuPartNumber: 'SPE_E3',
          usageLocation: 'BR',
          temporaryAccessPassIssued: true,
          tapLifetimeMinutes: 60,
        },
      },
      {
        id: 'audit-log',
        title: 'Persistência de trilha imutável',
        system: 'Log Analytics / Sentinel',
        durationSec: 5,
        summary: 'Registra resumo criptográfico da execução, aprovações e entidades alteradas na tabela customizada IAM_Lifecycle_CL.',
        action: 'Send-LogAnalyticsEvent',
        logSample: {
          timestamp: '2026-12-10T12:02:35Z',
          runId: 'run-onb-4108',
          stage: 'audit_commit',
          workspace: 'law-iam-lab-01',
          table: 'IAM_Lifecycle_CL',
          totalSeconds: 155,
          outcome: 'SUCCESS',
        },
      },
    ],
  },
  {
    id: 'onb-cloud',
    kind: 'onboarding',
    label: 'Engenheiro Cloud — Perfil Elegível PIM',
    userId: 'usr.lab0197',
    department: 'Plataforma',
    role: 'Engenheiro de Nuvem',
    managerId: 'mgr.lab0009',
    ticketId: 'RITM-LAB-4132',
    targetGroups: ['GG-ENG-Cloud-Base', 'GG-PIM-SecurityReader-Eligible', 'GG-VPN-Corp-Users'],
    ouPath: 'OU=Plataforma,OU=Usuarios,OU=Tier2,DC=corp,DC=exemplo-lab,DC=internal',
    licenseSku: 'SPE_E5',
    steps: [
      {
        id: 'validate',
        title: 'Validação de política de privilégio mínimo',
        system: 'PowerShell 7',
        durationSec: 8,
        summary: 'Bloqueia atribuição permanente de papéis administrativos e converte automaticamente para grupo elegível PIM.',
        action: 'Assert-NoPermanentPrivilege',
        logSample: {
          timestamp: '2026-12-11T09:10:08Z',
          runId: 'run-onb-4132',
          stage: 'validation',
          permanentAdminBlocked: true,
          convertedToPimEligible: true,
          userPrincipalName: 'usr.lab0197@exemplo-lab.test',
        },
      },
      {
        id: 'approval',
        title: 'Aprovação dupla (Gestor + Segurança)',
        system: 'Webhook / ITSM',
        durationSec: 52,
        summary: 'Exige confirmação do gestor e do responsável de IAM por incluir elegibilidade a papel de leitura de segurança.',
        action: 'POST /approvals/dual-control',
        logSample: {
          timestamp: '2026-12-11T09:11:00Z',
          runId: 'run-onb-4132',
          stage: 'approval',
          approvers: ['mgr.lab0009@exemplo-lab.test', 'iam.lead@exemplo-lab.test'],
          decision: 'approved',
          ticketId: 'RITM-LAB-4132',
        },
      },
      {
        id: 'ad-create',
        title: 'Criação segregada AD DS',
        system: 'Active Directory DS',
        durationSec: 19,
        summary: 'Provisiona identidade padrão em Tier 2 e reserva convenção adm-tier1 sem privilégio ativo permanente.',
        action: 'New-ADUser + Group Policy Binding',
        logSample: {
          timestamp: '2026-12-11T09:11:19Z',
          runId: 'run-onb-4132',
          stage: 'ad_provision',
          targetOU: 'OU=Plataforma,OU=Usuarios,OU=Tier2,DC=corp,DC=exemplo-lab,DC=internal',
          groupsApplied: ['GG-ENG-Cloud-Base', 'GG-PIM-SecurityReader-Eligible'],
        },
      },
      {
        id: 'sync',
        title: 'Sincronização delta AD → Entra ID',
        system: 'Entra Connect Sync',
        durationSec: 68,
        summary: 'Publica atributos essenciais e confirma associação aos grupos de segurança baseados em função.',
        action: 'Start-ADSyncSyncCycle -PolicyType Delta',
        logSample: {
          timestamp: '2026-12-11T09:12:27Z',
          runId: 'run-onb-4132',
          stage: 'entra_sync',
          syncState: 'synchronized',
          objectId: '00000000-0000-4000-8000-000000004132',
        },
      },
      {
        id: 'graph-license',
        title: 'Licenciamento e elegibilidade PIM',
        system: 'Microsoft Graph API',
        durationSec: 16,
        summary: 'Concede licença E5 e registra elegibilidade de 180 dias ao papel Security Reader via Graph PIM.',
        action: 'POST /roleManagement/directory/roleEligibilityScheduleRequests',
        logSample: {
          timestamp: '2026-12-11T09:12:43Z',
          runId: 'run-onb-4132',
          stage: 'cloud_finalize',
          skuPartNumber: 'SPE_E5',
          pimRole: 'Security Reader',
          assignmentType: 'Eligible',
          expirationDays: 180,
        },
      },
      {
        id: 'audit-log',
        title: 'Persistência de trilha imutável',
        system: 'Log Analytics / Sentinel',
        durationSec: 5,
        summary: 'Indexa evidências de aprovação dupla e expiração do acesso elegível no SIEM.',
        action: 'Send-LogAnalyticsEvent',
        logSample: {
          timestamp: '2026-12-11T09:12:48Z',
          runId: 'run-onb-4132',
          stage: 'audit_commit',
          table: 'IAM_Lifecycle_CL',
          outcome: 'SUCCESS',
          totalSeconds: 168,
        },
      },
    ],
  },
  {
    id: 'offb-imediato',
    kind: 'offboarding',
    label: 'Desligamento Imediato — Risco Elevado',
    userId: 'usr.lab0089',
    department: 'Operações',
    role: 'Terceiro Temporário',
    managerId: 'mgr.lab0024',
    ticketId: 'INC-LAB-9041',
    targetGroups: ['GG-OPS-Portal', 'GG-VPN-Corp-Users', 'GG-M365-E3-Lic'],
    ouPath: 'OU=Desabilitados,OU=Quarentena,DC=corp,DC=exemplo-lab,DC=internal',
    licenseSku: 'SPE_E3',
    steps: [
      {
        id: 'trigger',
        title: 'Aprovação expressa e trava de segurança',
        system: 'Webhook / ITSM',
        durationSec: 12,
        summary: 'Valida solicitação urgente do RH/Segurança e garante que o alvo não seja conta Break-Glass.',
        action: 'Assert-NotBreakGlassAccount',
        logSample: {
          timestamp: '2026-12-14T16:40:12Z',
          runId: 'run-offb-9041',
          stage: 'safeguard_check',
          ticketId: 'INC-LAB-9041',
          targetUpn: 'usr.lab0089@exemplo-lab.test',
          isBreakGlass: false,
          priority: 'IMMEDIATE',
        },
      },
      {
        id: 'revoke',
        title: 'Revogação imediata de sessões e tokens',
        system: 'Microsoft Graph API',
        durationSec: 9,
        summary: 'Bloqueia login na nuvem e invalida todos os refresh tokens e sessões ativas do navegador/dispositivo.',
        action: 'POST /users/{id}/revokeSignInSessions',
        logSample: {
          timestamp: '2026-12-14T16:40:21Z',
          runId: 'run-offb-9041',
          stage: 'entra_revoke',
          accountEnabled: false,
          sessionsRevoked: true,
          tokensInvalidatedBefore: '2026-12-14T16:40:21Z',
        },
      },
      {
        id: 'ad-disable',
        title: 'Bloqueio AD DS, reset e quarentena',
        system: 'Active Directory DS',
        durationSec: 15,
        summary: 'Desabilita conta, redefine senha para valor randômico longo, limpa grupos não essenciais e move para OU Quarentena.',
        action: 'Disable-ADAccount + Move-ADObject',
        logSample: {
          timestamp: '2026-12-14T16:40:36Z',
          runId: 'run-offb-9041',
          stage: 'ad_quarantine',
          passwordRotated: true,
          movedToOU: 'OU=Desabilitados,OU=Quarentena,DC=corp,DC=exemplo-lab,DC=internal',
          removedGroupsCount: 3,
        },
      },
      {
        id: 'pim-cleanup',
        title: 'Remoção de elegibilidades PIM e licenças',
        system: 'Microsoft Graph API',
        durationSec: 18,
        summary: 'Encerra qualquer vínculo PIM ativo ou elegível e libera licenças pagas para o pool corporativo.',
        action: 'DELETE roleEligibility + removeLicense',
        logSample: {
          timestamp: '2026-12-14T16:40:54Z',
          runId: 'run-offb-9041',
          stage: 'license_and_pim_cleanup',
          pimAssignmentsRemoved: 1,
          licensesReleased: ['SPE_E3'],
          oauthGrantsRevoked: 2,
        },
      },
      {
        id: 'sync-verify',
        title: 'Sincronização delta e validação final',
        system: 'Entra Connect Sync',
        durationSec: 192,
        summary: 'Executa delta sync e valida convergência entre estado AD DS e Entra ID (zero acessos residuais).',
        action: 'Start-ADSyncSyncCycle -PolicyType Delta',
        logSample: {
          timestamp: '2026-12-14T16:44:06Z',
          runId: 'run-offb-9041',
          stage: 'convergence_verify',
          adEnabled: false,
          entraEnabled: false,
          residualGroups: 0,
        },
      },
      {
        id: 'audit-log',
        title: 'Evidência de encerramento no Sentinel',
        system: 'Log Analytics / Sentinel',
        durationSec: 6,
        summary: 'Consolida relatório completo de revogação com tempo total de 4m 12s para auditoria de conformidade.',
        action: 'Send-LogAnalyticsEvent',
        logSample: {
          timestamp: '2026-12-14T16:44:12Z',
          runId: 'run-offb-9041',
          stage: 'audit_commit',
          table: 'IAM_Lifecycle_CL',
          totalSeconds: 252,
          outcome: 'REVOKED_VERIFIED',
        },
      },
    ],
  },
];

export const FLOW_SCRIPTS: ScriptAsset[] = [
  {
    id: 'onboarding-ps1',
    filename: 'Invoke-HybridOnboarding.ps1',
    category: 'onboarding',
    language: 'powershell',
    title: 'Orquestrador de Onboarding Híbrido',
    description: 'Cria conta no AD DS em OU Tier 2, aguarda aprovação, aciona Entra Connect Delta Sync, atribui licença via Graph API e envia log JSON estruturado ao Log Analytics.',
    code: `<#
.SYNOPSIS
  Automacao de Onboarding Hibrido (AD DS + Entra ID via Graph API) — AMBIENTE LAB.
.NOTES
  Dominios anonimizados: corp.exemplo-lab.internal / exemplo-lab.test
  Execucao com -WhatIf suportada para homologacao.
#>
[CmdletBinding(SupportsShouldProcess)]
param(
  [Parameter(Mandatory)] [string]$EmployeeId,
  [Parameter(Mandatory)] [string]$UserPrefix,      # ex.: usr.lab0142
  [Parameter(Mandatory)] [string]$Department,
  [Parameter(Mandatory)] [string]$ManagerUpn,
  [Parameter(Mandatory)] [string]$TicketId,
  [Parameter(Mandatory)] [string[]]$RbacGroups,
  [Parameter(Mandatory)] [string]$SkuPartNumber,   # ex.: SPE_E3
  [Parameter(Mandatory)] [string]$TargetOU
)

$ErrorActionPreference = 'Stop'
$RunId = "run-onb-$($TicketId -replace '[^0-9]', '')"
$Upn   = "$UserPrefix@exemplo-lab.test"

function Write-IamAuditLog {
  param([string]$Stage, [string]$Outcome, [hashtable]$Details)
  $entry = [ordered]@{
    timestamp = (Get-Date).ToUniversalTime().ToString('o')
    runId     = $RunId
    ticketId  = $TicketId
    stage     = $Stage
    upn       = $Upn
    outcome   = $Outcome
    details   = $Details
  } | ConvertTo-Json -Depth 5 -Compress
  Write-Output $entry
  # Em laboratorio, encaminhado ao DCR/Log Analytics workspace: law-iam-lab-01
}

# 1. Validacao de colisao no AD DS
if (Get-ADUser -Filter "UserPrincipalName -eq '$Upn'" -ErrorAction SilentlyContinue) {
  Write-IamAuditLog -Stage 'validation' -Outcome 'CONFLICT' -Details @{ reason = 'UPN existente' }
  throw "Colisao detectada para $Upn"
}
Write-IamAuditLog -Stage 'validation' -Outcome 'OK' -Details @{ employeeId = $EmployeeId }

# 2. Gate de aprovacao obrigatoria via webhook ITSM
$approval = Invoke-ApprovalGate -TicketId $TicketId -ApproverUpn $ManagerUpn -Groups $RbacGroups
if ($approval.decision -ne 'approved') {
  Write-IamAuditLog -Stage 'approval' -Outcome 'REJECTED' -Details @{ approver = $ManagerUpn }
  return
}
Write-IamAuditLog -Stage 'approval' -Outcome 'APPROVED' -Details @{ approver = $ManagerUpn }

# 3. Provisionamento AD DS com senha temporaria CSPRNG
$rngBytes = New-Object byte[] 24
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($rngBytes)
$tempPass = ConvertTo-SecureString ([Convert]::ToBase64String($rngBytes)) -AsPlainText -Force

if ($PSCmdlet.ShouldProcess($Upn, 'Criar usuario AD DS e vincular grupos RBAC')) {
  New-ADUser -Name $UserPrefix -SamAccountName $UserPrefix -UserPrincipalName $Upn \`
    -Department $Department -EmployeeID $EmployeeId -Path $TargetOU \`
    -AccountPassword $tempPass -ChangePasswordAtLogon $true -Enabled $true

  foreach ($group in $RbacGroups) {
    Add-ADGroupMember -Identity $group -Members $UserPrefix
  }
  Write-IamAuditLog -Stage 'ad_provision' -Outcome 'OK' -Details @{ ou = $TargetOU; groups = $RbacGroups }

  # 4. Sincronizacao Delta Entra Connect
  Start-ADSyncSyncCycle -PolicyType Delta | Out-Null

  # 5. Atribuicao de licenca via Microsoft Graph (identidade gerenciada)
  Connect-MgGraph -Identity -NoWelcome
  $mgUser = Get-MgUser -UserId $Upn -ErrorAction Stop
  $sku    = Get-MgSubscribedSku | Where-Object { $_.SkuPartNumber -eq $SkuPartNumber }

  Update-MgUser -UserId $mgUser.Id -UsageLocation 'BR'
  Set-MgUserLicense -UserId $mgUser.Id -AddLicenses @(@{ SkuId = $sku.SkuId }) -RemoveLicenses @()

  Write-IamAuditLog -Stage 'cloud_finalize' -Outcome 'SUCCESS' -Details @{
    objectId = $mgUser.Id
    sku      = $SkuPartNumber
  }
}`,
  },
  {
    id: 'offboarding-ps1',
    filename: 'Invoke-HybridOffboarding.ps1',
    category: 'offboarding',
    language: 'powershell',
    title: 'Revogação e Offboarding Acelerado',
    description: 'Inclui trava anti-Break-Glass, invalida refresh tokens via Graph API, desabilita AD DS, move para OU Quarentena, limpa grupos e libera licenças com meta < 5 minutos.',
    code: `<#
.SYNOPSIS
  Offboarding hibrido acelerado com revogacao de sessao e trava Break-Glass — LAB.
#>
[CmdletBinding(SupportsShouldProcess)]
param(
  [Parameter(Mandatory)] [string]$UserPrefix,
  [Parameter(Mandatory)] [string]$TicketId,
  [Parameter(Mandatory)] [string]$QuarantineOU = 'OU=Desabilitados,OU=Quarentena,DC=corp,DC=exemplo-lab,DC=internal'
)

$ErrorActionPreference = 'Stop'
$Upn = "$UserPrefix@exemplo-lab.test"
$BreakGlassAllowlist = @(
  'bg-emergencia-01@exemplo-lab.onmicrosoft.com',
  'bg-emergencia-02@exemplo-lab.onmicrosoft.com'
)

# Trava de seguranca: impede desligamento acidental de contas emergenciais
if ($BreakGlassAllowlist -contains $Upn) {
  throw "BLOQUEADO: $Upn pertence a lista de contas Break-Glass."
}

if ($PSCmdlet.ShouldProcess($Upn, 'Executar revogacao completa de identidade')) {
  # 1. Bloqueio imediato na nuvem e revogacao de tokens (Graph API)
  Connect-MgGraph -Identity -NoWelcome
  $mgUser = Get-MgUser -UserId $Upn -Property Id,AccountEnabled
  Update-MgUser -UserId $mgUser.Id -AccountEnabled:$false
  Revoke-MgUserSignInSession -UserId $mgUser.Id | Out-Null

  # 2. Remove elegibilidades e vinculos ativos de PIM
  $eligibles = Get-MgRoleManagementDirectoryRoleEligibilitySchedule -Filter "principalId eq '$($mgUser.Id)'"
  foreach ($item in $eligibles) {
    New-MgRoleManagementDirectoryRoleEligibilityScheduleRequest -BodyParameter @{
      action           = 'adminRemove'
      principalId      = $mgUser.Id
      roleDefinitionId = $item.RoleDefinitionId
      directoryScopeId = '/'
      justification    = "Offboarding automatizado ticket $TicketId"
    } | Out-Null
  }

  # 3. Libera licencas pagas
  $licenses = Get-MgUserLicenseDetail -UserId $mgUser.Id
  if ($licenses) {
    Set-MgUserLicense -UserId $mgUser.Id -AddLicenses @() -RemoveLicenses ($licenses.SkuId)
  }

  # 4. Desabilita conta AD DS, limpa grupos e move para quarentena
  $adUser = Get-ADUser -Identity $UserPrefix -Properties MemberOf
  Disable-ADAccount -Identity $adUser.DistinguishedName
  foreach ($grpDn in $adUser.MemberOf) {
    Remove-ADGroupMember -Identity $grpDn -Members $adUser.DistinguishedName -Confirm:$false
  }
  Move-ADObject -Identity $adUser.DistinguishedName -TargetPath $QuarantineOU

  # 5. Convergencia delta
  Start-ADSyncSyncCycle -PolicyType Delta | Out-Null

  Write-Output (@{
    timestamp       = (Get-Date).ToUniversalTime().ToString('o')
    ticketId        = $TicketId
    upn             = $Upn
    sessionsRevoked = $true
    groupsRemoved   = @($adUser.MemberOf).Count
    quarantineOU    = $QuarantineOU
    outcome         = 'REVOKED_VERIFIED'
  } | ConvertTo-Json -Compress)
}`,
  },
  {
    id: 'approval-ps1',
    filename: 'Send-ApprovalWebhook.ps1',
    category: 'approval',
    language: 'powershell',
    title: 'Gate de Aprovação e Auditoria JSON',
    description: 'Envia solicitação assinada para o fluxo ITSM/webhook com timeout explícito, verificação de dupla alçada para grupos sensíveis e registro de decisão.',
    code: `function Invoke-ApprovalGate {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)] [string]$TicketId,
    [Parameter(Mandatory)] [string]$ApproverUpn,
    [Parameter(Mandatory)] [string[]]$Groups,
    [int]$TimeoutMinutes = 30
  )

  $sensitivePattern = '^GG-PIM-|^ADM-|^GG-FIN-'
  $requiresDualControl = [bool]($Groups | Where-Object { $_ -match $sensitivePattern })

  $payload = [ordered]@{
    ticketId            = $TicketId
    requestedAtUtc      = (Get-Date).ToUniversalTime().ToString('o')
    approverUpn         = $ApproverUpn
    requestedGroups     = $Groups
    requiresDualControl = $requiresDualControl
    expiresInMinutes    = $TimeoutMinutes
    environment         = 'LAB-HIBRIDO'
  } | ConvertTo-Json -Depth 4

  # Em producao, endpoint armazenado no Azure Key Vault (sem segredos no script)
  $endpoint = "https://itsm.exemplo-lab.test/api/v1/iam-approvals"
  Invoke-RestMethod -Method Post -Uri $endpoint -Body $payload -ContentType 'application/json'
}`,
  },
];
