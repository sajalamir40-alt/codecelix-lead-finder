import { NextResponse } from 'next/server';
import { checkChatbot, scoreLead } from '../../lib/chatbot';

export const maxDuration = 60;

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

type Place = {
  displayName?: { text?: string };
  formattedAddress?: string;
  internationalPhoneNumber?: string;
  rating?: number;
  userRatingCount?: number;
  websiteUri?: string;
  googleMapsUri?: string;
};

type PlacesResponse = {
  places?: Place[];
  nextPageToken?: string;
  error?: { message?: string };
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
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GOOGLE_PLACES_API_KEY is not set in environment variables.' },
      { status: 500 }
    );
  }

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

  const allPlaces: Place[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 3; page++) {
    const res: Response = await fetch(
      'https://places.googleapis.com/v1/places:searchText',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'places.displayName,places.formattedAddress,places.internationalPhoneNumber,places.rating,places.userRatingCount,places.websiteUri,places.googleMapsUri,nextPageToken',
        },
        body: JSON.stringify({
          textQuery: fullQuery,
          regionCode,
          pageSize: 20,
          ...(pageToken ? { pageToken } : {}),
        }),
      }
    );
    const data: PlacesResponse = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data.error?.message || 'Google Places API error' },
        { status: res.status }
      );
    }
    allPlaces.push(...(data.places || []));
    pageToken = data.nextPageToken;
    if (!pageToken) break;
    await new Promise((r) => setTimeout(r, 2000));
  }

  const BATCH = 10;
  const checks: Awaited<ReturnType<typeof checkChatbot>>[] = [];
  for (let i = 0; i < allPlaces.length; i += BATCH) {
    const batch = allPlaces.slice(i, i + BATCH);
    const results = await Promise.all(
      batch.map((p) => checkChatbot(p.websiteUri || null))
    );
    checks.push(...results);
  }

  const leads: Lead[] = [];
  allPlaces.forEach((p, idx) => {
    const website = p.websiteUri || null;
    const phone = p.internationalPhoneNumber || null;
    const check = checks[idx];
    if (onlyNoChatbot && check.status !== 'No chatbot') return;

    const cleanPhone = (phone || '').replace(/\D/g, '');
    let hasWhatsapp = false;
    if (cleanPhone) {
      if (country === 'Pakistan') {
        hasWhatsapp =
          cleanPhone.startsWith('92') &&
          cleanPhone.length === 12 &&
          cleanPhone[2] === '3';
      } else {
        hasWhatsapp = true;
      }
    }
    if (check.hasWhatsapp) hasWhatsapp = true;

    const lead: Lead = {
      name: p.displayName?.text || '',
      address: p.formattedAddress || '',
      phone,
      website,
      rating: p.rating || 0,
      reviews: p.userRatingCount || 0,
      chatbotStatus: check.status,
      provider: check.provider,
      hasWhatsapp,
      score: 0,
    };
    lead.score = scoreLead(lead);
    leads.push(lead);
  });

  leads.sort((a, b) => b.score - a.score);

  let finalLeads = leads;
  if (websiteRequired) finalLeads = finalLeads.filter((l) => l.website);
  if (onlyNoWebsite) finalLeads = finalLeads.filter((l) => !l.website);
  if (whatsappOnly) finalLeads = finalLeads.filter((l) => l.hasWhatsapp);
  if (onlyNoChatbot) finalLeads = finalLeads.filter((l) => l.chatbotStatus === 'No chatbot');
  if (onlyManualWhatsapp) finalLeads = finalLeads.filter((l) => l.chatbotStatus !== 'Has chatbot');
  finalLeads = finalLeads.slice(0, limit);

  return NextResponse.json({ leads: finalLeads });
}