export type PlanCode = 'starter_14_99' | 'growth_29_99' | 'enterprise_89_99';

export interface PlanRetentionRule {
  code: PlanCode;
  label: string;
  priceUsd: number;
  retentionDays: number;
}

export const PLAN_RETENTION_RULES: Record<PlanCode, PlanRetentionRule> = {
  starter_14_99: {
    code: 'starter_14_99',
    label: 'Starter',
    priceUsd: 14.99,
    retentionDays: 15,
  },
  growth_29_99: {
    code: 'growth_29_99',
    label: 'Growth',
    priceUsd: 29.99,
    retentionDays: 30,
  },
  enterprise_89_99: {
    code: 'enterprise_89_99',
    label: 'Enterprise',
    priceUsd: 89.99,
    retentionDays: 90,
  },
};

export function normalizePlanCode(planCode?: string | null): PlanCode {
  if (planCode === 'growth_29_99' || planCode === 'enterprise_89_99') {
    return planCode;
  }
  return 'starter_14_99';
}

export function computeExpiresAt(capturedAtIso: string, planCode?: string | null): string {
  const rule = PLAN_RETENTION_RULES[normalizePlanCode(planCode)];
  const base = new Date(capturedAtIso).getTime();
  return new Date(base + rule.retentionDays * 24 * 60 * 60 * 1000).toISOString();
}

export function getDaysRemaining(expiresAtIso: string | null | undefined): number {
  if (!expiresAtIso) return 0;
  const diffMs = new Date(expiresAtIso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
}