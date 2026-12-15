import { NextResponse } from 'next/server';
import { checkChatbot, scoreLead } from '../../lib/chatbot';

type Lead = {
  name: string;
  address: string;
  phone: string | null;
  website: string | null;
  rating: number;
  reviews: number;
  chatbotStatus: string;
  provider?: string;
  hasWhatsapp: boolean;
  score: number;
};

const COUNTRY_TO_REGION: Record<string, string> = {
  Pakistan: 'PK',
  USA: 'US',
  UK: 'GB',
  India: 'IN',
  Canada: 'CA',
  Australia: 'AU',
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const niche = searchParams.get('query') || '';
  const city = searchParams.get('city') || '';
  const country = searchParams.get('country') || 'Pakistan';
  const onlyNoChatbot = searchParams.get('onlyNoChatbot') !== 'false';
  const whatsappOnly = searchParams.get('whatsappOnly') === 'true';
  const websiteRequired = searchParams.get('websiteRequired') === 'true';
  const onlyNoWebsite = searchParams.get('onlyNoWebsite') === 'true';
  const onlyManualWhatsapp = searchParams.get('onlyManualWhatsapp') === 'true';
  const limit = Number(searchParams.get('limit') || 50);
  const regionCode = COUNTRY_TO_REGION[country] || 'PK';
  const fullQuery = `${niche} in ${city}, ${country}`;

  let allPlaces: any[] = [];
  let pageToken: string | undefined = undefined;

  for (let page = 0; page < 3; page++) {
    const res = await fetch(`https://places.googleapis.com/v1/places:searchText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY!,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.internationalPhoneNumber,places.rating,places.userRatingCount,places.websiteUri,places.googleMapsUri',
      },
      body: JSON.stringify({ textQuery: fullQuery, regionCode, maxResultCount: 20, pageToken }),
    });
    const data = await res.json();
    allPlaces = [...allPlaces, ...(data.places || [])];
    pageToken = data.nextPageToken;
    if (!pageToken) break;
    await new Promise(r => setTimeout(r, 2000));
  }

  const leads: Lead[] = [];
  for (const p of allPlaces) {
    const website = p.websiteUri || null;
    const phone = p.internationalPhoneNumber || null;
    const check = await checkChatbot(website);
    if (onlyNoChatbot && check.status !== 'No chatbot') continue;

    const cleanPhone = (phone || '').replace(/\D/g, '');
    let hasWhatsapp = false;
    if (cleanPhone) {
      if (country === 'Pakistan') {
        hasWhatsapp = cleanPhone.startsWith('92') && cleanPhone.length === 12 && cleanPhone[2] === '3';
      } else {
        hasWhatsapp = true;
      }
    }
    if (check.hasWhatsapp) hasWhatsapp = true;

    const lead: Lead = {
      name: p.displayName?.text || '',
      address: p.formattedAddress || '',
      phone: phone,
      website,
      rating: p.rating || 0,
      reviews: p.userRatingCount || 0,
      chatbotStatus: check.status,
      provider: check.provider,
      hasWhatsapp: hasWhatsapp,
      score: 0,
    };
    lead.score = scoreLead(lead);
    leads.push(lead);
  }

  leads.sort((a, b) => b.score - a.score);

  let finalLeads = leads;
  if (websiteRequired) finalLeads = finalLeads.filter(l => l.website);
  if (onlyNoWebsite) finalLeads = finalLeads.filter(l => !l.website);
  if (whatsappOnly) finalLeads = finalLeads.filter(l => l.hasWhatsapp);
  if (onlyNoChatbot) finalLeads = finalLeads.filter(l => l.chatbotStatus === 'No chatbot');
  if (onlyManualWhatsapp) finalLeads = finalLeads.filter(l => l.chatbotStatus !== 'Has chatbot');
  finalLeads = finalLeads.slice(0, limit);

  return NextResponse.json({ leads: finalLeads });
}