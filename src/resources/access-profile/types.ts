export interface PlanLimits {
  readonly maxMemories: number;
  readonly maxRequestsMonth: number;
  readonly maxOutputTokens: number | null;
  readonly maxFileSizeMb: number;
  readonly maxIngestsPerDay: number;
  readonly maxWorkspaceMembers: number;
}

export interface PlanEntitlements {
  readonly hasKnowledgeGraph: boolean;
  readonly hasWebhooks: boolean;
  readonly hasMemoryPools: boolean;
  readonly hasTemplates: boolean;
  readonly hasAdvancedAudit: boolean;
  readonly hasIngest: boolean;
  readonly hasMcpAccess: boolean;
}

export interface PlanInfo {
  readonly id: string;
  readonly tier: string;
  readonly name: string;
  readonly limits: PlanLimits;
  readonly entitlements: PlanEntitlements;
}

export interface AccessInfo {
  readonly isOwner: boolean;
  readonly permissions: readonly string[];
}

export interface AccessProfile {
  readonly plan: PlanInfo;
  readonly access: AccessInfo;
}
