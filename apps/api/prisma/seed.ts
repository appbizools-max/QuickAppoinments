/**
 * Idempotent Prisma database seed script.
 * Safe to run repeatedly (`pnpm db:seed`) without creating duplicate records.
 */
import * as argon2 from 'argon2';
import { BillingCycle, Prisma, PrismaClient, RoleName } from '@prisma/client';

const prisma = new PrismaClient();

async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id });
}

async function seedPlansAndFeatures(): Promise<void> {
  const plansData = [
    {
      code: 'BASIC',
      name: 'Basic',
      description: 'Free starter plan for single-branch service providers.',
      sortOrder: 1,
      trialDays: 0,
      prices: [
        { billingCycle: BillingCycle.MONTHLY, amountPaise: 0 },
        { billingCycle: BillingCycle.YEARLY, amountPaise: 0 },
      ],
    },
    {
      code: 'STANDARD',
      name: 'Standard',
      description: 'Growth plan with multi-branch support, SMS/WhatsApp reminders, and 30-day free trial.',
      sortOrder: 2,
      trialDays: 30,
      prices: [
        { billingCycle: BillingCycle.MONTHLY, amountPaise: 19900 },
        { billingCycle: BillingCycle.YEARLY, amountPaise: 199900 },
      ],
    },
    {
      code: 'PREMIUM',
      name: 'Premium',
      description: 'Scale plan with unlimited appointments, top search boost, and priority support.',
      sortOrder: 3,
      trialDays: 0,
      prices: [
        { billingCycle: BillingCycle.MONTHLY, amountPaise: 39900 },
        { billingCycle: BillingCycle.YEARLY, amountPaise: 399900 },
      ],
    },
  ];

  const planIds = new Map<string, string>();

  for (const planItem of plansData) {
    const plan = await prisma.plan.upsert({
      where: { code: planItem.code },
      update: {
        name: planItem.name,
        description: planItem.description,
        sortOrder: planItem.sortOrder,
        trialDays: planItem.trialDays,
        isActive: true,
        isPublic: true,
      },
      create: {
        code: planItem.code,
        name: planItem.name,
        description: planItem.description,
        sortOrder: planItem.sortOrder,
        trialDays: planItem.trialDays,
        isActive: true,
        isPublic: true,
      },
    });
    planIds.set(plan.code, plan.id);

    for (const price of planItem.prices) {
      const existingPrice = await prisma.planPrice.findFirst({
        where: {
          planId: plan.id,
          billingCycle: price.billingCycle,
          isActive: true,
        },
      });
      if (!existingPrice) {
        await prisma.planPrice.create({
          data: {
            planId: plan.id,
            billingCycle: price.billingCycle,
            amountPaise: price.amountPaise,
            currency: 'INR',
            isActive: true,
          },
        });
      }
    }
  }

  const featureDefinitions = [
    {
      key: 'max_appointments_per_month',
      label: 'Max Appointments / Month',
      valueType: 'INT',
      description: 'Monthly appointment cap (-1 for unlimited).',
    },
    {
      key: 'max_branches',
      label: 'Max Branches',
      valueType: 'INT',
      description: 'Maximum number of active branches allowed.',
    },
    {
      key: 'sms_reminders',
      label: 'SMS Reminders',
      valueType: 'BOOLEAN',
      description: 'Automated SMS appointment reminders.',
    },
    {
      key: 'whatsapp_reminders',
      label: 'WhatsApp Reminders',
      valueType: 'BOOLEAN',
      description: 'Automated WhatsApp appointment reminders.',
    },
    {
      key: 'search_boost',
      label: 'Search Ranking Boost',
      valueType: 'INT',
      description: 'Boost tier applied in customer search ranking.',
    },
    {
      key: 'verified_badge',
      label: 'Verified Badge',
      valueType: 'BOOLEAN',
      description: 'Displays verified partner badge on branch listings.',
    },
    {
      key: 'support_level',
      label: 'Support Level',
      valueType: 'TEXT',
      description: 'Customer support tier (chat, chat_call, priority).',
    },
  ];

  for (const def of featureDefinitions) {
    await prisma.featureDefinition.upsert({
      where: { key: def.key },
      update: {
        label: def.label,
        valueType: def.valueType,
        description: def.description,
      },
      create: def,
    });
  }

  const featureMatrix: Record<string, Record<string, Prisma.InputJsonValue>> = {
    BASIC: {
      max_appointments_per_month: 50,
      max_branches: 1,
      sms_reminders: false,
      whatsapp_reminders: false,
      search_boost: 0,
      verified_badge: false,
      support_level: 'chat',
    },
    STANDARD: {
      max_appointments_per_month: 300,
      max_branches: 3,
      sms_reminders: true,
      whatsapp_reminders: true,
      search_boost: 1,
      verified_badge: true,
      support_level: 'chat_call',
    },
    PREMIUM: {
      max_appointments_per_month: -1,
      max_branches: 10,
      sms_reminders: true,
      whatsapp_reminders: true,
      search_boost: 2,
      verified_badge: true,
      support_level: 'priority',
    },
  };

  for (const [planCode, features] of Object.entries(featureMatrix)) {
    const planId = planIds.get(planCode);
    if (!planId) continue;

    for (const [featureKey, value] of Object.entries(features)) {
      await prisma.planFeature.upsert({
        where: {
          planId_featureKey: { planId, featureKey },
        },
        update: { value },
        create: { planId, featureKey, value },
      });
    }
  }
}

