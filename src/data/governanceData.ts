export type PolicyCategory = 'MFA' | 'Conditional Access' | 'PIM' | 'Revisões de Acesso' | 'Break-Glass';

export interface GovernancePolicy {
  id: string;
  code: string;
  name: string;
  category: PolicyCategory;
  state: 'Imposta' | 'Somente Relatório' | 'Emergência' | 'Ativa';
  targetScope: string;
  exclusions: string;
  grantControl: string;
  reviewCadence: string;
  summary: string;
  conditions: string[];
  labTestPlan: string;
  graphJson: string;
}

export interface HardeningFinding {
  id: string;
  tier: 'Tier 0' | 'Tier 1' | 'Tier 2';
  asset: string;
  assetType: 'Grupo AD' | 'Conta Privilegiada' | 'Conta de Serviço' | 'Entra Role';
  issue: string;
  severity: 'Crítica' | 'Alta' | 'Média';
  recommendation: string;
  status: 'Pendente' | 'Remediado';
  lastChecked: string;
}

export interface TierDefinition {
  tier: 'Tier 0' | 'Tier 1' | 'Tier 2';
  title: string;
  scope: string;
  controls: string[];
  namingRule: string;
}

export const GOVERNANCE_POLICIES: GovernancePolicy[] = [
  {
    id: 'ca-01',
    code: 'CA-001',
    name: 'Exigir MFA resistente a phishing para funções privilegiadas',
    category: 'MFA',
    state: 'Imposta',
    targetScope: '14 papéis administrativos Entra ID',
    exclusions: 'bg-emergencia-01 / bg-emergencia-02 (Break-Glass)',
    grantControl: 'Authentication Strength: Phishing-resistant MFA (FIDO2 / WHfB)',
    reviewCadence: 'Trimestral',
    summary: 'Impõe credenciais criptográficas FIDO2 ou Windows Hello for Business para qualquer acesso a portais administrativos.',
    conditions: [
      'Aplica-se a todos os aplicativos em nuvem e portal do Azure',
      'Plataformas: todas (incluindo navegador e clientes móveis)',
      'Frequência de entrada reduzida para 4 horas sem sessão persistente',
    ],
    labTestPlan: 'Testar ativação de papel em conta de laboratório sem FIDO2 e confirmar bloqueio com código de negação registrado em SigninLogs.',
    graphJson: `{
  "displayName": "CA-001-MFA-Resistente-Phishing-Privilegiados",
  "state": "enabled",
  "conditions": {
    "users": {
      "includeRoles": ["62e90394-69f5-4237-9190-012177145e10", "194ae4cb-b126-40b2-bd5b-6091b380977d"],
      "excludeGroups": ["GRP-LAB-BreakGlass-Exclusions"]
    },
    "applications": { "includeApplications": ["All"] }
  },
  "grantControls": {
    "operator": "AND",
    "authenticationStrength": { "id": "00000000-0000-0000-0000-000000000004" }
  }
}`,
  },
  {
    id: 'ca-02',
    code: 'CA-002',
    name: 'Bloquear autenticação legada em todo o tenant',
    category: 'Conditional Access',
    state: 'Imposta',
    targetScope: 'Todos os usuários (exemplo-lab.test)',
    exclusions: 'bg-emergencia-01 / bg-emergencia-02',
    grantControl: 'Bloquear acesso',
    reviewCadence: 'Semestral',
    summary: 'Elimina clientes sem suporte a autenticação moderna (IMAP, POP3, SMTP básico, ActiveSync legado).',
    conditions: [
      'ClientAppTypes: exchangeActiveSync, other',
      'Aplicativos: todos os recursos Microsoft 365 e APIs',
      'Sem exceções para contas humanas ou de teste fora do Break-Glass',
    ],
    labTestPlan: 'Executar tentativa simulada de protocolo básico em conta sintética usr.lab0142 e confirmar bloqueio imediato.',
    graphJson: `{
  "displayName": "CA-002-Bloqueio-Autenticacao-Legada",
  "state": "enabled",
  "conditions": {
    "users": {
      "includeUsers": ["All"],
      "excludeGroups": ["GRP-LAB-BreakGlass-Exclusions"]
    },
    "clientAppTypes": ["exchangeActiveSync", "other"],
    "applications": { "includeApplications": ["All"] }
  },
  "grantControls": { "operator": "OR", "builtInControls": ["block"] }
}`,
  },
  {
    id: 'ca-03',
    code: 'CA-003',
    name: 'Acesso condicional baseado em risco de login (Entra ID Protection)',
    category: 'Conditional Access',
    state: 'Imposta',
    targetScope: 'Todos os usuários corporativos e convidados',
    exclusions: 'bg-emergencia-01 / bg-emergencia-02',
    grantControl: 'Exigir MFA + troca de senha para risco alto',
    reviewCadence: 'Trimestral',
    summary: 'Reage dinamicamente a logins anômalos, credenciais vazadas ou viagens impossíveis com desafio imediato.',
    conditions: [
      'Sign-in risk levels: medium, high',
      'User risk level: high exige redefinição segura de senha',
      'Integrado ao feed de alertas do Microsoft Sentinel',
    ],
    labTestPlan: 'Validar política em modo somente relatório por 14 dias antes de promover para imposta usando tráfego sintético.',
    graphJson: `{
  "displayName": "CA-003-Risco-SignIn-MFA",
  "state": "enabled",
  "conditions": {
    "signInRiskLevels": ["medium", "high"],
    "users": { "includeUsers": ["All"], "excludeGroups": ["GRP-LAB-BreakGlass-Exclusions"] },
    "applications": { "includeApplications": ["All"] }
  },
  "grantControls": { "operator": "OR", "builtInControls": ["mfa"] }
}`,
  },
  {
    id: 'ca-04',
    code: 'CA-004',
    name: 'Exigir dispositivo em conformidade para acesso a dados corporativos',
    category: 'Conditional Access',
    state: 'Somente Relatório',
    targetScope: 'Usuários Tier 2 — Departamento Financeiro e Plataforma',
    exclusions: 'bg-emergencia-01 / bg-emergencia-02 · Contas de quiosque',
    grantControl: 'Exigir dispositivo em conformidade (Intune)',
    reviewCadence: 'Mensal (fase de adoção)',
    summary: 'Mantida em report-only no LAB para medir aderência de endpoints gerenciados antes da imposição definitiva.',
    conditions: [
      'Aplicativos: Microsoft 365, ERP interno publicado via App Proxy',
      'Plataformas: Windows, macOS, iOS, Android',
      'Exige criptografia de disco e patch de segurança atualizado',
    ],
    labTestPlan: 'Acompanhar workbook de impacto no Log Analytics durante 30 dias até atingir < 2% de falsos bloqueios.',
    graphJson: `{
  "displayName": "CA-004-Dispositivo-Conforme-ReportOnly",
  "state": "enabledForReportingButNotEnforced",
  "conditions": {
    "users": { "includeGroups": ["GG-FIN-ERP-Read", "GG-ENG-Cloud-Base"] },
    "applications": { "includeApplications": ["Office365"] }
  },
  "grantControls": { "operator": "OR", "builtInControls": ["compliantDevice"] }
}`,
  },
  {
    id: 'pim-01',
    code: 'PIM-001',
    name: 'Ativação Just-in-Time para Global Administrator e Privileged Role Admin',
    category: 'PIM',
    state: 'Ativa',
    targetScope: 'adm-tier0-01 e adm-tier0-02 (somente elegíveis)',
    exclusions: 'Contas Break-Glass (documentadas e monitoradas)',
    grantControl: 'Duração máx. 2h + Aprovação + MFA + Ticket obrigatório',
    reviewCadence: 'Trimestral',
    summary: 'Zero atribuições permanentes humanas em Tier 0. Cada elevação exige justificativa auditável e aprovação independente.',
    conditions: [
      'Duração máxima da sessão elevada: 120 minutos',
      'Justificativa de negócio e número de chamado obrigatórios',
      'Notificação imediata ao canal de segurança e ingestão no Sentinel',
    ],
    labTestPlan: 'Solicitar ativação sem ticket e validar recusa automática; ativar com ticket e confirmar expiração exata após 2h.',
    graphJson: `{
  "roleDefinitionId": "62e90394-69f5-4237-9190-012177145e10",
  "assignmentType": "Eligible",
  "activationRules": {
    "maximumDuration": "PT2H",
    "requireJustification": true,
    "requireTicketInfo": true,
    "requireApproval": true,
    "requireMfa": true
  }
}`,
  },
  {
    id: 'pim-02',
    code: 'PIM-002',
    name: 'Elevação Just-in-Time para papéis operacionais (Tier 1)',
    category: 'PIM',
    state: 'Ativa',
    targetScope: 'Grupos GG-PIM-SecurityReader-Eligible e Helpdesk Admin',
    exclusions: 'Nenhuma',
    grantControl: 'Duração máx. 4h + Justificativa + MFA',
    reviewCadence: 'Trimestral',
    summary: 'Permite operação ágil de suporte e auditoria sem manter privilégios ociosos fora do horário de trabalho.',
    conditions: [
      'Duração máxima: 240 minutos por ativação',
      'Auto-aprovação permitida somente em horário comercial com MFA recente',
      'Revisão automática se o usuário não ativar o papel por 90 dias',
    ],
    labTestPlan: 'Ativar papel Security Reader com usr.lab0197 e validar criação do evento AuditLogs correspondente.',
    graphJson: `{
  "roleDefinitionId": "5d6b6bb7-de71-4623-b4af-96380a352509",
  "assignmentType": "Eligible",
  "activationRules": {
    "maximumDuration": "PT4H",
    "requireJustification": true,
    "requireApproval": false,
    "requireMfa": true
  }
}`,
  },
  {
    id: 'rev-01',
    code: 'AR-001',
    name: 'Revisão trimestral de grupos privilegiados e usuários convidados',
    category: 'Revisões de Acesso',
    state: 'Ativa',
    targetScope: 'Todos os grupos ADM-*, GG-PIM-* e contas #EXT#',
    exclusions: 'Contas Break-Glass (processo anual de cofre)',
    grantControl: 'Auto-apply removal após 14 dias sem resposta',
    reviewCadence: 'Trimestral',
    summary: 'Garante que nenhum privilégio ou acesso de terceiro permaneça ativo por inércia organizacional.',
    conditions: [
      'Decisão recomendada automática para usuários inativos há > 30 dias',
      'Justificativa obrigatória ao aprovar manutenção de acesso',
      'Remoção automática aplicada ao término do ciclo em não-respostas',
    ],
    labTestPlan: 'Executar ciclo acelerado de revisão em grupo teste com 2 contas inativas e confirmar remoção automática.',
    graphJson: `{
  "displayName": "AR-001-Revisao-Trimestral-Privilegiados-e-Convidados",
  "scope": { "query": "/groups/GG-PIM-SecurityReader-Eligible/members" },
  "settings": {
    "autoApplyDecisionsEnabled": true,
    "defaultDecision": "Deny",
    "justificationRequiredOnApproval": true,
    "recommendationsEnabled": true
  }
}`,
  },
  {
    id: 'bg-01',
    code: 'BG-001',
    name: 'Protocolo de Contas de Emergência (Break-Glass)',
    category: 'Break-Glass',
    state: 'Emergência',
    targetScope: 'bg-emergencia-01 / bg-emergencia-02 (cloud-only)',
    exclusions: 'Excluídas de CA e não sincronizadas com AD DS',
    grantControl: 'Chave FIDO2 física em cofre duplo + alerta crítico imediato',
    reviewCadence: 'Teste semestral obrigatório',
    summary: 'Garante acesso administrativo caso o provedor de MFA, AD DS ou política de Conditional Access sofra indisponibilidade total.',
    conditions: [
      'Sufixo nativo @exemplo-lab.onmicrosoft.com (sem dependência de DNS/federação)',
      'Credenciais divididas e armazenadas offline em cofres separados',
      'Qualquer autenticação dispara incidente de severidade Alta no Sentinel',
    ],
    labTestPlan: 'Simular login controlado semestralmente, validar disparo da regra KQL BG-Alert e rotacionar credencial após o teste.',
    graphJson: `{
  "accounts": [
    "bg-emergencia-01@exemplo-lab.onmicrosoft.com",
    "bg-emergencia-02@exemplo-lab.onmicrosoft.com"
  ],
  "syncSource": "cloud-only",
  "excludedFromConditionalAccess": true,
  "authMethod": "FIDO2_SecurityKey_Vaulted",
  "alertSeverity": "High",
  "semiAnnualDrillRequired": true
}`,
  },
];

