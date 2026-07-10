import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "../generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@rentnest.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin123!";
  const salt = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

  const hashedAdminPassword = await bcrypt.hash(adminPassword, salt);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "RentNest Admin",
      email: adminEmail,
      password: hashedAdminPassword,
      role: Role.ADMIN,
    },
  });

  console.log(
    `✅ Admin ready -> email: ${admin.email} / password: ${adminPassword}`,
  );

  // Sample categories
  const categoryNames = ["Apartment", "House", "Studio", "Condo"];
  const categories = [];
  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categories.push(category);
  }
  console.log(`✅ ${categories.length} categories ready`);

  // Sample landlord
  const landlordPassword = await bcrypt.hash("Landlord123!", salt);
  const landlord = await prisma.user.upsert({
    where: { email: "landlord@rentnest.com" },
    update: {},
    create: {
      name: "Sample Landlord",
      email: "landlord@rentnest.com",
      password: landlordPassword,
      role: Role.LANDLORD,
    },
  });
  console.log(
    `✅ Landlord ready -> email: landlord@rentnest.com / password: Landlord123!`,
  );

  // Sample tenant
  const tenantPassword = await bcrypt.hash("Tenant123!", salt);
  const tenant = await prisma.user.upsert({
    where: { email: "tenant@rentnest.com" },
    update: {},
    create: {
      name: "Sample Tenant",
      email: "tenant@rentnest.com",
      password: tenantPassword,
      role: Role.TENANT,
    },
  });
  console.log(
    `✅ Tenant ready -> email: tenant@rentnest.com / password: Tenant123!`,
  );

  // Sample properties
  const existingProperties = await prisma.property.count({
    where: { landlordId: landlord.id },
  });
  if (existingProperties === 0) {
    await prisma.property.createMany({
      data: [
        {
          title: "Cozy 2BR Apartment in Gulshan",
          description:
            "A cozy and modern 2-bedroom apartment close to Gulshan Circle. Fully furnished with modern amenities.",
          address: "House 12, Road 5, Gulshan",
          city: "Dhaka",
          price: 35000,
          bedrooms: 2,
          bathrooms: 2,
          sizeSqft: 1100,
          amenities: ["WiFi", "Parking", "Generator", "Security"],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[0]?.id,
        },
        {
          title: "Spacious Studio near Dhanmondi Lake",
          description:
            "A quiet studio apartment perfect for a single tenant or couple. Walking distance from Dhanmondi Lake.",
          address: "Road 8, Dhanmondi",
          city: "Dhaka",
          price: 18000,
          bedrooms: 1,
          bathrooms: 1,
          sizeSqft: 550,
          amenities: ["WiFi", "Lift"],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[2]?.id,
        },
        {
          title: "Modern 3BR House in Uttara",
          description:
            "A spacious family house in a quiet residential area of Uttara. Has a small garden and garage.",
          address: "Sector 7, Uttara",
          city: "Dhaka",
          price: 55000,
          bedrooms: 3,
          bathrooms: 3,
          sizeSqft: 1800,
          amenities: ["WiFi", "Parking", "Generator", "Garden", "Security"],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[1]?.id,
        },
        {
          title: "Affordable 1BR Apartment in Mirpur",
          description:
            "Budget-friendly apartment ideal for young professionals. Close to metro station.",
          address: "Block B, Mirpur 10",
          city: "Dhaka",
          price: 12000,
          bedrooms: 1,
          bathrooms: 1,
          sizeSqft: 450,
          amenities: ["WiFi"],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[0]?.id,
        },
        {
          title: "Luxury Condo in Banani",
          description:
            "High-end condo with rooftop access, gym, and 24/7 concierge. Perfect for executives.",
          address: "Road 11, Banani",
          city: "Dhaka",
          price: 80000,
          bedrooms: 3,
          bathrooms: 3,
          sizeSqft: 2200,
          amenities: [
            "WiFi",
            "Gym",
            "Rooftop",
            "Parking",
            "Generator",
            "Lift",
            "Security",
          ],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[3]?.id,
        },
        {
          title: "Sea View Apartment in Chittagong",
          description:
            "Beautiful apartment with partial sea view near Patenga beach area.",
          address: "Patenga Road, Chittagong",
          city: "Chittagong",
          price: 28000,
          bedrooms: 2,
          bathrooms: 2,
          sizeSqft: 950,
          amenities: ["WiFi", "Parking", "Generator"],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[0]?.id,
        },
        {
          title: "Cozy Studio in Sylhet City",
          description:
            "Well-maintained studio apartment in the heart of Sylhet city. Close to all amenities.",
          address: "Zindabazar, Sylhet",
          city: "Sylhet",
          price: 10000,
          bedrooms: 1,
          bathrooms: 1,
          sizeSqft: 400,
          amenities: ["WiFi"],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[2]?.id,
        },
        {
          title: "Spacious Family House in Rajshahi",
          description:
            "Large family house with a big yard. Quiet neighborhood, great for families with children.",
          address: "Uposhohor, Rajshahi",
          city: "Rajshahi",
          price: 22000,
          bedrooms: 4,
          bathrooms: 2,
          sizeSqft: 2000,
          amenities: ["Parking", "Garden", "Generator"],
          images: [],
          landlordId: landlord.id,
          categoryId: categories[1]?.id,
        },
      ],
    });
    console.log("✅ 8 sample properties created");
  }

  console.log("\n🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
