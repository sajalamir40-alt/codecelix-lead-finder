
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const query =
      searchParams.get("query") || "Dental Clinic in Lahore";

   const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();

console.log("Google API key loaded:", Boolean(apiKey));
console.log("Google API key length:", apiKey?.length || 0);

    // Check API key
    if (!apiKey) {
      return NextResponse.json(
        { leads: [], count: 0, error: "Google API key is missing" },
        { status: 500 }
      );
    }

    // Google Places API request
    const response = await fetch(
      "https://places.googleapis.com/v1/places:searchText",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,places.googleMapsUri"
        },
        body: JSON.stringify({
          textQuery: query,
          pageSize: 20,
          languageCode: "en",
          regionCode: "PK"
        }),
        cache: "no-store"
      }
    );

    const result = await response.json();

    // Show Google's actual error
    if (!response.ok) {
      console.error("Google Places Error:", result);

      return NextResponse.json(
        {
          leads: [],
          count: 0,
          error:
            result.error?.message ||
            "Google Places API request failed"
        },
        { status: response.status }
      );
    }

    // Convert Google results into dashboard leads
    const leads = (result.places || []).map((place: any) => ({
      id: place.id,
      name: place.displayName?.text || "Unknown Business",
      address: place.formattedAddress || "",
      phone: place.nationalPhoneNumber || "",
      website: place.websiteUri || "",
      rating: place.rating || 0,
      reviews: place.userRatingCount || 0,
      mapsUrl: place.googleMapsUri || ""
    }));

    return NextResponse.json({
      success: true,
      query,
      count: leads.length,
      leads
    });

  } catch (error: any) {
    console.error("Lead API Error:", error);

    return NextResponse.json(
      {
        leads: [],
        count: 0,
        error: error.message || "Internal server error"
      },
      { status: 500 }
    );
  }
}
