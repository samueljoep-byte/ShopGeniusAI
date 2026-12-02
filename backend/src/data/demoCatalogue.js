// Curated India-market electronics catalogue. Reference prices checked 02 Dec 2026.
const rows = [
["Motorola Edge 70 Pro+","Mobiles","Motorola",47999,"Premium smartphone with a high-refresh display and advanced cameras."],
["Moto G37 Power","Mobiles","Motorola",15899,"Long-battery-life smartphone for everyday use."],
["Motorola Edge 70 Fusion","Mobiles","Motorola",29930,"Slim smartphone with a vivid display and versatile cameras."],
["Moto G06 Power","Mobiles","Motorola",11999,"Budget smartphone designed for dependable everyday use."],
["Motorola Edge 70 Pro","Mobiles","Motorola",39950,"Performance-focused smartphone with a premium display."],
["iPhone 18 Pro","Mobiles","Apple",164900,"Apple Pro smartphone with advanced photography and iOS features."],
["Samsung Galaxy S26 Ultra","Mobiles","Samsung",139899,"Samsung flagship smartphone with Galaxy AI and versatile cameras."],
["Vivo X300 Ultra","Mobiles","Vivo",159999,"Premium Vivo smartphone focused on photography and performance."],
["Samsung Galaxy Z Fold 8","Mobiles","Samsung",174999,"Foldable Samsung smartphone designed for multitasking."],
["OnePlus 15R","Mobiles","OnePlus",45044,"OnePlus smartphone built for fast everyday performance."],
["Dell 14S (2026)","Laptops","Dell",79990,"2026 Dell laptop for productivity, study and office work."],
["HP ProBook 4 G2iS 14","Laptops","HP",79999,"Business-focused HP laptop for office productivity."],
["HP OmniBook 5 14","Laptops","HP",109999,"Compact HP laptop for productivity and portable computing."],
["HP OmniBook Ultra 16","Laptops","HP",549999,"Premium large-screen laptop for creative and professional workflows."],
["Dell XPS 16 Creator Edition","Laptops","Dell",449990,"Premium creator laptop with high-end display and performance."],
["ASUS ProArt P14 (2026)","Laptops","ASUS",329990,"Creator laptop for design and content production."],
["MacBook Pro 16-inch M5 Max","Laptops","Apple",589900,"Apple MacBook Pro for demanding professional creative workloads."],
["Samsung Galaxy Book 6 Ultra","Laptops","Samsung",490190,"Premium Samsung laptop for demanding productivity and creative tasks."],
["Noise ColorFit Pro 6 Smartwatch","Electronics Gadgets","Noise",5499,"Smartwatch with fitness tracking and touchscreen display."],
["boAt Ultima Prime Smartwatch","Electronics Gadgets","boAt",1799,"Affordable smartwatch with AMOLED display and health tracking."],
["U&i PowerHub 50000mAh Power Bank","Electronics Gadgets","U&i",3199,"High-capacity power bank with multiple charging connections."],
["U&i Spark 30000mAh Power Bank","Electronics Gadgets","U&i",2049,"30000mAh portable power bank with up to 33W charging."],
["U&i Mini 5000mAh Wireless Power Bank","Electronics Gadgets","U&i",1399,"Compact power bank with wired and wireless charging."],
["U&i VIP 20000mAh Power Bank","Electronics Gadgets","U&i",1299,"20000mAh portable power bank with up to 33W charging."],
["U&i Fireclip-2 Open Wireless Earbuds","Electronics Gadgets","U&i",1099,"Open-ear wireless audio with Bluetooth and USB-C charging."],
["U&i Sonic 28 Wireless Speaker","Electronics Gadgets","U&i",949,"Portable 20W wireless speaker with multiple audio inputs."],
["U&i Sonic 30 Bluetooth Speaker","Electronics Gadgets","U&i",549,"Compact 10W Bluetooth speaker for portable music."],
["U&i Armor Series TWS Earbuds","Electronics Gadgets","U&i",449,"True wireless earbuds with low-latency audio and USB-C."],
["realme Buds T500 Pro","Electronics Gadgets","realme",3199,"True wireless earbuds with active noise cancellation."],
["Samsung Galaxy Buds Core","Electronics Gadgets","Samsung",1999,"Compact Samsung true wireless earbuds."]
];

