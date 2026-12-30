import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useTenant } from '../context/TenantContext';

interface ConnectStoreModalProps {
  onStoreConnected?: () => void;
}

export const ConnectStoreModal: React.FC<ConnectStoreModalProps> = ({ onStoreConnected }) => {
  const tenantCtx = useTenant() as any;
  const [isOpen, setIsOpen] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [storeUrl, setStoreUrl] = useState('');
  const [platform, setPlatform] = useState<'shopify' | 'woocommerce' | 'custom'>('shopify');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const normalizeUrl = (raw: string) => {
    const cleaned = raw.trim().replace(/\/+$/, '');
    if (!cleaned) return '';
    return /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  };

  const resolveOrCreateTenantId = async (fallbackName: string): Promise<string | null> => {
    if (!supabase) return null;

    const { data: rpcTenantId, error: rpcErr } = await supabase.rpc('ensure_user_tenant', {
      store_name: fallbackName,
    });
    if (!rpcErr && rpcTenantId) {
      return String(rpcTenantId);
    }

    const fromContext =
      tenantCtx?.activeTenant?.id ||
      tenantCtx?.currentTenant?.id ||
      tenantCtx?.activeTenantId ||
      tenantCtx?.tenantId ||
      tenantCtx?.tenant?.id ||
      null;
    if (fromContext) return fromContext;

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    if (userId) {
      const { data: memberRow } = await supabase
        .from('tenant_members')
        .select('tenant_id')
        .eq('user_id', userId)
        .limit(1)
        .maybeSingle();
      if (memberRow?.tenant_id) return memberRow.tenant_id;
    }

    const { data: tenantRow } = await supabase.from('tenants').select('id').limit(1).maybeSingle();
    if (tenantRow?.id) return tenantRow.id;

    return null;
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supabase) {
      setError('Supabase pa disponib. Verifye .env.local.');
      return;
    }

    const cleanName = storeName.trim();
    const normalizedUrl = normalizeUrl(storeUrl);

    if (!cleanName || !normalizedUrl) {
      setError('Mete non stò a ak URL la.');
      return;
    }

    try {
      setLoading(true);
      const tenantId = await resolveOrCreateTenantId(cleanName);
      if (!tenantId) {
        setError('Pa ka kreye espas (tenant) pou kont sa a. Verifye koneksyon oswa RLS.');
        return;
      }

      const { error: upsertError } = await supabase
        .from('store_connections')
        .upsert(
          {
            tenant_id: tenantId,
            store_name: cleanName,
            store_url: normalizedUrl,
            platform,
            status: 'pending',
          },
          { onConflict: 'tenant_id,store_url' }
        );

      if (upsertError) throw upsertError;

      setSuccess(`Stò "${cleanName}" konekte ak siksè.`);
      setStoreName('');
      setStoreUrl('');
      window.dispatchEvent(new Event('bonobuy:store-connected'));
      onStoreConnected?.();

      setTimeout(() => {
        setIsOpen(false);
        setSuccess(null);
      }, 600);
    } catch (err: any) {
      setError(err?.message || 'Erè pandan koneksyon stò a.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        style={{
          padding: '10px 18px',
          borderRadius: '10px',
          border: '1px solid #d4af37',
          backgroundColor: '#4a362e',
          color: '#f5c84c',
          fontSize: '14px',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Connect Existing Store
      </button>

      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(24, 15, 12, 0.8)',
            backdropFilter: 'blur(6px)',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              borderRadius: '16px',
              backgroundColor: '#3b2a24',
              border: '1px solid rgba(212, 175, 55, 0.35)',
              padding: '24px',
              boxShadow: '0 24px 48px rgba(0, 0, 0, 0.55)',
              color: '#fdf8f3',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Connect Existing Store</h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={loading}
                style={{ background: 'transparent', border: 'none', color: '#f5c84c', fontSize: '22px', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleConnect} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#ebd9cf', marginBottom: '6px' }}>
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as 'shopify' | 'woocommerce' | 'custom')}
                  disabled={loading}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    borderRadius: '10px',
                    backgroundColor: '#4a362e',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    padding: '10px 12px',
                    color: '#fdf8f3',
                    fontSize: '14px',
                  }}
                >
                  <option value="shopify">Shopify</option>
                  <option value="woocommerce">WooCommerce</option>
                  <option value="custom">Custom / BONOBUY</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#ebd9cf', marginBottom: '6px' }}>
                  Store Name
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Ex: Elsoka"
                  disabled={loading}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    borderRadius: '10px',
                    backgroundColor: '#4a362e',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    padding: '10px 12px',
                    color: '#fdf8f3',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#ebd9cf', marginBottom: '6px' }}>
                  Store URL
                </label>
                <input
                  type="text"
                  value={storeUrl}
                  onChange={(e) => setStoreUrl(e.target.value)}
                  placeholder="https://elsoka.com"
                  disabled={loading}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    borderRadius: '10px',
                    backgroundColor: '#4a362e',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    padding: '10px 12px',
                    color: '#fdf8f3',
                    fontSize: '14px',
                  }}
                />
              </div>
              {error && (
                <div
                  style={{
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
              {success && (
                <div
                  style={{
                    borderRadius: '10px',
                    backgroundColor: 'rgba(212, 175, 55, 0.18)',
                    border: '1px solid rgba(212, 175, 55, 0.45)',
                    padding: '10px 12px',
                    fontSize: '13px',
                    color: '#f5c84c',
                  }}
                >
                  {success}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    backgroundColor: '#4a362e',
                    color: '#ebd9cf',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #f5c84c 0%, #d4af37 100%)',
                    color: '#241814',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                  }}
                >
                  {loading ? 'Connecting...' : 'Connect Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
