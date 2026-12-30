import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';

type PlanKey = 'starter' | 'growth' | 'scale';
type AdminTab = 'overview' | 'tenants' | 'members' | 'stores' | 'security';

interface TenantRow {
  id: string;
  name: string;
  plan: PlanKey;
  status?: string;
  created_at?: string;
}

interface TenantMemberRow {
  id?: string;
  tenant_id: string;
  user_id: string;
  role: string;
  created_at?: string;
}

interface StoreConnectionRow {
  id: string;
  tenant_id: string;
  platform?: string;
  store_name?: string;
  status?: string;
  created_at?: string;
}

interface AuditLogRow {
  id: string;
  action: string;
  actor_id?: string | null;
  target_id?: string | null;
  details?: string | null;
  created_at: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

const PLAN_LABELS: Record<PlanKey, string> = {
  starter: 'Starter',
  growth: 'Growth',
  scale: 'Scale',
};

const PLAN_STORE_LIMITS: Record<PlanKey, number> = {
  starter: 1,
  growth: 3,
  scale: 10,
};

export default function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [members, setMembers] = useState<TenantMemberRow[]>([]);
  const [stores, setStores] = useState<StoreConnectionRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [hasAuditTable, setHasAuditTable] = useState(true);

  async function logAdminAction(action: string, targetId: string, details: string) {
    if (!hasAuditTable) return;
    const {
      data: { user },
    } = await sb.auth.getUser();
    const { error } = await sb.from('admin_audit_logs').insert({
      action,
      actor_id: user?.id ?? null,
      target_id: targetId,
      details,
    });
    if (!error) {
      setAuditLogs((prev) => [
        {
          id: crypto.randomUUID(),
          action,
          actor_id: user?.id ?? null,
          target_id: targetId,
          details,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  }

  async function loadSystemData() {
    setLoading(true);
    setErrorMsg(null);

    try {
      const {
        data: { user },
        error: authError,
      } = await sb.auth.getUser();

      if (authError || !user) {
        setAuthorized(false);
        setErrorMsg('Authentification requise.');
        return;
      }

      const { data: myRoles, error: roleError } = await sb
        .from('tenant_members')
        .select('tenant_id, user_id, role')
        .eq('user_id', user.id);

      if (roleError) throw new Error(roleError.message);

      const rolesList = (myRoles ?? []) as TenantMemberRow[];
      const isAdmin = rolesList.some((r) =>
        ['admin', 'owner', 'super_admin'].includes(String(r.role).toLowerCase())
      );

      if (!isAdmin) {
        setAuthorized(false);
        setErrorMsg('Acces refuse : privileges administrateur requis.');
        return;
      }

      setAuthorized(true);

      const [tenantsRes, membersRes, storesRes, logsRes] = await Promise.all([
        sb.from('tenants').select('*').order('created_at', { ascending: false }),
        sb.from('tenant_members').select('*'),
        sb.from('store_connections').select('*'),
        sb.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
      ]);

      if (tenantsRes.error) throw new Error(tenantsRes.error.message);
      if (membersRes.error) throw new Error(membersRes.error.message);
      if (storesRes.error) throw new Error(storesRes.error.message);

      setTenants((tenantsRes.data ?? []) as TenantRow[]);
      setMembers((membersRes.data ?? []) as TenantMemberRow[]);
      setStores((storesRes.data ?? []) as StoreConnectionRow[]);

      if (logsRes.error) {
        setHasAuditTable(false);
        setAuditLogs([]);
      } else {
        setHasAuditTable(true);
        setAuditLogs((logsRes.data ?? []) as AuditLogRow[]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur de chargement systeme.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSystemData();
  }, []);

  const tenantMap = useMemo(() => {
    const map = new Map<string, TenantRow>();
    for (const t of tenants) map.set(t.id, t);
    return map;
  }, [tenants]);

  const countsByTenant = useMemo(() => {
    const storesCount = new Map<string, number>();
    const membersCount = new Map<string, number>();
    for (const s of stores) storesCount.set(s.tenant_id, (storesCount.get(s.tenant_id) ?? 0) + 1);
    for (const m of members) membersCount.set(m.tenant_id, (membersCount.get(m.tenant_id) ?? 0) + 1);
    return { storesCount, membersCount };
  }, [stores, members]);

  const filteredTenants = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tenants;
    return tenants.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.plan.toLowerCase().includes(q)
    );
  }, [tenants, search]);

  async function handlePlanChange(tenantId: string, nextPlan: PlanKey) {
    setBusyKey(`plan-${tenantId}`);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const { error } = await sb.rpc('set_tenant_plan', {
        p_tenant_id: tenantId,
        p_plan: nextPlan,
      });
      if (error) throw new Error(error.message);
      setTenants((prev) => prev.map((t) => (t.id === tenantId ? { ...t, plan: nextPlan } : t)));
      setStatusMsg(`Plan mis a jour vers ${PLAN_LABELS[nextPlan]}.`);
      await logAdminAction('SET_TENANT_PLAN', tenantId, `plan=${nextPlan}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Echec du changement de plan.');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleTenantStatusToggle(tenant: TenantRow) {
    const nextStatus = tenant.status === 'suspended' ? 'active' : 'suspended';
    setBusyKey(`status-${tenant.id}`);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const { error } = await sb.from('tenants').update({ status: nextStatus }).eq('id', tenant.id);
      if (error) throw new Error(error.message);
      setTenants((prev) =>
        prev.map((t) => (t.id === tenant.id ? { ...t, status: nextStatus } : t))
      );
      setStatusMsg(`Tenant ${tenant.name} passe en ${nextStatus}.`);
      await logAdminAction('TOGGLE_TENANT_STATUS', tenant.id, `status=${nextStatus}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Impossible de modifier le statut.');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleRoleChange(member: TenantMemberRow, nextRole: string) {
    const key = `role-${member.tenant_id}-${member.user_id}`;
    setBusyKey(key);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const { error } = await sb
        .from('tenant_members')
        .update({ role: nextRole })
        .eq('tenant_id', member.tenant_id)
        .eq('user_id', member.user_id);
      if (error) throw new Error(error.message);
      setMembers((prev) =>
        prev.map((m) =>
          m.tenant_id === member.tenant_id && m.user_id === member.user_id
            ? { ...m, role: nextRole }
            : m
        )
      );
      setStatusMsg(`Role mis a jour vers ${nextRole}.`);
      await logAdminAction(
        'UPDATE_MEMBER_ROLE',
        member.user_id,
        `tenant=${member.tenant_id}, role=${nextRole}`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Echec de mise a jour du role.');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleStoreStatusChange(store: StoreConnectionRow, nextStatus: string) {
    setBusyKey(`store-${store.id}`);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const { error } = await sb
        .from('store_connections')
        .update({ status: nextStatus })
        .eq('id', store.id);
      if (error) throw new Error(error.message);
      setStores((prev) =>
        prev.map((s) => (s.id === store.id ? { ...s, status: nextStatus } : s))
      );
      setStatusMsg(`Boutique mise en ${nextStatus}.`);
      await logAdminAction('UPDATE_STORE_STATUS', store.id, `status=${nextStatus}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Echec de mise a jour boutique.');
    } finally {
      setBusyKey(null);
    }
  }

  if (loading) {
    return <div className="p-6 text-sm text-neutral-300">Chargement du controle systeme...</div>;
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-5 text-red-200">
          <h1 className="text-lg font-semibold">Acces refuse</h1>
          <p className="mt-2 text-sm">{errorMsg ?? 'Droits insuffisants.'}</p>
        </div>
      </div>
    );
  }

  const overQuotaTenants = tenants.filter((t) => {
    const count = countsByTenant.storesCount.get(t.id) ?? 0;
    return count > (PLAN_STORE_LIMITS[t.plan] ?? 1);
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 text-neutral-100">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Centre de controle systeme - BonoBuy-Ai</h1>
          <p className="text-sm text-neutral-400">
            Tenants, plans, roles membres, boutiques connectees et journal d audit.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSystemData()}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium hover:bg-neutral-800"
        >
          Actualiser tout
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-neutral-800 pb-3">
        {(
          [
            ['overview', 'Vue globale'],
            ['tenants', `Tenants (${tenants.length})`],
            ['members', `Membres (${members.length})`],
            ['stores', `Boutiques (${stores.length})`],
            ['security', 'Securite & Audit'],
          ] as Array<[AdminTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium ${
              tab === key
                ? 'bg-neutral-100 text-neutral-950'
                : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {errorMsg}
        </div>
      )}

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <div className="text-xs uppercase text-neutral-400">Tenants</div>
            <div className="mt-1 text-2xl font-bold">{tenants.length}</div>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <div className="text-xs uppercase text-neutral-400">Membres</div>
            <div className="mt-1 text-2xl font-bold">{members.length}</div>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <div className="text-xs uppercase text-neutral-400">Boutiques</div>
            <div className="mt-1 text-2xl font-bold">{stores.length}</div>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4">
            <div className="text-xs uppercase text-neutral-400">Depassements quota</div>
            <div className="mt-1 text-2xl font-bold text-amber-300">
              {overQuotaTenants.length}
            </div>
          </div>
        </div>
      )}

      {tab === 'tenants' && (
        <div className="space-y-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par nom, ID ou plan..."
            className="w-full max-w-md rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm"
          />
          <div className="overflow-x-auto rounded-xl border border-neutral-800">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-800 bg-neutral-900 text-xs uppercase text-neutral-400">
                <tr>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Membres / Boutiques</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/80">
                {filteredTenants.map((t) => {
                  const sCount = countsByTenant.storesCount.get(t.id) ?? 0;
                  const mCount = countsByTenant.membersCount.get(t.id) ?? 0;
                  const limit = PLAN_STORE_LIMITS[t.plan] ?? 1;
                  return (
                    <tr key={t.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium">{t.name}</div>
                        <div className="font-mono text-xs text-neutral-500">{t.id}</div>
                      </td>
                      <td className="px-4 py-3">
                        {mCount} membres •{' '}
                        <span className={sCount > limit ? 'font-semibold text-amber-300' : ''}>
                          {sCount}/{limit} boutiques
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={t.plan}
                          disabled={busyKey === `plan-${t.id}`}
                          onChange={(e) => void handlePlanChange(t.id, e.target.value as PlanKey)}
                          className="rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1.5"
                        >
                          <option value="starter">Starter</option>
                          <option value="growth">Growth</option>
                          <option value="scale">Scale</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={busyKey === `status-${t.id}`}
                          onClick={() => void handleTenantStatusToggle(t)}
                          className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs hover:bg-neutral-800"
                        >
                          {t.status === 'suspended' ? 'Reactiver' : 'Suspendre'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'members' && (
        <div className="overflow-x-auto rounded-xl border border-neutral-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-800 bg-neutral-900 text-xs uppercase text-neutral-400">
              <tr>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80">
              {members.map((m, idx) => (
                <tr key={`${m.tenant_id}-${m.user_id}-${idx}`}>
                  <td className="px-4 py-3">
                    {tenantMap.get(m.tenant_id)?.name ?? m.tenant_id}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{m.user_id}</td>
                  <td className="px-4 py-3">
                    <select
                      value={m.role}
                      disabled={busyKey === `role-${m.tenant_id}-${m.user_id}`}
                      onChange={(e) => void handleRoleChange(m, e.target.value)}
                      className="rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1.5"
                    >
                      <option value="member">member</option>
                      <option value="admin">admin</option>
                      <option value="owner">owner</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'stores' && (
        <div className="overflow-x-auto rounded-xl border border-neutral-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-800 bg-neutral-900 text-xs uppercase text-neutral-400">
              <tr>
                <th className="px-4 py-3">Boutique</th>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80">
              {stores.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{s.store_name ?? s.id}</div>
                    <div className="text-xs text-neutral-500">{s.platform ?? 'store'}</div>
                  </td>
                  <td className="px-4 py-3">{tenantMap.get(s.tenant_id)?.name ?? s.tenant_id}</td>
                  <td className="px-4 py-3">{s.status ?? 'active'}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={busyKey === `store-${s.id}`}
                      onClick={() =>
                        void handleStoreStatusChange(
                          s,
                          s.status === 'disabled' ? 'active' : 'disabled'
                        )
                      }
                      className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs hover:bg-neutral-800"
                    >
                      {s.status === 'disabled' ? 'Reactiver' : 'Desactiver'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'security' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 text-sm text-neutral-300">
            <div className="font-semibold text-neutral-100">Garde-fous systeme actifs</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-neutral-400">
              <li>Quotas boutiques controles par le trigger SQL enforce_store_connection_limit.</li>
              <li>Changements de plan executes via la RPC set_tenant_plan.</li>
              <li>Isolation multi-tenant garantie par RLS sur tenants, tenant_members et store_connections.</li>
            </ul>
          </div>

          {!hasAuditTable ? (
            <div className="rounded-lg border border-amber-500/40 bg-amber-950/20 p-4 text-sm text-amber-200">
              Table admin_audit_logs absente : creez-la dans Supabase pour tracer chaque action admin.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-neutral-800">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-800 bg-neutral-900 text-xs uppercase text-neutral-400">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Cible</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/80">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 text-xs text-neutral-400">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                      <td className="px-4 py-3 font-mono text-xs">{log.target_id ?? '-'}</td>
                      <td className="px-4 py-3 text-xs">{log.details ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}