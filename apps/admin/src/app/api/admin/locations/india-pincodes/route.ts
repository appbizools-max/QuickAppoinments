/**
 * Next.js BFF route powered by the complete local India Post pincode database (`india-pincode-search`):
 * - ?mode=states -> returns all Indian States/UTs
 * - ?mode=districts&state=... -> returns all Cities/Districts in that State
 * - ?state=...&district=...&query=... -> returns all matching Pincodes & Areas
 */
import { NextResponse } from 'next/server';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const rawDb = require('india-pincode-search/db/pincode_db.json') as RawPincodeRow[];

interface RawPincodeRow {
  state?: string;
  city?: string;
  district?: string;
  village?: string;
  office?: string;
  pincode?: string;
}

export interface PincodeSearchItem {
  pincode: string;
  area: string;
  district: string;
  state: string;
}

function toTitleCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('mode');
  const stateParam = (searchParams.get('state') ?? '').trim().toLowerCase();
  const districtParam = (searchParams.get('district') ?? '').trim().toLowerCase();
  const query = (searchParams.get('query') ?? '').trim().toLowerCase();

  if (mode === 'states') {
    const stateSet = new Set<string>();
    for (const row of rawDb) {
      if (row.state) {
        stateSet.add(toTitleCase(row.state));
      }
    }
    return NextResponse.json(
      { states: Array.from(stateSet).sort((a, b) => a.localeCompare(b)) },
      { status: 200 },
    );
  }

  if (mode === 'districts') {
    if (!stateParam) {
      return NextResponse.json({ districts: [] }, { status: 200 });
    }
    const districtSet = new Set<string>();
    for (const row of rawDb) {
      if (!row.state || row.state.trim().toLowerCase() !== stateParam) continue;
      const name = row.city?.trim() || row.district?.trim();
      if (name) {
        districtSet.add(toTitleCase(name));
      }
    }
    return NextResponse.json(
      { districts: Array.from(districtSet).sort((a, b) => a.localeCompare(b)) },
      { status: 200 },
    );
  }

  const byPincode = new Map<string, PincodeSearchItem>();

  for (const row of rawDb) {
    const pin = row.pincode?.trim();
    if (!pin || !/^\d{6}$/.test(pin)) continue;

    const rowState = row.state?.trim() ?? '';
    const rowCity = row.city?.trim() ?? '';
    const rowDistrict = row.district?.trim() ?? '';
    const rowOffice = row.office?.trim() ?? '';
    const rowVillage = row.village?.trim() ?? '';

    if (stateParam && rowState.toLowerCase() !== stateParam) continue;

    if (districtParam) {
      const matchesCity = rowCity.toLowerCase() === districtParam;
      const matchesDistrict = rowDistrict.toLowerCase() === districtParam;
      if (!matchesCity && !matchesDistrict) continue;
    }

    if (query) {
      const hay = `${pin} ${rowOffice} ${rowVillage} ${rowDistrict} ${rowCity}`.toLowerCase();
      if (!hay.includes(query)) continue;
    }

    if (!byPincode.has(pin)) {
      byPincode.set(pin, {
        pincode: pin,
        area: rowOffice || rowVillage || toTitleCase(rowDistrict || rowCity),
        district: toTitleCase(rowCity || rowDistrict),
        state: toTitleCase(rowState),
      });
    }
  }

  const items = Array.from(byPincode.values()).sort((a, b) => a.pincode.localeCompare(b.pincode));
  return NextResponse.json({ items }, { status: 200 });
}
