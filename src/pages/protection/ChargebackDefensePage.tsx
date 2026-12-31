import React, { useEffect, useMemo, useState } from 'react';
import { EvidenceRetentionBadge } from '../../components/EvidenceRetentionBadge';
import { useTenant } from '../../context/TenantContext';
import {
  ensureEvidenceLegalHoldForDispute,
  getOrderEvidenceByOrder,
  listOrderEvidence,
  type OrderEvidenceRecord,
} from '../../services/orderEvidenceService';

type DefenseStatus = 'draft' | 'ready_for_review' | 'approved' | 'submitted';

interface ChargebackDefensePageProps {
  tenantId?: string;
}

function maskIpAddress(ip: string | null): string {
  if (!ip) return 'Non disponible';
  const parts = ip.split('.');
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.***.***`;
  }
  return 'IP protégée';
}

function buildDefenseDraft(
  orderRef: string,
  reasonCode: string,
  evidence: OrderEvidenceRecord | null
): string {
  if (!evidence) {
    return [
      `Dossier de défense — Commande #${orderRef || 'N/A'}`,
      `Code motif : ${reasonCode}`,
      '',
      'Aucune preuve liée trouvée dans order_evidence pour cette référence.',
      'Vérifiez le numéro de commande ou placez le dossier en attente avant soumission.',
    ].join('\n');
  }

  return [
    `Dossier de défense — Commande #${evidence.order_number || evidence.external_order_id}`,
    `Code motif : ${reasonCode}`,
    `Date de commande : ${new Date(evidence.order_placed_at).toLocaleString()}`,
    `Numéro de suivi : ${evidence.tracking_number || 'Non renseigné'}`,
    `Date de livraison : ${
      evidence.delivered_at ? new Date(evidence.delivered_at).toLocaleString() : 'En cours / Non confirmée'
    }`,
    `IP client enregistrée : ${evidence.client_ip || 'Non renseignée'}`,
    `Protection juridique (Legal Hold) : ${evidence.legal_hold ? 'ACTIF' : 'INACTIF'}`,
    `Plan de rétention : ${evidence.plan_code.toUpperCase()} (expire le ${
      evidence.expires_at ? new Date(evidence.expires_at).toLocaleDateString() : 'N/A'
    })`,
    '',
    'Résumé : La commande a été enregistrée avec horodatage et traçabilité associée. Merci de vérifier les pièces justificatives avant envoi manuel.',
  ].join('\n');
}

