const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/Product");

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

const products = [
  {
    name: "Wireless Over-Ear Noise-Cancelling Headphones",
    price: 4499,
    originalPrice: 6999,
    discount: "-36%",
    category: "Electronics",
    brand: "SoundPro Audio",
    image: "/images/product-1.png",
    description: "High-fidelity wireless audio featuring active hybrid noise cancellation, deep bass, and 40 hours of playback on a single charge.",
    rating: 4.8,
    reviews: 342,
    stock: 15,
    specs: [
      { label: "Model", value: "SP-ANC900X" },
      { label: "Bluetooth Version", value: "5.3" },
      { label: "Battery Playtime", value: "40 Hours (ANC On)" },
      { label: "Charging Port", value: "USB Type-C" }
    ]
  },
  {
    name: "Flagship 5G Smartphone 6.7 AMOLED Display",
    price: 54999,
    originalPrice: 64999,
    discount: "-15%",
    category: "Mobiles",
    brand: "NovaTech",
    image: "/images/product-2.png",
    description: "Fast 5G smartphone with a 120Hz AMOLED display, 8GB RAM, 256GB storage, and a 5000mAh fast-charging battery.",
    rating: 4.7,
    reviews: 218,
    stock: 8,
    specs: [
      { label: "Display", value: "6.7 inch AMOLED 120Hz" },
      { label: "Memory", value: "8GB RAM / 256GB Storage" },
      { label: "Battery", value: "5000mAh, 67W Fast Charge" },
      { label: "Warranty", value: "1 Year Official PTA Approved" }
    ]
  },
  {
    name: "Smart Fitness Watch with Heart Rate & SpO2",
    price: 3250,
    originalPrice: 5000,
    discount: "-35%",
    category: "Electronics",
    brand: "FitPulse",
    image: "/images/product-3.png",
    description: "Lightweight smartwatch with 24/7 heart rate and SpO2 monitoring, sleep tracking, call alerts, and IP68 water resistance.",
    rating: 4.6,
    reviews: 410,
    stock: 20,
    specs: [
      { label: "Screen", value: "1.83 inch HD Touch Display" },
      { label: "Water Resistance", value: "IP68" },
      { label: "Battery Life", value: "Up to 7 Days" },
      { label: "Compatibility", value: "Android & iOS" }
    ]
  },
  {
    name: "Fast Qi Wireless Charging Pad 15W Slim",
    price: 1899,
    originalPrice: 2500,
    discount: "-24%",
    category: "Mobiles",
    brand: "ChargeMax",
    image: "/images/product-4.png",
    description: "Ultra-slim 15W Qi wireless charging pad with over-heat protection, non-slip silicone base, and USB-C cable included.",
    rating: 4.5,
    reviews: 164,
    stock: 25,
    specs: [
      { label: "Output Power", value: "15W Max" },
      { label: "Input", value: "USB Type-C" },
      { label: "Safety", value: "Over-voltage & Temperature Protection" },
      { label: "Material", value: "Aluminum Alloy & Silicone" }
    ]
  },
  {
    name: "Ergonomic Office & Gaming Chair Lumbar Support",
    price: 18500,
    originalPrice: 24000,
    discount: "-23%",
    category: "Home & Living",
    brand: "ComfortDesk",
    image: "/images/product-5.png",
    description: "Breathable mesh ergonomic chair with adjustable lumbar support, reclining backrest, padded armrests, and smooth swivel casters.",
    rating: 4.7,
    reviews: 95,
    stock: 6,
    specs: [
      { label: "Material", value: "Breathable Mesh & Steel Base" },
      { label: "Max Load", value: "130 kg" },
      { label: "Height Adjustment", value: "Gas Lift Class 3" },
      { label: "Assembly", value: "Tools Included" }
    ]
  },
  {
    name: "Mechanical RGB Gaming Keyboard Clicky Switches",
    price: 5799,
    originalPrice: 7999,
    discount: "-28%",
    category: "Electronics",
    brand: "KeyForge",
    image: "/images/product-6.png",
    description: "Tactile mechanical keyboard with customizable RGB backlighting, full anti-ghosting keys, and a durable braided USB cable.",
    rating: 4.8,
    reviews: 287,
    stock: 12,
    specs: [
      { label: "Switch Type", value: "Blue Mechanical (Clicky)" },
      { label: "Layout", value: "87-Key Tenkeyless" },
      { label: "Backlight", value: "RGB (18 Modes)" },
      { label: "Connection", value: "Wired USB" }
    ]
  },
  {
    name: "Ultra HD 4K Action Camera Waterproof 30m",
    price: 12499,
    originalPrice: 16000,
    discount: "-22%",
    category: "Electronics",
    brand: "TrailCam",
    image: "/images/product-7.png",
    description: "Compact 4K/30fps action camera with electronic image stabilization, Wi-Fi preview, and a 30-meter waterproof case.",
    rating: 4.6,
    reviews: 129,
    stock: 10,
    specs: [
      { label: "Video Resolution", value: "4K 30fps / 1080p 60fps" },
      { label: "Waterproof Depth", value: "30m with Housing" },
      { label: "Lens Angle", value: "170 Degree Wide Angle" },
      { label: "Battery", value: "1050mAh Removable" }
    ]
  },
  {
    name: "Stainless Steel Electric Kettle 1.8L (1500W)",
    price: 2850,
    originalPrice: 3800,
    discount: "-25%",
    category: "Home & Living",
    brand: "HomeChef",
    image: "/images/product-8.png",
    description: "Fast-boil 1.8L stainless steel electric kettle with auto shut-off, boil-dry protection, and 360-degree cordless swivel base.",
    rating: 4.7,
    reviews: 312,
    stock: 18,
    specs: [
      { label: "Capacity", value: "1.8 Liters" },
      { label: "Power", value: "1500W" },
      { label: "Safety", value: "Auto Shut-Off & Boil-Dry Protection" },
      { label: "Body", value: "Food-Grade Stainless Steel" }
    ]
  }
];

async function seedDatabase() {
  if (!MONGO_URI) {
    console.error("Failed to connect to MongoDB: MONGO_URI is not set in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log("Seeded " + inserted.length + " products successfully");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
}

seedDatabase();
