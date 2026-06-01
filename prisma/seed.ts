import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type CategorySeed = {
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  inspectionCharge: number;
  estimatedDuration: number;
  isActive: boolean;
};

type ServiceSeed = {
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
};

type AreaSeed = {
  name: string;
  slug: string;
  city: string;
  zone: string;
  isActive: boolean;
};

const categories: CategorySeed[] = [
  {
    name: "AC",
    slug: "ac",
    description: "Air conditioner diagnostics, repair, servicing, and installation support.",
    basePrice: 1200,
    inspectionCharge: 400,
    estimatedDuration: 90,
    isActive: true,
  },
  {
    name: "Refrigerator",
    slug: "refrigerator",
    description: "Refrigerator cooling, compressor, gas refill, and electrical issue servicing.",
    basePrice: 1000,
    inspectionCharge: 350,
    estimatedDuration: 80,
    isActive: true,
  },
  {
    name: "Washing Machine",
    slug: "washing-machine",
    description: "Washing machine repair, setup, and preventive maintenance services.",
    basePrice: 900,
    inspectionCharge: 300,
    estimatedDuration: 75,
    isActive: true,
  },
  {
    name: "Oven",
    slug: "oven",
    description: "Microwave and electric oven fault diagnosis, repair, and installation.",
    basePrice: 850,
    inspectionCharge: 300,
    estimatedDuration: 70,
    isActive: true,
  },
  {
    name: "Geyser",
    slug: "geyser",
    description: "Water heater installation, thermostat fixes, and heating issue repair.",
    basePrice: 800,
    inspectionCharge: 250,
    estimatedDuration: 60,
    isActive: true,
  },
  {
    name: "Electrical",
    slug: "electrical",
    description: "Household electrical troubleshooting, wiring repair, and safety service.",
    basePrice: 700,
    inspectionCharge: 250,
    estimatedDuration: 60,
    isActive: true,
  },
];

const servicesByCategorySlug: Record<string, ServiceSeed[]> = {
  ac: [
    {
      name: "AC Repair",
      slug: "ac-repair",
      description: "General AC troubleshooting and component repair.",
      isActive: true,
    },
    {
      name: "AC Jet Wash",
      slug: "ac-jet-wash",
      description: "Deep indoor and outdoor AC cleaning with jet wash.",
      isActive: true,
    },
    {
      name: "AC Installation",
      slug: "ac-installation",
      description: "Split/window AC installation and setup.",
      isActive: true,
    },
    {
      name: "AC Gas Refill",
      slug: "ac-gas-refill",
      description: "Refrigerant pressure check and gas refill service.",
      isActive: true,
    },
  ],
  refrigerator: [
    {
      name: "Refrigerator Repair",
      slug: "refrigerator-repair",
      description: "Cooling and performance issue diagnosis and repair.",
      isActive: true,
    },
    {
      name: "Refrigerator Gas Refill",
      slug: "refrigerator-gas-refill",
      description: "Gas leak inspection and refrigerant refill support.",
      isActive: true,
    },
    {
      name: "Refrigerator Compressor Check",
      slug: "refrigerator-compressor-check",
      description: "Compressor health assessment and repair recommendation.",
      isActive: true,
    },
  ],
  "washing-machine": [
    {
      name: "Washing Machine Repair",
      slug: "washing-machine-repair",
      description: "Motor, drainage, spin, and panel repair.",
      isActive: true,
    },
    {
      name: "Washing Machine Installation",
      slug: "washing-machine-installation",
      description: "Washing machine installation and inlet/outlet setup.",
      isActive: true,
    },
    {
      name: "Washing Machine Drum Cleaning",
      slug: "washing-machine-drum-cleaning",
      description: "Drum sanitization and maintenance cleaning service.",
      isActive: true,
    },
  ],
  oven: [
    {
      name: "Oven Repair",
      slug: "oven-repair",
      description: "General oven diagnosis and repair service.",
      isActive: true,
    },
    {
      name: "Oven Heating Issue Fix",
      slug: "oven-heating-issue-fix",
      description: "Heating element and thermostat issue fixing.",
      isActive: true,
    },
    {
      name: "Oven Installation",
      slug: "oven-installation",
      description: "New oven installation and safety setup.",
      isActive: true,
    },
  ],
  geyser: [
    {
      name: "Geyser Repair",
      slug: "geyser-repair",
      description: "Water heater and heating coil repair support.",
      isActive: true,
    },
    {
      name: "Geyser Installation",
      slug: "geyser-installation",
      description: "Geyser installation with safe electrical fitting.",
      isActive: true,
    },
    {
      name: "Geyser Thermostat Fix",
      slug: "geyser-thermostat-fix",
      description: "Thermostat testing and replacement support.",
      isActive: true,
    },
  ],
  electrical: [
    {
      name: "Electrical Wiring Repair",
      slug: "electrical-wiring-repair",
      description: "Home wiring fault detection and repair.",
      isActive: true,
    },
    {
      name: "Switch Socket Repair",
      slug: "switch-socket-repair",
      description: "Switchboard and socket fault repair.",
      isActive: true,
    },
    {
      name: "Circuit Breaker Service",
      slug: "circuit-breaker-service",
      description: "MCB/circuit breaker servicing and replacement checks.",
      isActive: true,
    },
  ],
};

