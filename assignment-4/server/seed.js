const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/Product");

dotenv.config();
dotenv.config({ path: "atlas-credentials.env" });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/daraz_store";
const products = [
  {
    "name": "Wireless Over-Ear Noise-Cancelling Headphones",
    "price": 4499,
    "originalPrice": 6999,
    "discount": "-36%",
    "image": "images/product-1.png",
    "alt": "Wireless ANC Headphones",
    "brand": "SoundPro",
    "rating": "4.8",
    "reviews": 342,
    "description": "High-fidelity wireless audio featuring active hybrid noise cancellation. Enjoy rich, deep bass and 40 hours of continuous wireless playback on a single charge.",
    "specs": [
      {
        "label": "Brand",
        "value": "SoundPro Audio"
      },
      {
        "label": "Model",
        "value": "SP-ANC900X"
      },
      {
        "label": "Bluetooth Version",
        "value": "5.3"
      },
      {
        "label": "Battery Playtime",
        "value": "40 Hours (ANC On) / 55 Hours (ANC Off)"
      },
      {
        "label": "Charging Port",
        "value": "USB Type-C Fast Charging"
      },
      {
        "label": "Drivers",
        "value": "40mm Dynamic Neodymium Drivers"
      },
      {
        "label": "Microphone",
        "value": "Dual Built-in Noise Reduction Mic"
      },
      {
        "label": "In the Box",
        "value": "Headphones, USB-C Cable, 3.5mm Aux Cable, User Guide"
      }
    ],
    "productId": 1
  },
  {
    "name": "Flagship 5G Smartphone 6.7 AMOLED Display",
    "price": 54999,
    "originalPrice": 64999,
    "discount": "-15%",
    "image": "images/product-2.png",
    "alt": "Smartphone",
    "brand": "NovaMobile",
    "rating": "4.7",
    "reviews": 518,
    "description": "Sleek 5G smartphone with a vibrant 6.7-inch 120Hz AMOLED display, fast charging battery, and triple rear camera array for crisp day and night shots.",
    "specs": [
      {
        "label": "Brand",
        "value": "NovaMobile"
      },
      {
        "label": "Display",
        "value": "6.7-inch FHD+ AMOLED 120Hz"
      },
      {
        "label": "Storage & RAM",
        "value": "256GB / 8GB RAM"
      },
      {
        "label": "Battery",
        "value": "5000mAh with 45W Fast Charge"
      },
      {
        "label": "Camera",
        "value": "64MP Main + 8MP Ultra-Wide + 2MP Macro"
      },
      {
        "label": "Connectivity",
        "value": "5G, Dual SIM, Wi-Fi 6, Bluetooth 5.2"
      }
    ],
    "productId": 2
  },
  {
    "name": "Smart Fitness Watch with Heart Rate & SpO2",
    "price": 3250,
    "originalPrice": 5000,
    "discount": "-35%",
    "image": "images/product-3.png",
    "alt": "Smartwatch",
    "brand": "FitPulse",
    "rating": "4.6",
    "reviews": 289,
    "description": "Lightweight everyday smartwatch with continuous heart rate, blood oxygen tracking, sleep monitoring, call alerts, and multi-sport workout modes.",
    "specs": [
      {
        "label": "Brand",
        "value": "FitPulse"
      },
      {
        "label": "Screen",
        "value": "1.69-inch IPS Full Touch"
      },
      {
        "label": "Battery Life",
        "value": "Up to 7 Days"
      },
      {
        "label": "Water Resistance",
        "value": "IP68"
      },
      {
        "label": "Sensors",
        "value": "Heart Rate, SpO2, Pedometer, Sleep Tracker"
      }
    ],
    "productId": 3
  },
  {
    "name": "Fast Qi Wireless Charging Pad 15W Slim",
    "price": 1899,
    "originalPrice": 2500,
    "discount": "-24%",
    "image": "images/product-4.png",
    "alt": "Wireless Charger",
    "brand": "VoltEdge",
    "rating": "4.5",
    "reviews": 194,
    "description": "Compact ultra-slim wireless charging pad with 15W fast charge output, non-slip silicone base, and built-in temperature protection.",
    "specs": [
      {
        "label": "Brand",
        "value": "VoltEdge"
      },
      {
        "label": "Output",
        "value": "5W / 7.5W / 10W / 15W Max"
      },
      {
        "label": "Input",
        "value": "USB Type-C (9V/2A)"
      },
      {
        "label": "Compatibility",
        "value": "All Qi-Enabled Smartphones & Earbuds"
      },
      {
        "label": "Safety",
        "value": "Over-current, Over-voltage, Foreign Object Detection"
      }
    ],
    "productId": 4
  },
  {
    "name": "Ergonomic Office & Gaming Chair Lumbar Support",
    "price": 18500,
    "originalPrice": 24000,
    "discount": "-23%",
    "image": "images/product-5.png",
    "alt": "Gaming Chair",
    "brand": "ComfortDesk",
    "rating": "4.9",
    "reviews": 127,
    "description": "High-back ergonomic chair built for long study and work sessions with adjustable lumbar cushion, breathable mesh back, and smooth reclining lock.",
    "specs": [
      {
        "label": "Brand",
        "value": "ComfortDesk"
      },
      {
        "label": "Material",
        "value": "PU Leather & High-Density Foam"
      },
      {
        "label": "Max Load",
        "value": "150 kg"
      },
      {
        "label": "Recline Angle",
        "value": "90° to 150°"
      },
      {
        "label": "Base",
        "value": "Heavy-Duty Steel with 360° Casters"
      }
    ],
    "productId": 5
  },
  {
    "name": "Mechanical RGB Gaming Keyboard Clicky Switches",
    "price": 5799,
    "originalPrice": 7999,
    "discount": "-28%",
    "image": "images/product-6.png",
    "alt": "Keyboard",
    "brand": "KeyCraft",
    "rating": "4.8",
    "reviews": 412,
    "description": "Tenkeyless mechanical keyboard with tactile blue switches, customizable RGB backlighting, full anti-ghosting, and durable double-shot keycaps.",
    "specs": [
      {
        "label": "Brand",
        "value": "KeyCraft"
      },
      {
        "label": "Switches",
        "value": "Tactile Blue Mechanical"
      },
      {
        "label": "Layout",
        "value": "87-Key Tenkeyless (TKL)"
      },
      {
        "label": "Backlight",
        "value": "18 RGB Lighting Modes"
      },
      {
        "label": "Connection",
        "value": "Detachable Braided USB-C Cable"
      }
    ],
    "productId": 6
  },
  {
    "name": "Ultra HD 4K Action Camera Waterproof 30m",
    "price": 12499,
    "originalPrice": 16000,
    "discount": "-22%",
    "image": "images/product-7.png",
    "alt": "Action Camera",
    "brand": "PeakCam",
    "rating": "4.6",
    "reviews": 163,
    "description": "Rugged 4K action camera with electronic image stabilization, 170-degree wide-angle lens, Wi-Fi transfer, and waterproof housing up to 30 meters.",
    "specs": [
      {
        "label": "Brand",
        "value": "PeakCam"
      },
      {
        "label": "Video Resolution",
        "value": "4K at 30fps / 1080p at 60fps"
      },
      {
        "label": "Lens",
        "value": "170° Wide-Angle"
      },
      {
        "label": "Waterproof Depth",
        "value": "30m with Case"
      },
      {
        "label": "Storage",
        "value": "MicroSD up to 128GB"
      }
    ],
    "productId": 7
  },
  {
    "name": "Stainless Steel Electric Kettle 1.8L (1500W)",
    "price": 2850,
    "originalPrice": 3800,
    "discount": "-25%",
    "image": "images/product-8.png",
    "alt": "Electric Kettle",
    "brand": "HomeBrew",
    "rating": "4.7",
    "reviews": 605,
    "description": "Fast-boiling 1.8L stainless steel kettle featuring a 1500W concealed heating element, auto shut-off safety, boil-dry protection, and 360-degree swivel base.",
    "specs": [
      {
        "label": "Brand",
        "value": "HomeBrew"
      },
      {
        "label": "Capacity",
        "value": "1.8 Liters"
      },
      {
        "label": "Power",
        "value": "1500W"
      },
      {
        "label": "Body Material",
        "value": "Food-Grade Stainless Steel"
      },
      {
        "label": "Safety",
        "value": "Auto Shut-Off & Boil-Dry Protection"
      }
    ],
    "productId": 8
  }
];

async function runSeed() {
  try {
    await mongoose.connect(MONGO_URI, { dbName: "daraz_store" });
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log("Seeded " + products.length + " products into MongoDB.");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
}

runSeed();
