import { getDaysRemaining, normalizePlanCode, PLAN_RETENTION_RULES } from '../lib/retention';
import { useUiLang, type UiLang } from '../lib/i18n';

interface EvidenceRetentionBadgeProps {
  planCode?: string | null;
  expiresAt?: string | null;
  legalHold?: boolean;
}

const BADGE_COPY: Record<
  UiLang,
  {
    legalHoldActive: string;
    dayUnit: string;
  }
> = {
  fr: {
    legalHoldActive: 'Legal Hold (Litige actif)',
    dayUnit: 'j',
  },
  en: {
    legalHoldActive: 'Legal Hold (Active dispute)',
    dayUnit: 'd',
  },
  es: {
    legalHoldActive: 'Legal Hold (Disputa activa)',
    dayUnit: 'd',
  },
};

export function EvidenceRetentionBadge({
  planCode,
  expiresAt,
  legalHold = false,
}: EvidenceRetentionBadgeProps) {
  const [lang] = useUiLang();
  const copy = BADGE_COPY[lang] ?? BADGE_COPY.fr;

  const rule = PLAN_RETENTION_RULES[normalizePlanCode(planCode)];
  const daysLeft = getDaysRemaining(expiresAt);

  if (legalHold) {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
        {copy.legalHoldActive}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-slate-500/15 px-2.5 py-0.5 text-xs font-medium text-slate-200">
      {rule.label} · {daysLeft}
      {copy.dayUnit} / {rule.retentionDays}
      {copy.dayUnit}
    </span>
  );
}