const areas: AreaSeed[] = [
  { name: "Mirpur", slug: "mirpur", city: "Dhaka", zone: "North", isActive: true },
  { name: "Shewrapara", slug: "shewrapara", city: "Dhaka", zone: "North", isActive: true },
  { name: "Uttara", slug: "uttara", city: "Dhaka", zone: "North", isActive: true },
  { name: "Dhanmondi", slug: "dhanmondi", city: "Dhaka", zone: "Central", isActive: true },
  { name: "Mohammadpur", slug: "mohammadpur", city: "Dhaka", zone: "West", isActive: true },
  { name: "Banani", slug: "banani", city: "Dhaka", zone: "Central", isActive: true },
  { name: "Gulshan", slug: "gulshan", city: "Dhaka", zone: "Central", isActive: true },
  { name: "Badda", slug: "badda", city: "Dhaka", zone: "East", isActive: true },
  { name: "Rampura", slug: "rampura", city: "Dhaka", zone: "East", isActive: true },
  { name: "Jatrabari", slug: "jatrabari", city: "Dhaka", zone: "South", isActive: true },
];

async function seedCategoriesAndServices() {
  const categoryIdBySlug = new Map<string, string>();

  for (const category of categories) {
    const record = await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        basePrice: category.basePrice,
        inspectionCharge: category.inspectionCharge,
        estimatedDuration: category.estimatedDuration,
        isActive: category.isActive,
      },
      create: category,
    });

    categoryIdBySlug.set(record.slug, record.id);
  }

  let serviceUpserts = 0;

  for (const [categorySlug, services] of Object.entries(servicesByCategorySlug)) {
    const categoryId = categoryIdBySlug.get(categorySlug);

    if (!categoryId) {
      throw new Error(`Missing category id for slug: ${categorySlug}`);
    }

    for (const service of services) {
      await prisma.service.upsert({
        where: { slug: service.slug },
        update: {
          categoryId,
          name: service.name,
          description: service.description,
          isActive: service.isActive,
        },
        create: {
          categoryId,
          name: service.name,
          slug: service.slug,
          description: service.description,
          isActive: service.isActive,
        },
      });
      serviceUpserts += 1;
    }
  }

  return {
    categoriesUpserted: categories.length,
    servicesUpserted: serviceUpserts,
  };
}

async function seedAreas() {
  for (const area of areas) {
    await prisma.serviceArea.upsert({
      where: { slug: area.slug },
      update: {
        name: area.name,
        city: area.city,
        zone: area.zone,
        isActive: area.isActive,
      },
      create: area,
    });
  }

  return { areasUpserted: areas.length };
}

async function main() {
  const categoryServiceResult = await seedCategoriesAndServices();
  const areaResult = await seedAreas();

  const [categoryCount, serviceCount, areaCount] = await Promise.all([
    prisma.serviceCategory.count(),
    prisma.service.count(),
    prisma.serviceArea.count(),
  ]);

  console.log("Seed completed", {
    ...categoryServiceResult,
    ...areaResult,
    totals: {
      serviceCategories: categoryCount,
      services: serviceCount,
      serviceAreas: areaCount,
    },
  });
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