export const ChargebackDefensePage: React.FC<ChargebackDefensePageProps> = ({ tenantId }) => {
  const tenantContext = useTenant() as {
    activeTenantId?: string | null;
    currentTenantId?: string | null;
    tenant?: { id?: string | null } | null;
  };

  const resolvedTenantId =
    tenantId ??
    tenantContext.activeTenantId ??
    tenantContext.currentTenantId ??
    tenantContext.tenant?.id ??
    '';

  const [evidenceList, setEvidenceList] = useState<OrderEvidenceRecord[]>([]);
  const [selectedOrderRef, setSelectedOrderRef] = useState('');
  const [selectedEvidence, setSelectedEvidence] = useState<OrderEvidenceRecord | null>(null);
  const [reasonCode, setReasonCode] = useState('10.4 - Card-Present / Fraud');
  const [draftText, setDraftText] = useState('');
  const [status, setStatus] = useState<DefenseStatus>('draft');
  const [manualReviewChecked, setManualReviewChecked] = useState(false);
  const [revealIp, setRevealIp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingHold, setSavingHold] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!resolvedTenantId) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    listOrderEvidence(resolvedTenantId)
      .then((rows) => {
        if (cancelled) return;
        setEvidenceList(rows);
        if (rows.length > 0 && !selectedEvidence) {
          const first = rows[0];
          const ref = first.order_number || first.external_order_id;
          setSelectedOrderRef(ref);
          setSelectedEvidence(first);
          setDraftText(buildDefenseDraft(ref, reasonCode, first));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Impossible de charger les preuves.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedTenantId]);

  const evidenceOptions = useMemo(
    () =>
      evidenceList.map((row) => ({
        id: row.id,
        label: `#${row.order_number || row.external_order_id}`,
        value: row.order_number || row.external_order_id,
      })),
    [evidenceList]
  );

  async function handleSelectOrder(orderRef: string) {
    setSelectedOrderRef(orderRef);
    setRevealIp(false);
    setManualReviewChecked(false);
    setStatus('draft');
    setMessage(null);
    setError(null);

    if (!resolvedTenantId || !orderRef.trim()) {
      setSelectedEvidence(null);
      setDraftText(buildDefenseDraft(orderRef, reasonCode, null));
      return;
    }

    setLoading(true);
    try {
      const match = await getOrderEvidenceByOrder(resolvedTenantId, orderRef);
      setSelectedEvidence(match);
      setDraftText(buildDefenseDraft(orderRef, reasonCode, match));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la recherche de preuve.');
    } finally {
      setLoading(false);
    }
  }

  async function handleActivateLegalHold() {
    if (!selectedEvidence) {
      setError('Sélectionnez une commande avec preuve avant d’activer le Legal Hold.');
      return;
    }

    setSavingHold(true);
    setError(null);
    setMessage(null);

    try {
      const updated = await ensureEvidenceLegalHoldForDispute(selectedEvidence.id);
      setSelectedEvidence(updated);
      setEvidenceList((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      setStatus('ready_for_review');
      setDraftText(buildDefenseDraft(selectedOrderRef, reasonCode, updated));
      setMessage('Legal Hold activé : cette preuve est protégée contre la purge automatique.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’activation du Legal Hold.');
    } finally {
      setSavingHold(false);
    }
  }

  function handleRegenerateDraft() {
    setDraftText(buildDefenseDraft(selectedOrderRef, reasonCode, selectedEvidence));
    setMessage('Brouillon régénéré à partir des preuves enregistrées.');
  }

  async function handleApproveAndSubmit() {
    setError(null);
    setMessage(null);

    if (!selectedEvidence) {
      setError('Impossible de soumettre sans preuve liée à la commande.');
      return;
    }

    if (!manualReviewChecked) {
      setError('Cochez la confirmation de revue manuelle avant d’approuver et soumettre.');
      return;
    }

    setSavingHold(true);
    try {
      const protectedEvidence = selectedEvidence.legal_hold
        ? selectedEvidence
        : await ensureEvidenceLegalHoldForDispute(selectedEvidence.id);

      setSelectedEvidence(protectedEvidence);
      setEvidenceList((prev) =>
        prev.map((row) => (row.id === protectedEvidence.id ? protectedEvidence : row))
      );
      setStatus('submitted');
      setMessage(
        `Dossier #${
          protectedEvidence.order_number || protectedEvidence.external_order_id
        } approuvé et marqué comme soumis (Legal Hold actif).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la validation du dossier.');
    } finally {
      setSavingHold(false);
    }
  }

  if (!resolvedTenantId) {
    return (
      <div className="p-6 text-sm text-slate-400">
        Sélectionnez ou chargez une boutique pour préparer la défense contre les litiges.
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-white">Défense Chargeback</h1>
          <p className="text-sm text-slate-400">
            Préparation du brouillon à partir de <code>order_evidence</code>, verrouillage Legal Hold et validation manuelle.
          </p>
        </div>
        <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium uppercase text-slate-200">
          Statut : {status}
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-5 lg:col-span-1">
          <h2 className="text-sm font-semibold text-white">1. Commande & Preuve</h2>

          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400">Référence commande</label>
            <input
              type="text"
              value={selectedOrderRef}
              onChange={(e) => void handleSelectOrder(e.target.value)}
              placeholder="Ex. 1042 ou order_id"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-slate-500 focus:outline-none"
            />
          </div>

          {evidenceOptions.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400">Preuves disponibles</label>
              <select
                value={selectedOrderRef}
                onChange={(e) => void handleSelectOrder(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-slate-500 focus:outline-none"
              >
                {evidenceOptions.map((opt) => (
                  <option key={opt.id} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400">Code motif du litige</label>
            <input
              type="text"
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-slate-500 focus:outline-none"
            />
          </div>

          {loading ? (
            <p className="text-xs text-slate-400">Chargement de la preuve...</p>
          ) : selectedEvidence ? (
            <div className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-300">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-white">Rétention</span>
                <EvidenceRetentionBadge
                  planCode={selectedEvidence.plan_code}
                  expiresAt={selectedEvidence.expires_at}
                  legalHold={selectedEvidence.legal_hold}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span>IP client</span>
                <div className="flex items-center gap-2 font-mono">
                  <span>
                    {revealIp
                      ? selectedEvidence.client_ip || 'Non disponible'
                      : maskIpAddress(selectedEvidence.client_ip)}
                  </span>
                  {selectedEvidence.client_ip && (
                    <button
                      type="button"
                      onClick={() => setRevealIp((prev) => !prev)}
                      className="rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-200 hover:bg-slate-800"
                    >
                      {revealIp ? 'Masquer' : 'Afficher'}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span>Suivi</span>
                <span>{selectedEvidence.tracking_number || '—'}</span>
              </div>

              <button
                type="button"
                disabled={savingHold || selectedEvidence.legal_hold}
                onClick={() => void handleActivateLegalHold()}
                className="mt-2 w-full rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
              >
                {selectedEvidence.legal_hold
                  ? 'Legal Hold déjà actif'
                  : savingHold
                    ? 'Activation...'
                    : 'Verrouiller en Legal Hold'}
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3 text-xs text-slate-400">
              Aucune preuve trouvée pour cette référence.
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">2. Brouillon & Validation manuelle</h2>
            <button
              type="button"
              onClick={handleRegenerateDraft}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
            >
              Régénérer le brouillon
            </button>
          </div>

          <textarea
            rows={12}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3.5 font-mono text-xs text-slate-100 focus:border-slate-500 focus:outline-none"
          />

          <label className="flex items-start gap-2.5 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={manualReviewChecked}
              onChange={(e) => setManualReviewChecked(e.target.checked)}
              className="mt-0.5 rounded border-slate-600 bg-slate-900"
            />
            <span>
              Je confirme avoir vérifié manuellement les preuves, le masquage PII et la cohérence du dossier avant soumission.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setStatus('draft');
                setMessage('Brouillon enregistré localement.');
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
            >
              Enregistrer brouillon
            </button>

            <button
              type="button"
              disabled={savingHold || !selectedEvidence || !manualReviewChecked}
              onClick={() => void handleApproveAndSubmit()}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingHold ? 'Validation...' : 'Approuver & Soumettre'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChargebackDefensePage;