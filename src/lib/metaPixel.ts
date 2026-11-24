/**
 * Meta (Facebook) Pixel and Conversions API (CAPI) Integration
 * Supports both client-side fbq event tracking and server-side Conversions API reporting.
 */

export interface MetaConversionPayload {
  event_name?: string;
  user_data?: {
    email?: string;
    phone?: string;
    client_ip_address?: string;
    client_user_agent?: string;
    fbp?: string;
    fbc?: string;
    external_id?: string;
  };
  custom_data?: {
    currency?: string;
    value?: number;
    contents?: Array<{
      id: string;
      quantity?: number;
      item_price?: number;
    }>;
    content_name?: string;
    content_category?: string;
    status?: string;
    billing_cycle?: string;
    [key: string]: any;
  };
  event_source_url?: string;
  action_source?: string;
  event_id?: string;
}

// Extract _fbp cookie if present
function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : undefined;
}

/**
 * Report an event to Meta Conversions API (server-side) and Meta Pixel (client-side)
 */
export async function reportMetaConversionEvent(payload: MetaConversionPayload) {
  const eventName = payload.event_name || 'upgrade_clicked';
  const eventId = payload.event_id || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // 1. Trigger client-side Meta Pixel event if available
  try {
    if (typeof window !== 'undefined' && typeof (window as any).fbq === 'function') {
      const fbq = (window as any).fbq;
      fbq('trackCustom', eventName, {
        ...(payload.custom_data || {}),
        event_id: eventId
      });
    }
  } catch (pixelErr) {
    console.warn('[Meta Pixel] Client fbq dispatch notice:', pixelErr);
  }

  // 2. Trigger server-side Meta Conversions API (CAPI)
  try {
    const fbp = getCookie('_fbp');
    const fbc = getCookie('_fbc');

    const enrichedUserData = {
      ...(payload.user_data || {}),
      ...(fbp ? { fbp } : {}),
      ...(fbc ? { fbc } : {}),
      client_user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : ''
    };

    const requestBody = {
      event_name: eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_source_url: payload.event_source_url || (typeof window !== 'undefined' ? window.location.href : ''),
      action_source: payload.action_source || 'website',
      event_id: eventId,
      user_data: enrichedUserData,
      custom_data: payload.custom_data || {}
    };

    const res = await fetch('/api/meta/conversion-event', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      console.warn('[Meta CAPI] Server returned non-ok status:', res.status, errJson);
      return { success: false, error: errJson };
    }

    const data = await res.json();
    console.log(`[Meta CAPI] Reported '${eventName}' successfully:`, data);
    return { success: true, data };
  } catch (capiErr: any) {
    console.error('[Meta CAPI] Failed to dispatch server conversion event:', capiErr?.message || capiErr);
    return { success: false, error: capiErr?.message || capiErr };
  }
}
