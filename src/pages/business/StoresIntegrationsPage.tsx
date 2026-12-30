import { CreateStoreModal } from '../../components/CreateStoreModal';
import { ConnectStoreModal } from '../../components/ConnectStoreModal';

export default function StoresIntegrationsPage() {
  return (
    <div style={{ padding: '32px', color: '#fdf8f3', maxWidth: '1200px', margin: '0 auto', backgroundColor: '#3b2a24', borderRadius: '16px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          paddingBottom: '24px',
          borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
        }}
      >
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, margin: 0, letterSpacing: '-0.02em', color: '#fdf8f3' }}>
            Stores &amp; Integrations
          </h1>
          <p style={{ fontSize: '14px', color: '#d6c3b8', margin: '6px 0 0 0' }}>
            Connect BONOBUY, Shopify, or WooCommerce. Shows Not Connected until verified.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <ConnectStoreModal />
          <CreateStoreModal />
        </div>
      </div>
    </div>
  );
}
