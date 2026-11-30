
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/database.js";
import Product from "../models/Product.js";

const products = [
  {
    name: "Wireless Bluetooth Headphones",
    description: "Premium wireless headphones with noise cancellation and clear sound.",
    price: 2499,
    category: "Electronics",
    brand: "SoundMax",
    image: "https://placehold.co/600x400?text=Headphones",
    stock: 25,
    rating: 4.5
  },
  {
    name: "Smart Watch Pro",
    description: "Smart watch with fitness tracking, heart rate monitoring and notifications.",
    price: 3499,
    category: "Electronics",
    brand: "TechPro",
    image: "https://placehold.co/600x400?text=Smart+Watch",
    stock: 20,
    rating: 4.6
  },
  {
    name: "Running Shoes",
    description: "Comfortable lightweight running shoes for everyday use.",
    price: 1999,
    category: "Fashion",
    brand: "SportFlex",
    image: "https://placehold.co/600x400?text=Running+Shoes",
    stock: 30,
    rating: 4.3
  },
  {
    name: "Travel Backpack",
    description: "Durable backpack with multiple compartments for travel and work.",
    price: 1499,
    category: "Accessories",
    brand: "TravelPro",
    image: "https://placehold.co/600x400?text=Backpack",
    stock: 15,
    rating: 4.4
  },
  {
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse with precise tracking.",
    price: 799,
    category: "Electronics",
    brand: "ClickTech",
    image: "https://placehold.co/600x400?text=Wireless+Mouse",
    stock: 40,
    rating: 4.2
  },
  {
    name: "Mechanical Keyboard",
    description: "Mechanical keyboard designed for comfortable typing and gaming.",
    price: 2499,
    category: "Electronics",
    brand: "KeyMaster",
    image: "https://placehold.co/600x400?text=Keyboard",
    stock: 18,
    rating: 4.7
  }
];

async function seedProducts() {
  try {
    await connectDB();

    const operations = products.map((product) => ({
      updateOne: {
        filter: { name: product.name },
        update: { $set: product },
        upsert: true
      }
    }));

    const result = await Product.bulkWrite(operations);

    console.log("Product seeding completed!");
    console.log("Products added:", result.upsertedCount);
    console.log("Products updated:", result.modifiedCount);
    console.log("Total products in database:", await Product.countDocuments());
  } catch (error) {
    console.error("Product seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
