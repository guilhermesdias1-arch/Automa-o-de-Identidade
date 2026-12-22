export interface KqlRule {
  id: string;
  code: string;
  title: string;
  severity: 'Alta' | 'Média';
  tactics: string[];
  dataSources: string[];
  frequency: string;
  lookback: string;
  summary: string;
  triageFocus: string;
  kql: string;
  sampleRows: Array<Record<string, string>>;
}

export const SENTINEL_KQL_RULES: KqlRule[] = [
  {
    id: 'kql-01',
    code: 'DET-001',
    title: 'Autenticação ou alteração em conta Break-Glass',
    severity: 'Alta',
    tactics: ['Acesso Inicial', 'Persistência'],
    dataSources: ['SigninLogs', 'AuditLogs'],
    frequency: '5 min',
    lookback: '15 min',
    summary: 'Dispara alerta imediato para qualquer tentativa bem-sucedida ou falha envolvendo contas de emergência cloud-only.',
    triageFocus: 'Confirmar se existe incidente de indisponibilidade aberto ou exercício semestral agendado; caso contrário, isolar sessão e rotacionar chaves FIDO2.',
    kql: `let BreakGlassAccounts = dynamic([
  "bg-emergencia-01@exemplo-lab.onmicrosoft.com",
  "bg-emergencia-02@exemplo-lab.onmicrosoft.com"
]);
union SigninLogs, AuditLogs
| where TimeGenerated > ago(15m)
| extend Actor = coalesce(UserPrincipalName, tostring(InitiatedBy.user.userPrincipalName))
| where Actor in~ (BreakGlassAccounts) or tostring(TargetResources) has_any (BreakGlassAccounts)
| project TimeGenerated, Type, Actor, ResultType, IPAddress, OperationName, Location
| sort by TimeGenerated desc`,
    sampleRows: [
      {
        TimeGenerated: '2026-12-18 14:22:09 UTC',
        Type: 'SigninLogs',
        Actor: 'bg-emergencia-01@exemplo-lab.onmicrosoft.com',
        ResultType: '0 (Simulação)',
        IPAddress: '203.0.113.42',
        OperationName: 'Sign-in activity',
      },
    ],
  },
  {
    id: 'kql-02',
    code: 'DET-002',
    title: 'Pulverização de senhas seguida de autenticação válida',
    severity: 'Alta',
    tactics: ['Acesso a Credenciais', 'Acesso Inicial'],
    dataSources: ['SigninLogs'],
    frequency: '10 min',
    lookback: '30 min',
    summary: 'Correlaciona múltiplos erros de credencial originados do mesmo IP contra contas distintas com posterior logon bem-sucedido.',
    triageFocus: 'Revogar refresh tokens da conta afetada, validar desafio MFA e verificar origem do IP antes de liberar o acesso.',
    kql: `let FailedThreshold = 8;
let Window = 30m;
let SpraySources = SigninLogs
| where TimeGenerated > ago(Window)
| where ResultType in ("50126", "50053", "50074")
| summarize FailedAccounts = dcount(UserPrincipalName), Attempts = count() by IPAddress
| where FailedAccounts >= FailedThreshold;
SigninLogs
| where TimeGenerated > ago(Window)
| where ResultType == "0"
| join kind=inner SpraySources on IPAddress
| project TimeGenerated, IPAddress, UserPrincipalName, AppDisplayName, FailedAccounts, Attempts
| sort by TimeGenerated desc`,
    sampleRows: [
      {
        TimeGenerated: '2026-12-19 03:14:51 UTC',
        IPAddress: '198.51.100.77',
        UserPrincipalName: 'usr.lab0114@exemplo-lab.test',
        AppDisplayName: 'Office 365 Portal',
        FailedAccounts: '12',
        Attempts: '34',
      },
    ],
  },
  {
    id: 'kql-03',
    code: 'DET-003',
    title: 'Alteração suspeita em grupo privilegiado (Entra ID)',
    severity: 'Alta',
    tactics: ['Persistência', 'Escalada de Privilégio'],
    dataSources: ['AuditLogs'],
    frequency: '5 min',
    lookback: '15 min',
    summary: 'Detecta inclusão direta de usuários em grupos privilegiados ou de exclusão de Conditional Access fora do pipeline automatizado.',
    triageFocus: 'Cruzar o ator com execuções autorizadas na tabela IAM_Lifecycle_CL e exigir ticket válido de mudança.',
    kql: `let SensitiveGroups = dynamic([
  "GRP-LAB-BreakGlass-Exclusions",
  "GG-PIM-SecurityReader-Eligible",
  "GG-ADM-Servers-App01"
]);
AuditLogs
| where TimeGenerated > ago(15m)
| where OperationName has "Add member to group"
| extend TargetGroup = tostring(TargetResources[0].displayName)
| where TargetGroup has_any (SensitiveGroups) or TargetGroup startswith "GG-ADM-"
| extend Initiator = tostring(InitiatedBy.user.userPrincipalName)
| where Initiator != "svc-iam-sync@exemplo-lab.onmicrosoft.com"
| project TimeGenerated, OperationName, TargetGroup, Initiator, Result`,
    sampleRows: [
      {
        TimeGenerated: '2026-12-20 19:08:33 UTC',
        OperationName: 'Add member to group',
        TargetGroup: 'GG-ADM-Servers-App01',
        Initiator: 'adm-tier1-03@exemplo-lab.test',
        Result: 'success',
      },
    ],
  },
  {
    id: 'kql-04',
    code: 'DET-004',
    title: 'Ativação PIM fora do horário ou sem justificativa estruturada',
    severity: 'Média',
    tactics: ['Escalada de Privilégio'],
    dataSources: ['AuditLogs'],
    frequency: '15 min',
    lookback: '1h',
    summary: 'Sinaliza elevações Just-in-Time em janela noturna ou sem referência válida de chamado (RITM/CHG/INC).',
    triageFocus: 'Validar necessidade operacional com o gestor e checar ações executadas durante a janela elevada.',
    kql: `AuditLogs
| where TimeGenerated > ago(1h)
| where OperationName == "Add member to role completed (PIM activation)"
| extend Actor = tostring(InitiatedBy.user.userPrincipalName)
| extend Reason = tostring(ResultDescription)
| extend HourUtc = datetime_part("hour", TimeGenerated)
| where HourUtc < 9 or HourUtc > 22 or not(Reason matches regex "(RITM|CHG|INC)-LAB-[0-9]+")
| project TimeGenerated, Actor, Category, Reason, Result`,
    sampleRows: [
      {
        TimeGenerated: '2026-12-21 02:41:12 UTC',
        Actor: 'adm-tier0-02@exemplo-lab.test',
        Category: 'RoleManagement',
        Reason: 'Ajuste emergencial sem ticket',
        Result: 'success',
      },
    ],
  },
  {
    id: 'kql-05',
    code: 'DET-005',
    title: 'Login de risco médio/alto com alteração de MFA',
    severity: 'Alta',
    tactics: ['Persistência', 'Evasão de Defesa'],
    dataSources: ['SigninLogs', 'AuditLogs'],
    frequency: '10 min',
    lookback: '1h',
    summary: 'Identifica sequência de autenticação classificada com risco pelo Entra ID Protection seguida de registro de novo fator MFA.',
    triageFocus: 'Remover método recém-cadastrado se não confirmado pelo usuário, revogar sessões e iniciar revisão de comprometimento.',
    kql: `let RiskyUsers = SigninLogs
| where TimeGenerated > ago(1h)
| where RiskLevelDuringSignIn in ("medium", "high")
| distinct UserPrincipalName, IPAddress;
AuditLogs
| where TimeGenerated > ago(1h)
| where OperationName has_any ("User registered security info", "Admin registered security info")
| extend UserPrincipalName = tostring(TargetResources[0].userPrincipalName)
| join kind=inner RiskyUsers on UserPrincipalName
| project TimeGenerated, UserPrincipalName, OperationName, IPAddress, Result`,
    sampleRows: [
      {
        TimeGenerated: '2026-12-17 11:05:44 UTC',
        UserPrincipalName: 'usr.lab0171@exemplo-lab.test',
        OperationName: 'User registered security info',
        IPAddress: '203.0.113.88',
        Result: 'success',
      },
    ],
  },
  {
    id: 'kql-06',
    code: 'DET-006',
    title: 'Consentimento de aplicativo OAuth com escopos elevados',
    severity: 'Média',
    tactics: ['Acesso a Credenciais', 'Coleção'],
    dataSources: ['AuditLogs'],
    frequency: '15 min',
    lookback: '1h',
    summary: 'Alerta aprovações de consentimento delegando leitura ampla de diretório, e-mails ou arquivos fora da lista homologada.',
    triageFocus: 'Inspecionar publisher do app, revogar grant se não aprovado em catálogo de software e bloquear consentimento de usuário.',
    kql: `let RiskyScopes = dynamic(["Mail.ReadWrite", "Directory.ReadWrite.All", "RoleManagement.ReadWrite.Directory"]);
AuditLogs
| where TimeGenerated > ago(1h)
| where OperationName == "Consent to application"
| extend AppName = tostring(TargetResources[0].displayName)
| extend Properties = tostring(TargetResources[0].modifiedProperties)
| where Properties has_any (RiskyScopes)
| extend Actor = tostring(InitiatedBy.user.userPrincipalName)
| project TimeGenerated, AppName, Actor, Result, Properties`,
    sampleRows: [
      {
        TimeGenerated: '2026-12-16 15:28:19 UTC',
        AppName: 'Lab-Report-Connector-Unofficial',
        Actor: 'usr.lab0155@exemplo-lab.test',
        Result: 'success',
        Properties: 'Directory.ReadWrite.All',
      },
    ],
  },
];

export function buildSentinelArmTemplate(rule: KqlRule): string {
  return JSON.stringify(
    {
      $schema: 'https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#',
      contentVersion: '1.0.0.0',
      resources: [
        {
          type: 'Microsoft.OperationalInsights/workspaces/providers/alertRules',
          apiVersion: '2023-02-01-preview',
          name: `law-iam-lab-01/Microsoft.SecurityInsights/${rule.code.toLowerCase()}`,
          kind: 'Scheduled',
          properties: {
            displayName: `${rule.code} - ${rule.title}`,
            description: rule.summary,
            severity: rule.severity === 'Alta' ? 'High' : 'Medium',
            enabled: true,
            query: rule.kql,
            queryFrequency: rule.frequency === '5 min' ? 'PT5M' : rule.frequency === '10 min' ? 'PT10M' : 'PT15M',
            queryPeriod: rule.lookback === '15 min' ? 'PT15M' : rule.lookback === '30 min' ? 'PT30M' : 'PT1H',
            triggerOperator: 'GreaterThan',
            triggerThreshold: 0,
          },
        },
      ],
    },
    null,
    2
  );
}
