import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface CreateStoreModalProps {
  onStoreCreated?: (storeId: string) => void;
}

export const CreateStoreModal: React.FC<CreateStoreModalProps> = ({ onStoreCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supabase) {
      setError('Connexion Supabase indisponible. Vérifiez .env.local.');
      return;
    }
    if (!storeName.trim()) {
      setError('Veuillez renseigner le nom de la boutique.');
      return;
    }

    try {
      setLoading(true);
      const { data: newStoreId, error: rpcError } = await supabase.rpc(
        'create_store_with_owner',
        { store_name: storeName.trim() }
      );
      if (rpcError) throw rpcError;

      setSuccess(`Boutique "${storeName.trim()}" créée avec succès.`);
      setStoreName('');
      onStoreCreated?.(newStoreId);
      setTimeout(() => { setIsOpen(false); setSuccess(null); window.location.reload(); }, 900);
    } catch (err: any) {
      setError(err?.message || 'Erreur lors de la création de la boutique.');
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
          border: '1px solid #f5c84c',
          background: 'linear-gradient(135deg, #f5c84c 0%, #d4af37 55%, #b38b22 100%)',
          color: '#241814',
          fontSize: '14px',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(212, 175, 55, 0.3)',
        }}
      >
        + Create Store
      </button>

      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(24, 15, 12, 0.8)', backdropFilter: 'blur(6px)', padding: '16px' }}>
          <div style={{ width: '100%', maxWidth: '440px', borderRadius: '16px', backgroundColor: '#3b2a24', border: '1px solid rgba(212, 175, 55, 0.35)', padding: '24px', boxShadow: '0 24px 48px rgba(0, 0, 0, 0.55)', color: '#fdf8f3' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Create a New Store</h2>
              <button type="button" onClick={() => setIsOpen(false)} disabled={loading} style={{ background: 'transparent', border: 'none', color: '#f5c84c', fontSize: '22px', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleCreateStore} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#ebd9cf', marginBottom: '6px' }}>Store Name</label>
                <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Ex: Qonika" disabled={loading} autoFocus style={{ width: '100%', boxSizing: 'border-box', borderRadius: '10px', backgroundColor: '#4a362e', border: '1px solid rgba(212, 175, 55, 0.35)', padding: '10px 12px', color: '#fdf8f3', fontSize: '14px' }} />
              </div>
              {error && <div style={{ borderRadius: '10px', backgroundColor: 'rgba(239, 68, 68, 0.16)', border: '1px solid rgba(239, 68, 68, 0.45)', padding: '10px 12px', fontSize: '13px', color: '#fca5a5' }}>{error}</div>}
              {success && <div style={{ borderRadius: '10px', backgroundColor: 'rgba(212, 175, 55, 0.18)', border: '1px solid rgba(212, 175, 55, 0.45)', padding: '10px 12px', fontSize: '13px', color: '#f5c84c' }}>{success}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                <button type="button" onClick={() => setIsOpen(false)} disabled={loading} style={{ padding: '10px 16px', borderRadius: '10px', border: '1px solid rgba(212, 175, 55, 0.35)', backgroundColor: '#4a362e', color: '#ebd9cf', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={loading} style={{ padding: '10px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #f5c84c 0%, #d4af37 100%)', color: '#241814', fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer' }}>{loading ? 'Creating...' : 'Create Store'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
