export type PlanTier = "starter" | "growth" | "scale";

export interface PlanConfig {
  id: PlanTier;
  name: string;
  priceMonthlyUsd: number;
  maxStores: number;
  maxMembers: number;
  tagline: string;
  features: string[];
}

export const PLAN_CONFIGS: Record<PlanTier, PlanConfig> = {
  starter: {
    id: "starter",
    name: "Starter",
    priceMonthlyUsd: 14.99,
    maxStores: 2,
    maxMembers: 1,
    tagline: "Pou yon sèl boutik oswa kòmansman rapid",
    features: [
      "Jiska 2 boutik konekte",
      "1 manm (owner)",
      "Ekspòtasyon dosye prèv estanda",
      "Alèt debaz nan tablodbò",
    ],
  },
  growth: {
    id: "growth",
    name: "Growth",
    priceMonthlyUsd: 29.99,
    maxStores: 5,
    maxMembers: 3,
    tagline: "Plan mansyèl estanda pou machann aktif",
    features: [
      "Jiska 5 boutik konekte",
      "Jiska 3 manm ekip",
      "Sync otomatik chak 6 èdtan + tracking transpòtè",
      "Alèt imèl anvan dat limit bank",
    ],
  },
  scale: {
    id: "scale",
    name: "Scale",
    priceMonthlyUsd: 89.99,
    maxStores: 20,
    maxMembers: 15,
    tagline: "Pi efikas pou gwo volim, ajans & plizyè mak",
    features: [
      "Jiska 20 boutik konekte",
      "Jiska 15 manm + wòl detaye",
      "Webhooks an tan reyèl + pakèt prèv AI",
      "Sipò priyorite + revizyon modèl prèv",
    ],
  },
};

export const MONTHLY_PLAN_STORE_LIMIT = PLAN_CONFIGS.growth.maxStores;

export function getPlanStoreLimit(tier?: string | null): number {
  if (tier === "starter") return PLAN_CONFIGS.starter.maxStores;
  if (tier === "scale") return PLAN_CONFIGS.scale.maxStores;
  return PLAN_CONFIGS.growth.maxStores;
}
