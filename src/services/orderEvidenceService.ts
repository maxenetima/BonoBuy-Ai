import { supabase } from '../lib/supabase';
import { computeExpiresAt, normalizePlanCode, type PlanCode } from '../lib/retention';

export interface OrderEvidenceRecord {
  id: string;
  tenant_id: string;
  store_connection_id: string | null;
  external_order_id: string;
  order_number: string | null;
  plan_code: PlanCode;
  client_ip: string | null;
  user_agent: string | null;
  order_placed_at: string;
  tracking_number: string | null;
  delivered_at: string | null;
  legal_hold: boolean;
  captured_at: string;
  expires_at: string | null;
}

export interface CaptureOrderEvidenceInput {
  tenantId: string;
  storeConnectionId?: string | null;
  externalOrderId: string;
  orderNumber?: string | null;
  planCode?: PlanCode | null;
  clientIp?: string | null;
  userAgent?: string | null;
  orderPlacedAt: string;
  trackingNumber?: string | null;
  deliveredAt?: string | null;
  legalHold?: boolean;
}

function getSupabaseClient() {
  if (!supabase) {
    throw new Error('Supabase client is not initialized. Check your environment variables.');
  }
  return supabase;
}

export async function listOrderEvidence(tenantId: string): Promise<OrderEvidenceRecord[]> {
  const client = getSupabaseClient();

  const { data, error } = await client
    .from('order_evidence')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('captured_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as OrderEvidenceRecord[];
}

export async function captureOrderEvidence(
  input: CaptureOrderEvidenceInput
): Promise<OrderEvidenceRecord> {
  const client = getSupabaseClient();
  const normalizedPlan = normalizePlanCode(input.planCode);
  const capturedAt = new Date().toISOString();
  const expiresAt = computeExpiresAt(capturedAt, normalizedPlan);

  const { data, error } = await client
    .from('order_evidence')
    .insert({
      tenant_id: input.tenantId,
      store_connection_id: input.storeConnectionId ?? null,
      external_order_id: input.externalOrderId,
      order_number: input.orderNumber ?? null,
      plan_code: normalizedPlan,
      client_ip: input.clientIp ?? null,
      user_agent: input.userAgent ?? null,
      order_placed_at: input.orderPlacedAt,
      tracking_number: input.trackingNumber ?? null,
      delivered_at: input.deliveredAt ?? null,
      legal_hold: input.legalHold ?? false,
      captured_at: capturedAt,
      expires_at: expiresAt,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as OrderEvidenceRecord;
}

export async function toggleOrderEvidenceLegalHold(
  evidenceId: string,
  legalHold: boolean
): Promise<OrderEvidenceRecord> {
  const client = getSupabaseClient();

  const { data, error } = await client
    .from('order_evidence')
    .update({ legal_hold: legalHold })
    .eq('id', evidenceId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as OrderEvidenceRecord;
}

export async function getOrderEvidenceByOrder(
  tenantId: string,
  orderIdentifier: string
): Promise<OrderEvidenceRecord | null> {
  const client = getSupabaseClient();
  const clean = orderIdentifier.trim().replace(/^#/, '');

  const { data, error } = await client
    .from('order_evidence')
    .select('*')
    .eq('tenant_id', tenantId)
    .or(`order_number.eq.${clean},external_order_id.eq.${clean}`)
    .order('captured_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data as OrderEvidenceRecord | null) ?? null;
}

export async function ensureEvidenceLegalHoldForDispute(
  evidenceId: string
): Promise<OrderEvidenceRecord> {
  return toggleOrderEvidenceLegalHold(evidenceId, true);
}