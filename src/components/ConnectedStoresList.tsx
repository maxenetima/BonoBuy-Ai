import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useTenant } from '../context/TenantContext';
import { MONTHLY_PLAN_STORE_LIMIT } from '../lib/planLimits';

export interface StoreConnectionItem {
  id: string;
  tenant_id: string | null;
  store_name: string;
  store_url: string;
  platform: string;
  status: string;
  created_at?: string;
}

interface ConnectedStoresListProps {
  refreshKey?: number;
}

interface TenantLike {
  id?: string | null;
}

interface TenantContextLike {
  activeTenant?: TenantLike | null;
  currentTenant?: TenantLike | null;
  tenant?: TenantLike | null;
  activeTenantId?: string | null;
  tenantId?: string | null;
}

export const ConnectedStoresList: React.FC<ConnectedStoresListProps> = ({ refreshKey = 0 }) => {
  const tenantCtx = useTenant() as unknown as TenantContextLike;
  const [stores, setStores] = useState<StoreConnectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeTenantId =
    tenantCtx?.activeTenant?.id ||
    tenantCtx?.currentTenant?.id ||
    tenantCtx?.activeTenantId ||
    tenantCtx?.tenantId ||
    tenantCtx?.tenant?.id ||
    null;

  const loadStores = useCallback(async () => {
    if (!supabase) {
      setError('Supabase client unavailable.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('store_connections')
        .select('id, tenant_id, store_name, store_url, platform, status, created_at')
        .order('created_at', { ascending: false });

      if (activeTenantId) {
        query = query.eq('tenant_id', activeTenantId);
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;

      setStores((data as StoreConnectionItem[]) || []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to load connected stores.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [activeTenantId]);

  useEffect(() => {
    void loadStores();
  }, [loadStores, refreshKey]);

  useEffect(() => {
    const handler = () => {
      void loadStores();
    };
    window.addEventListener('bonobuy:store-connected', handler);
    return () => window.removeEventListener('bonobuy:store-connected', handler);
  }, [loadStores]);

  const isLimitReached = stores.length >= MONTHLY_PLAN_STORE_LIMIT;

  return (
    <section
      style={{
        marginTop: '20px',
        borderRadius: '16px',
        backgroundColor: '#3b2a24',
        border: '1px solid rgba(212, 175, 55, 0.35)',
        padding: '20px',
        color: '#fdf8f3',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '14px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#f5c84c' }}>
            Connected Stores
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#ebd9cf' }}>
            {loading
              ? 'Loading...'
              : `${stores.length} / ${MONTHLY_PLAN_STORE_LIMIT} store(s) connected (Monthly plan)`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            void loadStores();
          }}
          disabled={loading}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid #d4af37',
            backgroundColor: '#4a362e',
            color: '#f5c84c',
            fontSize: '13px',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {!loading && isLimitReached && (
        <div
          style={{
            marginBottom: '12px',
            borderRadius: '10px',
            backgroundColor: 'rgba(245, 200, 76, 0.14)',
            border: '1px solid rgba(245, 200, 76, 0.45)',
            padding: '10px 12px',
            fontSize: '13px',
            color: '#f5c84c',
          }}
        >
          Monthly plan limit reached ({MONTHLY_PLAN_STORE_LIMIT} stores maximum). Remove a store or upgrade to add another.
        </div>
      )}

      {error && (
        <div
          style={{
            marginBottom: '12px',
            borderRadius: '10px',
            backgroundColor: 'rgba(239, 68, 68, 0.16)',
            border: '1px solid rgba(239, 68, 68, 0.45)',
            padding: '10px 12px',
            fontSize: '13px',
            color: '#fca5a5',
          }}
        >
          {error}
        </div>
      )}

      {!loading && !error && stores.length === 0 && (
        <div
          style={{
            borderRadius: '10px',
            backgroundColor: '#4a362e',
            border: '1px dashed rgba(212, 175, 55, 0.35)',
            padding: '16px',
            fontSize: '13px',
            color: '#ebd9cf',
          }}
        >
          No connected stores yet. Use Connect Existing Store to add up to {MONTHLY_PLAN_STORE_LIMIT} stores.
        </div>
      )}

      {!loading && !error && stores.length > 0 && (
        <div style={{ display: 'grid', gap: '10px' }}>
          {stores.map((store) => (
            <div
              key={store.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
                borderRadius: '12px',
                backgroundColor: '#4a362e',
                border: '1px solid rgba(212, 175, 55, 0.25)',
                padding: '12px 16px',
              }}
            >
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#fdf8f3' }}>
                  {store.store_name}
                </div>
                <div style={{ fontSize: '13px', color: '#ebd9cf', marginTop: '2px' }}>
                  {store.platform} • {store.store_url}
                </div>
              </div>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  backgroundColor: 'rgba(245, 200, 76, 0.16)',
                  color: '#f5c84c',
                  border: '1px solid rgba(212, 175, 55, 0.45)',
                  textTransform: 'uppercase',
                }}
              >
                {store.status || 'pending'}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
