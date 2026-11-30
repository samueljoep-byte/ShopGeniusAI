
const groups = [
  {
    category: "Mobiles",
    names: [
      "Apple iPhone 16",
      "Samsung Galaxy S25",
      "Google Pixel 9",
      "OnePlus 13",
      "Redmi Note 14",
      "Samsung Galaxy A56",
      "Motorola Edge 50",
      "Nothing Phone 2a",
      "Realme 14 Pro",
      "Vivo V50"
    ],
    basePrice: 15000
  },
  {
    category: "Laptops",
    names: [
      "HP Pavilion Laptop",
      "Dell Inspiron 15",
      "Lenovo IdeaPad Slim 5",
      "Apple MacBook Air M3",
      "ASUS VivoBook 15",
      "Acer Aspire 5",
      "HP Victus Gaming Laptop",
      "Lenovo ThinkPad E14",
      "Dell XPS 13",
      "ASUS TUF Gaming Laptop"
    ],
    basePrice: 35000
  },
  {
    category: "Electronics",
    names: [
      "Sony WH-1000XM5 Headphones",
      "JBL Flip 6 Speaker",
      "Apple AirPods Pro",
      "Samsung Galaxy Buds",
      "boAt Rockerz Headphones",
      "Logitech Wireless Mouse",
      "Mechanical Gaming Keyboard",
      "Canon EOS Camera",
      "GoPro HERO Camera",
      "Anker Power Bank"
    ],
    basePrice: 1000
  },
  {
    category: "Fashion",
    names: [
      "Men's Cotton T-Shirt",
      "Men's Casual Shirt",
      "Men's Denim Jeans",
      "Women's Floral Dress",
      "Women's Kurti",
      "Women's Denim Jacket",
      "Men's Formal Trousers",
      "Women's Handbag",
      "Men's Hoodie",
      "Women's Saree"
    ],
    basePrice: 599
  },
  {
    category: "Footwear",
    names: [
      "Nike Air Max Shoes",
      "Adidas Ultraboost Shoes",
      "Puma Running Shoes",
      "Reebok Sports Shoes",
      "Men's Formal Shoes",
      "Women's Sneakers",
      "Men's Casual Loafers",
      "Women's High Heels",
      "Crocs Classic Clogs",
      "Converse Canvas Shoes"
    ],
    basePrice: 999
  },
  {
    category: "Home and Kitchen",
    names: [
      "Stainless Steel Cookware Set",
      "Non-Stick Frying Pan",
      "Electric Kettle",
      "Mixer Grinder",
      "Water Bottle",
      "Dinner Set",
      "Air Fryer",
      "Coffee Maker",
      "Pressure Cooker",
      "Kitchen Storage Containers"
    ],
    basePrice: 499
  },
  {
    category: "Home Appliances",
    names: [
      "LG Double Door Refrigerator",
      "Samsung Washing Machine",
      "Dyson Vacuum Cleaner",
      "Philips Air Purifier",
      "LG LED Television",
      "Voltas Air Conditioner",
      "Microwave Oven",
      "Ceiling Fan",
      "Room Heater",
      "Robot Vacuum Cleaner"
    ],
    basePrice: 5000
  },
  {
    category: "Furniture and Decor",
    names: [
      "Modern Office Chair",
      "Wooden Study Table",
      "Queen Size Bed",
      "Three-Seater Sofa",
      "Bookshelf",
      "Bedside Table",
      "Floor Lamp",
      "Wall Clock",
      "Decorative Table Lamp",
      "Wooden Dining Table"
    ],
    basePrice: 1499
  },
  {
    category: "Beauty and Personal Care",
    names: [
      "Philips Hair Dryer",
      "Electric Hair Trimmer",
      "Electric Toothbrush",
      "Facial Cleansing Brush",
      "Skin Care Gift Set",
      "Makeup Brush Set",
      "Hair Straightener",
      "Beard Grooming Kit",
      "Perfume Gift Set",
      "Sunscreen Lotion"
    ],
    basePrice: 299
  },
  {
    category: "Sports and Fitness",
    names: [
      "Yoga Mat",
      "Adjustable Dumbbells",
      "Resistance Bands",
      "Treadmill",
      "Cricket Bat",
      "Football",
      "Badminton Racket",
      "Cycling Helmet",
      "Fitness Smartwatch",
      "Skipping Rope"
    ],
    basePrice: 399
  }
];

const demoProducts = groups.flatMap((group) =>
  group.names.map((name, index) => ({
    name,
    category: group.category,
    brand: "Generic",
    price: group.basePrice + index * 250,
    description: `${name} - a sample ${group.category.toLowerCase()} product in the ShopGenius AI demo catalogue. Product specifications and retailer availability should be verified before sale.`,
    stock: 10 + index * 2,
    rating: 0,
    isActive: true
  }))
);

export default demoProducts;
