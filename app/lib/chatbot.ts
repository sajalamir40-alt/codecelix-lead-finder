// lib/chatbot.ts

export type ChatbotStatus = {
  status: 'No chatbot' | 'Has chatbot' | 'No website' | 'Site unreachable';
  provider?: string;
  hasWhatsapp: boolean;
};

const PROVIDERS: Record<string, string[]> = {
  'Tawk.to': ['tawk.to', 'embed.tawk.to'],
  'Intercom': ['widget.intercom.io', 'intercomcdn'],
  'Tidio': ['code.tidiochat.com', 'tidiochat'],
  'Crisp': ['client.crisp.chat', 'crisp.chat'],
  'Drift': ['js.driftt.com', 'drift'],
  'Zendesk': ['static.zdassets.com', 'zendesk'],
  'HubSpot': ['js.hs-scripts.com', 'hubspot'],
  'Facebook Messenger': ['connect.facebook.net', 'facebook.com/customer_chat'],
  'Chatbase': ['chatbase.co', 'chatbase'],
  'Botpress': ['cdn.botpress.cloud', 'botpress'],
  'JivoChat': ['code.jivosite.com', 'jivochat'],
  'LiveChat': ['cdn.livechatinc.com', 'livechat'],
  'Zoho SalesIQ': ['salesiq.zoho.com', 'zohosalesiq'],
};

export async function checkChatbot(website?: string | null): Promise<ChatbotStatus> {
  if (!website) {
    return { status: 'No website', hasWhatsapp: false };
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(website, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    clearTimeout(timeout);
    if (!res.ok) return { status: 'Site unreachable', hasWhatsapp: false };
    const html = (await res.text()).toLowerCase();
    const hasWhatsapp = html.includes('wa.me') || html.includes('whatsapp');
    for (const [name, patterns] of Object.entries(PROVIDERS)) {
      if (patterns.some(p => html.includes(p.toLowerCase()))) {
        return { status: 'Has chatbot', provider: name, hasWhatsapp };
      }
    }
    return { status: 'No chatbot', hasWhatsapp };
  } catch {
    return { status: 'Site unreachable', hasWhatsapp: false };
  }
}

export function scoreLead(lead: { website?: string | null; phone?: string | null; rating?: number; reviews?: number; chatbotStatus: string }) {
  let score = 0;
  if (lead.website && lead.chatbotStatus === 'No chatbot') score += 50;
  if (lead.phone) score += 20;
  if (lead.rating) score += Math.round(lead.rating * 3);
  if (lead.reviews) score += Math.min(15, Math.floor(lead.reviews / 20));
  return score;
}