async function seedLocations(): Promise<void> {
  const regions = [
    {
      stateName: 'Karnataka',
      stateCode: 'KA',
      cityName: 'Bengaluru',
      citySlug: 'bengaluru',
      isActive: true,
      districts: [
        {
          name: 'Bengaluru Central',
          pincodes: ['560001', '560002', '560003', '560004', '560005', '560008', '560025'],
        },
        {
          name: 'Bengaluru South',
          pincodes: ['560011', '560029', '560034', '560041', '560068', '560076', '560102'],
        },
        {
          name: 'Bengaluru East',
          pincodes: ['560037', '560038', '560043', '560048', '560066', '560075'],
        },
      ],
    },
    {
      stateName: 'Telangana',
      stateCode: 'TS',
      cityName: 'Hyderabad',
      citySlug: 'hyderabad',
      isActive: false,
      districts: [
        {
          name: 'Hyderabad Central',
          pincodes: ['500001', '500003', '500004', '500016', '500029', '500034', '500082'],
        },
        {
          name: 'Rangareddy',
          pincodes: ['500032', '500033', '500081', '500084', '500089', '500075', '500049'],
        },
        {
          name: 'Medchal-Malkajgiri',
          pincodes: ['500010', '500014', '500015', '500062', '500072', '500090'],
        },
      ],
    },
  ];

  for (const region of regions) {
    const state = await prisma.state.upsert({
      where: { code: region.stateCode },
      update: { name: region.stateName, isActive: region.isActive },
      create: {
        name: region.stateName,
        code: region.stateCode,
        isActive: region.isActive,
      },
    });

    const city = await prisma.city.upsert({
      where: { slug: region.citySlug },
      update: { stateId: state.id, name: region.cityName, isActive: region.isActive },
      create: {
        stateId: state.id,
        name: region.cityName,
        slug: region.citySlug,
        isActive: region.isActive,
      },
    });

    for (const dist of region.districts) {
      const district = await prisma.district.upsert({
        where: {
          cityId_name: { cityId: city.id, name: dist.name },
        },
        update: { isActive: region.isActive },
        create: {
          cityId: city.id,
          name: dist.name,
          isActive: region.isActive,
        },
      });

      for (const code of dist.pincodes) {
        await prisma.pincode.upsert({
          where: { code },
          update: { districtId: district.id, isActive: region.isActive },
          create: {
            districtId: district.id,
            code,
            isActive: region.isActive,
          },
        });
      }
    }
  }
}

