const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

const products = [
  {
    id: 1,
    name: "Wireless Over-Ear Noise-Cancelling Headphones",
    category: "Electronics",
    price: 4499
  },
  {
    id: 2,
    name: "Flagship 5G Smartphone 6.7 AMOLED Display",
    category: "Mobiles",
    price: 54999
  },
  {
    id: 3,
    name: "Smart Fitness Watch with Heart Rate & SpO2",
    category: "Electronics",
    price: 3250
  },
  {
    id: 4,
    name: "Fast Qi Wireless Charging Pad 15W Slim",
    category: "Mobiles",
    price: 1899
  },
  {
    id: 5,
    name: "Ergonomic Office & Gaming Chair Lumbar Support",
    category: "Home & Living",
    price: 18500
  },
  {
    id: 6,
    name: "Stainless Steel Electric Kettle 1.8L (1500W)",
    category: "Home & Living",
    price: 2850
  }
];

app.get("/api/products", function (req, res) {
  res.status(200).json(products);
});

app.listen(PORT, function () {
  console.log("API server running on http://localhost:" + PORT);
});