export const TIER_DEFINITIONS: TierDefinition[] = [
  {
    tier: 'Tier 0',
    title: 'Plano de Controle de Identidade',
    scope: 'Domain Controllers, Entra Connect Sync, ADFS/PKI e Global Admins.',
    namingRule: 'adm-tier0-XX · OU=Tier0',
    controls: [
      'Membros obrigatórios no grupo Protected Users',
      'Acesso somente via estação administrativa dedicada (PAW)',
      'Proibido logon em estações Tier 1/2 ou acesso à internet',
    ],
  },
  {
    tier: 'Tier 1',
    title: 'Servidores e Aplicações',
    scope: 'Servidores corporativos, ERP interno, bancos de dados e APIs.',
    namingRule: 'adm-tier1-XX · OU=Tier1',
    controls: [
      'Delegação granular por OU sem privilégio global',
      'Contas de serviço migradas para gMSA sempre que compatível',
      'Auditoria semanal de membros aninhados em grupos locais',
    ],
  },
  {
    tier: 'Tier 2',
    title: 'Estações e Usuários Padrão',
    scope: 'Identidades do dia a dia, laptops gerenciados e suporte N1/N2.',
    namingRule: 'usr.labXXXX · OU=Tier2',
    controls: [
      'Nenhuma conta de usuário padrão possui privilégio administrativo',
      'Licenciamento e apps atribuídos exclusivamente por grupos RBAC',
      'Revisão automática de contas inativas há mais de 30 dias',
    ],
  },
];

