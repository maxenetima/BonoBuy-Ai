import { useEffect, useState } from 'react';

export type UiLang = 'fr' | 'en' | 'es';

const STORAGE_KEY = 'bonobuy_ui_lang';
export const LANG_CHANGE_EVENT = 'bonobuy:lang-change';

export function getUiLang(): UiLang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fr' || saved === 'en' || saved === 'es') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'fr';
}

export function setUiLang(lang: UiLang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
    window.dispatchEvent(new CustomEvent<UiLang>(LANG_CHANGE_EVENT, { detail: lang }));
  } catch {
    // ignore storage errors
  }
}

export function useUiLang(): [UiLang, (lang: UiLang) => void] {
  const [lang, setLangState] = useState<UiLang>(() => getUiLang());

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setLangState(getUiLang());
      }
    };

    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<UiLang>).detail;
      if (detail === 'fr' || detail === 'en' || detail === 'es') {
        setLangState(detail);
      } else {
        setLangState(getUiLang());
      }
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener(LANG_CHANGE_EVENT, onCustom);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(LANG_CHANGE_EVENT, onCustom);
    };
  }, []);

  const updateLang = (next: UiLang) => {
    setUiLang(next);
    setLangState(next);
  };

  return [lang, updateLang];
}

export const TRANSLATIONS = {
  fr: {
    selectStoreEvidence: 'Sélectionnez ou chargez une boutique pour afficher les preuves de commande.',
    evidenceTitle: 'Gestion des preuves de commande',
    evidenceSubtitle: 'Rétention automatique (15 / 30 / 90 jours), IP masquée par défaut et Legal Hold.',
    legalHoldLabel: 'Legal Hold',
    refresh: 'Actualiser',
    searchPlaceholder: 'Rechercher #commande, suivi ou IP...',
    all: 'Tout',
    standard: 'Standard',
    loading: 'Chargement des preuves de commande...',
    emptyFilter: 'Aucune preuve de commande ne correspond à ce filtre.',
    order: 'Commande',
    clientIp: 'IP client',
    orderDate: 'Date de commande',
    tracking: 'Suivi',
    retention: 'Rétention',
    action: 'Action',
    unavailable: 'Non disponible',
    protectedIp: 'IP protégée',
    reveal: 'Afficher',
    hide: 'Masquer',
    updating: 'Mise à jour...',
    releaseLegalHold: 'Retirer Legal Hold',
    setLegalHold: 'Activer Legal Hold',
    loadError: 'Erreur lors du chargement des preuves.',
    holdError: 'Impossible de mettre à jour le Legal Hold.',
    overviewGroup: 'APERÇU',
    protectionGroup: 'PROTECTION',
    operationsGroup: 'OPÉRATIONS',
    businessGroup: 'ACTIVITÉ',
    insightsGroup: 'ANALYSES',
    systemGroup: 'SYSTÈME',
    executiveDashboard: 'Tableau de bord exécutif',
    notConnected: 'Non connecté',
    connected: 'Connecté',
    globalSearchModules: 'Recherche globale de modules...',
    responseLanguage: 'Langue de réponse',
    totalTransactions: 'Transactions totales',
    totalChargebacks: 'Rétrofacturations totales',
    chargebacksWon: 'Rétrofacturations gagnées',
    chargebacksLost: 'Rétrofacturations perdues',
    pendingDisputes: 'Litiges en attente',
    fraudAlerts: 'Alertes de fraude',
    activeStores: 'Boutiques actives',
    platformRevenue: 'Revenus de la plateforme',
    demoFixture: 'Données démo',
    verifiedOutcomes: 'Résultats vérifiés',
    evidenceCheck: 'Vérification preuves',
    reviewRequired: 'Révision requise',
    noLiveBilling: 'Aucune facturation live',
    noDataAvailable: 'Aucune donnée disponible',
  },
  en: {
    selectStoreEvidence: 'Select or load a store to view order evidence.',
    evidenceTitle: 'Order Evidence Management',
    evidenceSubtitle: 'Plan-based retention (15 / 30 / 90 days), masked IP by default, and Legal Hold.',
    legalHoldLabel: 'Legal Hold',
    refresh: 'Refresh',
    searchPlaceholder: 'Search #order, tracking, or IP...',
    all: 'All',
    standard: 'Standard',
    loading: 'Loading order evidence...',
    emptyFilter: 'No order evidence matches this filter.',
    order: 'Order',
    clientIp: 'Client IP',
    orderDate: 'Order Date',
    tracking: 'Tracking',
    retention: 'Retention',
    action: 'Action',
    unavailable: 'Unavailable',
    protectedIp: 'Protected IP',
    reveal: 'Reveal',
    hide: 'Hide',
    updating: 'Updating...',
    releaseLegalHold: 'Release Legal Hold',
    setLegalHold: 'Set Legal Hold',
    loadError: 'Failed to load evidence records.',
    holdError: 'Failed to update Legal Hold.',
    overviewGroup: 'OVERVIEW',
    protectionGroup: 'PROTECTION',
    operationsGroup: 'OPERATIONS',
    businessGroup: 'BUSINESS',
    insightsGroup: 'INSIGHTS',
    systemGroup: 'SYSTEM',
    executiveDashboard: 'Executive Dashboard',
    notConnected: 'Not Connected',
    connected: 'Connected',
    globalSearchModules: 'Global search modules...',
    responseLanguage: 'Response language',
    totalTransactions: 'Total Transactions',
    totalChargebacks: 'Total Chargebacks',
    chargebacksWon: 'Chargebacks Won',
    chargebacksLost: 'Chargebacks Lost',
    pendingDisputes: 'Pending Disputes',
    fraudAlerts: 'Fraud Alerts',
    activeStores: 'Active Stores',
    platformRevenue: 'Platform Revenue',
    demoFixture: 'DEMO fixture',
    verifiedOutcomes: 'Verified outcomes',
    evidenceCheck: 'Evidence check',
    reviewRequired: 'Review required',
    noLiveBilling: 'No live billing',
    noDataAvailable: 'No Data Available',
  },
  es: {
    selectStoreEvidence: 'Selecciona o carga una tienda para ver las pruebas del pedido.',
    evidenceTitle: 'Gestión de pruebas de pedidos',
    evidenceSubtitle: 'Retención automática (15 / 30 / 90 días), IP oculta por defecto y Legal Hold.',
    legalHoldLabel: 'Legal Hold',
    refresh: 'Actualizar',
    searchPlaceholder: 'Buscar #pedido, seguimiento o IP...',
    all: 'Todo',
    standard: 'Estándar',
    loading: 'Cargando pruebas de pedidos...',
    emptyFilter: 'Ninguna prueba de pedido coincide con este filtro.',
    order: 'Pedido',
    clientIp: 'IP del cliente',
    orderDate: 'Fecha del pedido',
    tracking: 'Seguimiento',
    retention: 'Retención',
    action: 'Acción',
    unavailable: 'No disponible',
    protectedIp: 'IP protegida',
    reveal: 'Mostrar',
    hide: 'Ocultar',
    updating: 'Actualizando...',
    releaseLegalHold: 'Liberar Legal Hold',
    setLegalHold: 'Activar Legal Hold',
    loadError: 'Error al cargar las pruebas.',
    holdError: 'No se pudo actualizar el Legal Hold.',
    overviewGroup: 'RESUMEN',
    protectionGroup: 'PROTECCIÓN',
    operationsGroup: 'OPERACIONES',
    businessGroup: 'NEGOCIO',
    insightsGroup: 'INFORMES',
    systemGroup: 'SISTEMA',
    executiveDashboard: 'Panel ejecutivo',
    notConnected: 'No conectado',
    connected: 'Conectado',
    globalSearchModules: 'Buscar módulos...',
    responseLanguage: 'Idioma de respuesta',
    totalTransactions: 'Transacciones totales',
    totalChargebacks: 'Contracargos totales',
    chargebacksWon: 'Contracargos ganados',
    chargebacksLost: 'Contracargos perdidos',
    pendingDisputes: 'Disputas pendientes',
    fraudAlerts: 'Alertas de fraude',
    activeStores: 'Tiendas activas',
    platformRevenue: 'Ingresos de la plataforma',
    demoFixture: 'Datos demo',
    verifiedOutcomes: 'Resultados verificados',
    evidenceCheck: 'Revisión de pruebas',
    reviewRequired: 'Revisión requerida',
    noLiveBilling: 'Sin facturación en vivo',
    noDataAvailable: 'Sin datos disponibles',
  },
} as const;