const verifiedSpecs = {
  "Motorola Edge 70 Pro+": {
    display: "6.8-inch Extreme AMOLED, 2772 × 1272, up to 144Hz",
    processor: "MediaTek Dimensity 8500 Extreme",
    memory: "12GB LPDDR5X",
    storage: "256GB UFS 4.1",
    rearCamera: "50MP main + 50MP 3.5× periscope + 50MP ultra-wide",
    frontCamera: "50MP autofocus",
    battery: "6,500mAh silicon-carbon",
    charging: "90W wired, 15W wireless",
    protection: "IP68/IP69, MIL-STD-810H",
    operatingSystem: "Android 16",
    source: "https://www.motorola.in/smartphones-motorola-edge-70-pro-plus/p?skuId=677"
  },
  "iPhone 18 Pro": {
    display: "6.3-inch Super Retina XDR OLED, 2622 × 1206, ProMotion up to 120Hz",
    processor: "Apple A20 Pro",
    storage: "256GB / 512GB / 1TB / 2TB",
    rearCamera: "48MP main + 48MP ultra-wide + 48MP 4× telephoto",
    frontCamera: "18MP Center Stage",
    battery: "Up to 34 hours video playback (Apple rating)",
    protection: "IP68",
    connectivity: "5G, Wi-Fi 7, Bluetooth 6",
    operatingSystem: "iOS 27",
    source: "https://www.apple.com/in/iphone-18-pro/specs/"
  },
  "Moto G37 Power": {
    display: "6.7-inch LCD, HD+ 1604 × 720, up to 120Hz",
    processor: "MediaTek Dimensity 6400, 6nm",
    memory: "8GB RAM variant listed; 4GB variants also available",
    storage: "64GB / 128GB, microSD expansion up to 1TB",
    rearCamera: "50MP main camera",
    battery: "7,000mAh",
    charging: "30W TurboPower",
    protection: "IP64, MIL-STD-810H, Gorilla Glass 7i",
    source: "https://www.motorola.in/smartphones-moto-g37-power/p"
  },
  "ASUS ProArt P14 (2026)": {
    display: "14-inch 3K OLED (2880 × 1800), 120Hz, touch",
    processor: "NVIDIA RTX Spark N1X, 18-core CPU",
    graphics: "NVIDIA Blackwell, 5120-core GPU",
    memory: "24GB LPDDR5X",
    storage: "1TB PCIe 4.0 NVMe SSD",
    battery: "90Wh",
    connectivity: "Wi-Fi 7, Bluetooth 5.4",
    weight: "1.48kg",
    operatingSystem: "Windows 11 Home",
    source: "https://www.asus.com/in/laptops/for-creators/proart/proart-p14-h7407/techspec/"
  },
  "Noise ColorFit Pro 6 Smartwatch": {
    display: "1.85-inch AMOLED, 390 × 450",
    connectivity: "Bluetooth 5.3",
    battery: "Up to 7 days typical use",
    waterResistance: "IP68",
    sensors: "Heart rate, SpO2",
    compatibility: "iOS 17+ / Android 9+",
    charging: "Up to 2 hours",
    source: "https://www.gonoise.com/products/noise-colorfit-pro-6-smart-watch"
  }
};

const officialImages = {
  "Noise ColorFit Pro 6 Smartwatch": "https://www.gonoise.com/cdn/shop/files/Artboard_16.webp?v=1773139487&width=1200"
};

export default rows.map(([name,category,brand,price,description],index)=>({
  name,category,brand,price,
  description:`${description} Reference catalogue price checked 02 December 2026; actual retailer prices and availability may vary.`,
  specifications: verifiedSpecs[name] || {},
  image: officialImages[name] || "",
  ...(officialImages[name] ? { imageAttribution: { photographer: "Noise official product gallery", license: "Manufacturer product image", licenseUrl: "", sourceUrl: verifiedSpecs[name].source } } : {}),
  stock:8+(index%13),rating:0,isActive:true
}));