export const INITIAL_HARDENING_FINDINGS: HardeningFinding[] = [
  {
    id: 'hrd-01',
    tier: 'Tier 0',
    asset: 'Domain Admins (corp.exemplo-lab.internal)',
    assetType: 'Grupo AD',
    issue: 'Membro padrão usr.lab0044 encontrado em aninhamento indireto via GG-Infra-Legacy.',
    severity: 'Crítica',
    recommendation: 'Remover aninhamento indireto, mover operador para fluxo PIM e auditar eventos recentes.',
    status: 'Pendente',
    lastChecked: '2026-12-20 08:15 UTC',
  },
  {
    id: 'hrd-02',
    tier: 'Tier 0',
    asset: 'adm-tier0-02',
    assetType: 'Conta Privilegiada',
    issue: 'Conta fora do grupo Protected Users (exposta a cache de credencial Kerberos/NTLM).',
    severity: 'Crítica',
    recommendation: 'Adicionar adm-tier0-02 ao Protected Users e validar restrição de delegação.',
    status: 'Pendente',
    lastChecked: '2026-12-20 08:15 UTC',
  },
  {
    id: 'hrd-03',
    tier: 'Tier 1',
    asset: 'svc-erp-batch',
    assetType: 'Conta de Serviço',
    issue: 'SPN registrado com senha estática sem rotação há 412 dias (risco de Kerberoasting).',
    severity: 'Alta',
    recommendation: 'Migrar para gMSA ou habilitar AES-256 com rotação automatizada de 30 caracteres.',
    status: 'Pendente',
    lastChecked: '2026-12-20 08:15 UTC',
  },
  {
    id: 'hrd-04',
    tier: 'Tier 1',
    asset: 'GG-ADM-Servers-App01',
    assetType: 'Grupo AD',
    issue: 'Grupo privilegiado sem atributo managedBy (proprietário responsável indefinido).',
    severity: 'Média',
    recommendation: 'Definir gestor técnico em managedBy e incluir grupo no ciclo trimestral de revisão.',
    status: 'Pendente',
    lastChecked: '2026-12-20 08:15 UTC',
  },
  {
    id: 'hrd-05',
    tier: 'Tier 0',
    asset: 'Global Administrator (Entra ID)',
    assetType: 'Entra Role',
    issue: 'Atribuição permanente detectada em conta de teste adm-lab-temp01.',
    severity: 'Crítica',
    recommendation: 'Converter para elegível via PIM (máx. 2h) ou revogar se não houver ticket válido.',
    status: 'Remediado',
    lastChecked: '2026-12-19 14:30 UTC',
  },
  {
    id: 'hrd-06',
    tier: 'Tier 2',
    asset: 'usr.lab0103',
    assetType: 'Conta Privilegiada',
    issue: 'Conta sem logon há 48 dias e licença SPE_E3 ainda alocada.',
    severity: 'Média',
    recommendation: 'Desabilitar conta por inatividade, notificar gestor e liberar licença ao pool.',
    status: 'Remediado',
    lastChecked: '2026-12-19 14:30 UTC',
  },
];