async function seedCategories(): Promise<void> {
  const categories = [
    { name: 'Salon & Hair', slug: 'salon-hair', icon: 'scissors', sortOrder: 1, keywords: ['haircut', 'hair styling', 'beard', 'shave', 'hair color'] },
    { name: 'Spa & Wellness', slug: 'spa-wellness', icon: 'sparkles', sortOrder: 2, keywords: ['massage', 'facial', 'ayurveda', 'body scrub', 'relaxation'] },
    { name: 'Auto Mechanic', slug: 'auto-mechanic', icon: 'wrench', sortOrder: 3, keywords: ['car service', 'bike repair', 'oil change', 'puncture', 'garage'] },
    { name: 'Medical Clinic', slug: 'medical-clinic', icon: 'stethoscope', sortOrder: 4, keywords: ['doctor', 'consultation', 'general physician', 'health checkup'] },
    { name: 'Dental Care', slug: 'dental-care', icon: 'smile', sortOrder: 5, keywords: ['dentist', 'teeth cleaning', 'root canal', 'braces'] },
    { name: 'Physiotherapy', slug: 'physiotherapy', icon: 'activity', sortOrder: 6, keywords: ['physio', 'back pain', 'rehab', 'chiropractor'] },
    { name: 'Home Tutor', slug: 'home-tutor', icon: 'book-open', sortOrder: 7, keywords: ['tuition', 'math tutor', 'science coaching', 'exam prep'] },
    { name: 'Plumbing', slug: 'plumbing', icon: 'droplet', sortOrder: 8, keywords: ['plumber', 'pipe leak', 'tap repair', 'bathroom fitting'] },
    { name: 'Electrical', slug: 'electrical', icon: 'zap', sortOrder: 9, keywords: ['electrician', 'wiring', 'fan installation', 'switchboard'] },
    { name: 'AC & Appliance Repair', slug: 'ac-appliance-repair', icon: 'wind', sortOrder: 10, keywords: ['ac service', 'fridge repair', 'washing machine', 'microwave'] },
    { name: 'Pest Control', slug: 'pest-control', icon: 'shield', sortOrder: 11, keywords: ['cockroach', 'termite', 'mosquito', 'fumigation'] },
    { name: 'Photography & Studio', slug: 'photography-studio', icon: 'camera', sortOrder: 12, keywords: ['passport photo', 'portrait', 'event shoot', 'studio'] },
    { name: 'Fitness & Yoga', slug: 'fitness-yoga', icon: 'dumbbell', sortOrder: 13, keywords: ['personal trainer', 'yoga', 'pilates', 'zumba'] },
    { name: 'Pet Grooming', slug: 'pet-grooming', icon: 'heart', sortOrder: 14, keywords: ['dog bath', 'pet haircut', 'nail trim', 'vet'] },
    { name: 'Tailoring & Alterations', slug: 'tailoring-alterations', icon: 'scissors', sortOrder: 15, keywords: ['tailor', 'blouse stitching', 'suit fitting', 'alteration'] },
  ];

  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    });

    for (const keyword of cat.keywords) {
      await prisma.categoryKeyword.upsert({
        where: {
          categoryId_keyword_language: {
            categoryId: record.id,
            keyword,
            language: 'en',
          },
        },
        update: {},
        create: {
          categoryId: record.id,
          keyword,
          language: 'en',
        },
      });
    }
  }
}

async function seedConfigAndSettings(): Promise<void> {
  const rankingConfigs: Array<{ key: string; value: Prisma.InputJsonValue; description: string }> = [
    { key: 'plan_boost', value: 0.25, description: 'Weight for vendor subscription plan search_boost.' },
    { key: 'rating_weight', value: 0.3, description: 'Weight for branch average rating and review count.' },
    { key: 'distance_weight', value: 0.25, description: 'Weight for proximity to customer GPS point.' },
    { key: 'relevance_weight', value: 0.2, description: 'Weight for full-text and keyword match relevance.' },
  ];

  for (const item of rankingConfigs) {
    await prisma.rankingConfig.upsert({
      where: { key: item.key },
      update: { value: item.value, description: item.description },
      create: item,
    });
  }

  const settings: Array<{ key: string; value: Prisma.InputJsonValue }> = [
    { key: 'support_phone', value: '+918000000000' },
    { key: 'support_email', value: 'support@example.com' },
    { key: 'default_trial_days', value: 30 },
    { key: 'default_search_radius_km', value: 10 },
  ];

  for (const item of settings) {
    await prisma.appSetting.upsert({
      where: { key: item.key },
      update: { value: item.value },
      create: item,
    });
  }
}

async function seedSuperAdmin(): Promise<void> {
  const phone = process.env.SUPER_ADMIN_PHONE ?? '+919999999999';
  const email = process.env.SUPER_ADMIN_EMAIL ?? 'superadmin@example.com';
  const fullName = process.env.SUPER_ADMIN_NAME ?? 'Platform Super Admin';
  const password = process.env.SUPER_ADMIN_PASSWORD ?? 'change-me-super-admin-password';

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.upsert({
    where: { phone },
    update: {
      email,
      fullName,
      passwordHash,
      isActive: true,
    },
    create: {
      phone,
      email,
      fullName,
      passwordHash,
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_role: {
        userId: user.id,
        role: RoleName.SUPER_ADMIN,
      },
    },
    update: {},
    create: {
      userId: user.id,
      role: RoleName.SUPER_ADMIN,
    },
  });
}

async function main(): Promise<void> {
  await seedPlansAndFeatures();
  await seedLocations();
  await seedCategories();
  await seedConfigAndSettings();
  await seedSuperAdmin();
  console.warn('Database seed completed successfully.');
}

main()
  .catch((error: unknown) => {
    console.error('Database seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
