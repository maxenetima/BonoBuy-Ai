import { useEffect, useMemo, useState } from 'react';
import { EvidenceRetentionBadge } from '../../components/EvidenceRetentionBadge';
import { TRANSLATIONS, useUiLang, type UiLang } from '../../lib/i18n';
import {
  listOrderEvidence,
  toggleOrderEvidenceLegalHold,
  type OrderEvidenceRecord,
} from '../../services/orderEvidenceService';

interface EvidenceManagementPageProps {
  tenantId: string;
}

type StatusFilter = 'all' | 'legal_hold' | 'standard';

const LOCALE_MAP: Record<UiLang, string> = {
  fr: 'fr-FR',
  en: 'en-US',
  es: 'es-ES',
};

function maskIpAddress(ip: string | null, t: (typeof TRANSLATIONS)[UiLang]): string {
  if (!ip) return t.unavailable;
  const parts = ip.split('.');
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.***.***`;
  }
  return t.protectedIp;
}

export function EvidenceManagementPage({ tenantId }: EvidenceManagementPageProps) {
  const [lang, setLang] = useUiLang();
  const t = TRANSLATIONS[lang];

  const [records, setRecords] = useState<OrderEvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [revealedIps, setRevealedIps] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadEvidence() {
    setLoading(true);
    setError(null);
    try {
      const rows = await listOrderEvidence(tenantId);
      setRecords(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (tenantId) {
      void loadEvidence();
    }
  }, [tenantId]);

  function toggleRevealIp(id: string) {
    setRevealedIps((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleToggleLegalHold(record: OrderEvidenceRecord) {
    setBusyId(record.id);
    setError(null);
    try {
      const updated = await toggleOrderEvidenceLegalHold(record.id, !record.legal_hold);
      setRecords((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.holdError);
    } finally {
      setBusyId(null);
    }
  }

  const filteredRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return records.filter((row) => {
      if (statusFilter === 'legal_hold' && !row.legal_hold) return false;
      if (statusFilter === 'standard' && row.legal_hold) return false;

      if (!query) return true;

      const haystacks = [
        row.order_number ?? '',
        row.external_order_id ?? '',
        row.tracking_number ?? '',
        row.client_ip ?? '',
      ];

      return haystacks.some((value) => value.toLowerCase().includes(query));
    });
  }, [records, searchTerm, statusFilter]);

  const legalHoldCount = useMemo(
    () => records.filter((row) => row.legal_hold).length,
    [records]
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-white">{t.evidenceTitle}</h1>
          <p className="text-sm text-slate-400">{t.evidenceSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1 text-xs">
            {(['fr', 'en', 'es'] as UiLang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded px-2 py-1 uppercase ${
                  lang === code ? 'bg-slate-700 font-semibold text-white' : 'text-slate-400'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200">
            {t.legalHoldLabel}: {legalHoldCount}
          </span>

          <button
            type="button"
            onClick={() => void loadEvidence()}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 hover:bg-slate-800"
          >
            {t.refresh}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
        />

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/80 p-1 text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`rounded-md px-3 py-1.5 ${
              statusFilter === 'all'
                ? 'bg-slate-800 font-medium text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.all} ({records.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('legal_hold')}
            className={`rounded-md px-3 py-1.5 ${
              statusFilter === 'legal_hold'
                ? 'bg-amber-500/20 font-medium text-amber-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.legalHoldLabel} ({legalHoldCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('standard')}
            className={`rounded-md px-3 py-1.5 ${
              statusFilter === 'standard'
                ? 'bg-slate-800 font-medium text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.standard} ({records.length - legalHoldCount})
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          {t.loading}
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
          {t.emptyFilter}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
            <thead className="bg-slate-900/90 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">{t.order}</th>
                <th className="px-4 py-3">{t.clientIp}</th>
                <th className="px-4 py-3">{t.orderDate}</th>
                <th className="px-4 py-3">{t.tracking}</th>
                <th className="px-4 py-3">{t.retention}</th>
                <th className="px-4 py-3 text-right">{t.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {filteredRecords.map((row) => {
                const isRevealed = Boolean(revealedIps[row.id]);
                const isBusy = busyId === row.id;

                return (
                  <tr key={row.id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-3 font-medium">
                      #{row.order_number || row.external_order_id}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span>
                          {isRevealed ? row.client_ip || t.unavailable : maskIpAddress(row.client_ip, t)}
                        </span>
                        {row.client_ip && (
                          <button
                            type="button"
                            onClick={() => toggleRevealIp(row.id)}
                            className="rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-800"
                          >
                            {isRevealed ? t.hide : t.reveal}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {new Date(row.order_placed_at).toLocaleString(LOCALE_MAP[lang])}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {row.tracking_number || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <EvidenceRetentionBadge
                        planCode={row.plan_code}
                        expiresAt={row.expires_at}
                        legalHold={row.legal_hold}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleLegalHold(row)}
                        className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
                      >
                        {isBusy
                          ? t.updating
                          : row.legal_hold
                            ? t.releaseLegalHold
                            : t.setLegalHold}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default EvidenceManagementPage;