export const HARDENING_SCRIPT = `<#
.SYNOPSIS
  Auditoria e Hardening automatizado de grupos e contas privilegiadas — LAB.
  Dominio anonimizado: corp.exemplo-lab.internal
#>
[CmdletBinding(SupportsShouldProcess)]
param(
  [string[]]$AllowlistedTier0 = @('Administrator', 'krbtgt', 'adm-tier0-01', 'adm-tier0-02'),
  [string]$ProtectedGroup     = 'Protected Users',
  [int]$MaxPasswordAgeDays    = 90
)

$Findings = [System.Collections.Generic.List[object]]::new()

# 1. Verifica membros recursivos em Domain Admins e compara com baseline aprovada
$daMembers = Get-ADGroupMember -Identity 'Domain Admins' -Recursive |
             Where-Object { $_.objectClass -eq 'user' }

foreach ($member in $daMembers) {
  if ($AllowlistedTier0 -notcontains $member.SamAccountName) {
    $Findings.Add([pscustomobject]@{
      Rule   = 'PRIV-GROUP-DRIFT'
      Target = $member.SamAccountName
      Detail = 'Usuario nao autorizado em Domain Admins (direto ou aninhado)'
    })
  }
}

# 2. Garante contas Tier 0 dentro do grupo Protected Users
$protectedMembers = (Get-ADGroupMember -Identity $ProtectedGroup).SamAccountName
foreach ($adm in $AllowlistedTier0 | Where-Object { $_ -like 'adm-tier0-*' }) {
  if ($protectedMembers -notcontains $adm) {
    if ($PSCmdlet.ShouldProcess($adm, "Adicionar a $ProtectedGroup")) {
      Add-ADGroupMember -Identity $ProtectedGroup -Members $adm
    }
    $Findings.Add([pscustomobject]@{
      Rule   = 'TIER0-PROTECTED-USERS'
      Target = $adm
      Detail = 'Conta adicionada/sinalizada para Protected Users'
    })
  }
}

# 3. Identifica contas de servico com SPN e senha antiga (risco Kerberoasting)
$cutoff = (Get-Date).AddDays(-$MaxPasswordAgeDays)
$staleSpns = Get-ADUser -Filter { ServicePrincipalName -like '*' -and Enabled -eq $true } \`
  -Properties ServicePrincipalName, PasswordLastSet |
  Where-Object { $_.PasswordLastSet -lt $cutoff }

foreach ($svc in $staleSpns) {
  $Findings.Add([pscustomobject]@{
    Rule   = 'SPN-STALE-SECRET'
    Target = $svc.SamAccountName
    Detail = "Ultima troca de senha em $($svc.PasswordLastSet.ToString('yyyy-MM-dd'))"
  })
}

# 4. Sinaliza grupos privilegiados sem proprietario (managedBy)
$orphanedGroups = Get-ADGroup -Filter { Name -like 'GG-ADM-*' -or Name -like 'GG-PIM-*' } \`
  -Properties managedBy | Where-Object { -not $_.managedBy }

foreach ($grp in $orphanedGroups) {
  $Findings.Add([pscustomobject]@{
    Rule   = 'GROUP-NO-OWNER'
    Target = $grp.Name
    Detail = 'Grupo privilegiado sem atributo managedBy definido'
  })
}

$Findings | ConvertTo-Json -Depth 4`;
