/**
 * Locations service: resolves Indian 6-digit pincodes to City & State
 * and provides Admin CRUD/toggle management for States, Cities, Districts, and Pincodes.
 */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';

export interface PincodeLookupResult {
  pincode: string;
  city: string;
  state: string;
  district: string;
  isServiceable: boolean;
  businessCount: number;
}

export interface AddLocationInput {
  stateName: string;
  cityName: string;
  districtName: string;
  pincodes: string[];
  isActive?: boolean;
}

interface PostalApiEntry {
  Status?: string;
  PostOffice?: Array<{
    District?: string;
    Block?: string;
    State?: string;
    Name?: string;
  }> | null;
}

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  async listLocationTree() {
    const states = await this.prisma.state.findMany({
      orderBy: { name: 'asc' },
      include: {
        cities: {
          orderBy: { name: 'asc' },
          include: {
            _count: {
              select: { branches: true },
            },
            districts: {
              orderBy: { name: 'asc' },
              include: {
                pincodes: {
                  orderBy: { code: 'asc' },
                  select: {
                    id: true,
                    code: true,
                    isActive: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return states.map((state) => ({
      id: state.id,
      name: state.name,
      code: state.code,
      active: state.isActive,
      cities: state.cities.map((city) => ({
        id: city.id,
        name: city.name,
        vendorsCount: city._count.branches,
        active: city.isActive,
        districts: city.districts.map((district) => ({
          id: district.id,
          name: district.name,
          active: district.isActive,
          pincodes: district.pincodes.map((p) => ({
            id: p.id,
            code: p.code,
            active: p.isActive,
          })),
        })),
      })),
    }));
  }

  async addLocation(input: AddLocationInput) {
    const stateName = input.stateName.trim();
    const cityName = input.cityName.trim();
    const districtName = input.districtName.trim();
    const isActive = input.isActive ?? true;

    if (!stateName || !cityName || !districtName) {
      throw new BadRequestException('State, City, and District are required');
    }

    const validPincodes = Array.from(
      new Set(
        input.pincodes
          .map((p) => p.trim())
          .filter((p) => /^\d{6}$/.test(p)),
      ),
    );
    if (validPincodes.length === 0) {
      throw new BadRequestException('Provide at least one valid 6-digit pincode');
    }

    let state = await this.prisma.state.findFirst({
      where: { name: { equals: stateName, mode: 'insensitive' } },
    });

    if (!state) {
      const baseCode = stateName
        .replace(/[^a-zA-Z]/g, '')
        .slice(0, 3)
        .toUpperCase() || 'ST';
      const existingCode = await this.prisma.state.findUnique({ where: { code: baseCode } });
      const finalCode = existingCode
        ? `${baseCode.slice(0, 2)}${Math.floor(10 + Math.random() * 89)}`
        : baseCode;

      state = await this.prisma.state.create({
        data: {
          name: stateName,
          code: finalCode,
          isActive,
        },
      });
    } else if (isActive && !state.isActive) {
      state = await this.prisma.state.update({
        where: { id: state.id },
        data: { isActive: true },
      });
    }

    let city = await this.prisma.city.findFirst({
      where: {
        stateId: state.id,
        name: { equals: cityName, mode: 'insensitive' },
      },
    });

    if (!city) {
      const baseSlug = `${cityName}-${state.code}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const existingSlug = await this.prisma.city.findUnique({ where: { slug: baseSlug } });
      const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

      city = await this.prisma.city.create({
        data: {
          stateId: state.id,
          name: cityName,
          slug,
          isActive,
        },
      });
    } else if (isActive && !city.isActive) {
      city = await this.prisma.city.update({
        where: { id: city.id },
        data: { isActive: true },
      });
    }

    let district = await this.prisma.district.findFirst({
      where: {
        cityId: city.id,
        name: { equals: districtName, mode: 'insensitive' },
      },
    });

    if (!district) {
      district = await this.prisma.district.create({
        data: {
          cityId: city.id,
          name: districtName,
          isActive,
        },
      });
    } else if (isActive && !district.isActive) {
      district = await this.prisma.district.update({
        where: { id: district.id },
        data: { isActive: true },
      });
    }

    for (const code of validPincodes) {
      await this.prisma.pincode.upsert({
        where: { code },
        update: {
          districtId: district.id,
          isActive,
        },
        create: {
          districtId: district.id,
          code,
          isActive,
        },
      });
    }

    return {
      success: true,
      addedPincodes: validPincodes,
    };
  }

  async toggleLocationNode(
    level: 'state' | 'city' | 'district' | 'pincode',
    id: string,
    isActive: boolean,
  ) {
    switch (level) {
      case 'state':
        return this.prisma.state.update({ where: { id }, data: { isActive } });
      case 'city':
        return this.prisma.city.update({ where: { id }, data: { isActive } });
      case 'district':
        return this.prisma.district.update({ where: { id }, data: { isActive } });
      case 'pincode':
        return this.prisma.pincode.update({ where: { id }, data: { isActive } });
      default:
        throw new BadRequestException('Invalid location level');
    }
  }

  async listActiveLocations(): Promise<PincodeLookupResult[]> {
    const activePincodes = await this.prisma.pincode.findMany({
      where: {
        isActive: true,
        district: {
          isActive: true,
          city: {
            isActive: true,
            state: { isActive: true },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: 20,
      include: {
        district: {
          include: {
            city: {
              include: { state: true },
            },
          },
        },
        branches: {
          where: { status: 'APPROVED', deletedAt: null },
          select: { id: true },
        },
      },
    });

    return activePincodes.map((p) => ({
      pincode: p.code,
      city: p.district.city.name,
      state: p.district.city.state.name,
      district: p.district.name,
      isServiceable: true,
      businessCount: p.branches.length,
    }));
  }

  async lookupPincode(code: string): Promise<PincodeLookupResult> {
    const normalized = code.trim();
    if (!/^\d{6}$/.test(normalized)) {
      throw new BadRequestException('Pincode must be a 6-digit number');
    }

    const dbPincode = await this.prisma.pincode.findUnique({
      where: { code: normalized },
      include: {
        district: {
          include: {
            city: {
              include: {
                state: true,
              },
            },
          },
        },
        branches: {
          where: { status: 'APPROVED', deletedAt: null },
          select: { id: true },
        },
      },
    });

    if (dbPincode) {
      const city = dbPincode.district.city;
      const state = city.state;
      const businessCount = dbPincode.branches.length;
      const isServiceable =
        (dbPincode.isActive &&
          dbPincode.district.isActive &&
          city.isActive &&
          state.isActive) ||
        businessCount > 0;

      return {
        pincode: normalized,
        city: city.name,
        state: state.name,
        district: dbPincode.district.name,
        isServiceable,
        businessCount,
      };
    }

    // Fallback to India Post public API to resolve City & State for any valid Indian pincode
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${normalized}`, {
        signal: AbortSignal.timeout(4500),
      });
      if (!response.ok) {
        throw new NotFoundException('Unable to verify pincode');
      }

      const payload = (await response.json()) as PostalApiEntry[];
      const first = payload[0];
      const office = first?.PostOffice?.[0];

      if (first?.Status !== 'Success' || !office?.State) {
        throw new NotFoundException('Invalid or unknown pincode');
      }

      const cityName = office.District || office.Block || office.Name || 'Unknown City';
      const stateName = office.State;

      return {
        pincode: normalized,
        city: cityName,
        state: stateName,
        district: office.District || cityName,
        isServiceable: false,
        businessCount: 0,
      };
    } catch (err) {
      if (err instanceof NotFoundException) {
        throw err;
      }
      throw new NotFoundException('Unable to look up pincode right now');
    }
  }
}
