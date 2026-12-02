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
export default rows.map(([name,category,brand,price,description],index)=>({
 name,category,brand,price,
 description:`${description} Reference catalogue price checked 02 December 2026; actual retailer prices and availability may vary.`,
 stock:8+(index%13),rating:0,image:"",isActive:true
}));
