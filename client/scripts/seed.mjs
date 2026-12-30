// Seed demo accounts, crops, and open harvest batches for KrishiHaat.
// Run from client/: npm run seed
import { MongoClient, ObjectId } from "mongodb";
import { hashPassword } from "better-auth/crypto";

const dbUrl = process.env.DB_URL;
if (!dbUrl) {
  console.error("DB_URL is missing. Add it to client/.env before running the seed script.");
  process.exit(1);
}

const client = new MongoClient(dbUrl);

const daysFromNow = (days) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
};

async function seed() {
  await client.connect();
  const db = client.db("krishi-haat");

  const now = new Date();

  // 1. Create or refresh the three demo accounts used for testing each role.
  async function upsertDemoUser({ name, email, password, role, isVerified, phone, district, address, farmName }) {
    let user = await db.collection("user").findOne({ email });

    if (!user) {
      const userId = new ObjectId();
      user = {
        _id: userId,
        name,
        email,
        emailVerified: false,
        createdAt: now,
        updatedAt: now,
        role,
        isVerified: Boolean(isVerified),
        phone: phone || "",
        district: district || "",
        address: address || "",
        farmName: farmName || "",
      };
      await db.collection("user").insertOne(user);
    } else {
      await db.collection("user").updateOne(
        { _id: user._id },
        {
          $set: {
            name,
            role,
            isVerified: Boolean(isVerified),
            phone: phone || "",
            district: district || "",
            address: address || "",
            farmName: farmName || "",
            updatedAt: now,
          },
        },
      );
    }

    const credentialAccount = await db.collection("account").findOne({
      userId: user._id,
      providerId: "credential",
    });

    if (!credentialAccount) {
      await db.collection("account").insertOne({
        _id: new ObjectId(),
        accountId: user._id.toHexString(),
        providerId: "credential",
        userId: user._id,
        password: await hashPassword(password),
        createdAt: now,
        updatedAt: now,
      });
    }

    return user;
  }

  const admin = await upsertDemoUser({
    name: "KrishiHaat Admin",
    email: "admin@krishihaat.com",
    password: "Admin@123",
    role: "admin",
    isVerified: true,
    phone: "01700000001",
    district: "Dhaka",
    address: "Dhaka, Bangladesh",
  });

  const operator = await upsertDemoUser({
    name: "Rahim Farm Group",
    email: "operator@krishihaat.com",
    password: "Operator@123",
    role: "operator",
    isVerified: true,
    phone: "01700000002",
    district: "Rajshahi",
    address: "Paba, Rajshahi",
    farmName: "Rahim Agro Farm",
  });

  await upsertDemoUser({
    name: "Karim Buyer",
    email: "buyer@krishihaat.com",
    password: "Buyer@123",
    role: "user",
    isVerified: false,
    phone: "01700000003",
    district: "Dhaka",
    address: "Mirpur, Dhaka",
  });

  // 2. Seed the crop catalog used by the operator batch form.
  const crops = [
    {
      name: "Mango",
      category: "Fruit",
      image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80",
    },
    {
      name: "Tomato",
      category: "Vegetable",
      image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1200&q=80",
    },
    {
      name: "Rice",
      category: "Grain",
      image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80",
    },
    {
      name: "Potato",
      category: "Vegetable",
      image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1200&q=80",
    },
    {
      name: "Milk",
      category: "Dairy",
      image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1200&q=80",
    },
    {
      name: "Spinach",
      category: "Vegetable",
      image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=1200&q=80",
    },
  ];

  for (const crop of crops) {
    await db.collection("crops").updateOne(
      { name: crop.name },
      {
        $set: {
          ...crop,
          active: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
  }

  // 3. Seed open harvest batches owned by the verified demo operator.
  const batchSeeds = [
    {
      title: "Rajshahi Himsagar Mango Harvest",
      cropName: "Mango",
      category: "Fruit",
      image: crops[0].image,
      district: "Rajshahi",
      harvestInDays: 8,
      totalKg: 400,
      pricePerKg: 120,
      minOrderKg: 5,
      deliveryCharge: 100,
      description:
        "Sweet Himsagar mangoes hand-picked from Rahim Agro Farm and packed fresh for pre-order delivery.",
    },
    {
      title: "Bogura Early Winter Tomato",
      cropName: "Tomato",
      category: "Vegetable",
      image: crops[1].image,
      district: "Bogura",
      harvestInDays: 12,
      totalKg: 600,
      pricePerKg: 45,
      minOrderKg: 10,
      deliveryCharge: 80,
      description:
        "Firm, ripe winter tomatoes grown with careful pest control and harvested to order.",
    },
    {
      title: "Dinajpur Aromatic Miniket Rice",
      cropName: "Rice",
      category: "Grain",
      image: crops[2].image,
      district: "Dinajpur",
      harvestInDays: 18,
      totalKg: 1200,
      pricePerKg: 72,
      minOrderKg: 20,
      deliveryCharge: 120,
      description:
        "Freshly milled aromatic miniket rice from the current harvest season.",
    },
    {
      title: "Munshiganj Fresh Potato Harvest",
      cropName: "Potato",
      category: "Vegetable",
      image: crops[3].image,
      district: "Munshiganj",
      harvestInDays: 10,
      totalKg: 900,
      pricePerKg: 32,
      minOrderKg: 15,
      deliveryCharge: 90,
      description:
        "Clean, sorted potatoes straight from Munshiganj farms, ideal for families and local shops.",
    },
    {
      title: "Sirajganj Farm Fresh Milk",
      cropName: "Milk",
      category: "Dairy",
      image: crops[4].image,
      district: "Sirajganj",
      harvestInDays: 5,
      totalKg: 150,
      pricePerKg: 95,
      minOrderKg: 5,
      deliveryCharge: 60,
      description:
        "Daily fresh cow milk from a verified dairy farm group, chilled and delivered early morning.",
    },
    {
      title: "Jashore Tender Spinach Batch",
      cropName: "Spinach",
      category: "Vegetable",
      image: crops[5].image,
      district: "Jashore",
      harvestInDays: 7,
      totalKg: 250,
      pricePerKg: 38,
      minOrderKg: 5,
      deliveryCharge: 70,
      description:
        "Tender green spinach leaves harvested the same morning for maximum freshness.",
    },
  ];

  for (const seedBatch of batchSeeds) {
    const existing = await db.collection("batches").findOne({
      title: seedBatch.title,
      operatorEmail: operator.email,
    });
    if (existing) continue;

    const { harvestInDays, ...rest } = seedBatch;
    await db.collection("batches").insertOne({
      ...rest,
      harvestDate: daysFromNow(harvestInDays),
      availableKg: seedBatch.totalKg,
      status: "open",
      operatorId: operator._id,
      operatorEmail: operator.email,
      operatorName: operator.name,
      farmName: operator.farmName,
      createdAt: now,
      updatedAt: now,
    });
  }

  console.log("Seed complete.");
  console.log("Admin login: admin@krishihaat.com / Admin@123");
  console.log("Operator login: operator@krishihaat.com / Operator@123");
  console.log("Buyer login: buyer@krishihaat.com / Buyer@123");
}

try {
  await seed();
} catch (error) {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
