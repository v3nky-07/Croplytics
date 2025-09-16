const admin = require('firebase-admin');

// --- Firebase Admin SDK Setup ---
// This script uses the same service account key as your server
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// --- The Complete Crop Database for India (with INR prices and more variety including fruits) ---
const cropData = {
    // North India
    "Punjab": [
        { name: "Wheat", state: "Punjab", optimal_ph: [6.0, 7.5], optimal_n: [120, 150], optimal_p: [60, 80], optimal_k: [40, 50], avg_yield_t_ha: 5.0, price_inr_t: 21500 },
        { name: "Rice (Paddy)", state: "Punjab", optimal_ph: [5.5, 7.0], optimal_n: [120, 180], optimal_p: [50, 80], optimal_k: [40, 60], avg_yield_t_ha: 4.5, price_inr_t: 22000 },
        { name: "Maize", state: "Punjab", optimal_ph: [5.8, 7.2], optimal_n: [150, 200], optimal_p: [60, 90], optimal_k: [50, 70], avg_yield_t_ha: 6.0, price_inr_t: 19500 },
        { name: "Cotton", state: "Punjab", optimal_ph: [6.0, 7.5], optimal_n: [100, 150], optimal_p: [50, 70], optimal_k: [50, 70], avg_yield_t_ha: 2.5, price_inr_t: 60000 },
        { name: "Sugarcane", state: "Punjab", optimal_ph: [6.5, 8.0], optimal_n: [150, 200], optimal_p: [60, 80], optimal_k: [50, 70], avg_yield_t_ha: 70.0, price_inr_t: 3800 },
        { name: "Kinnow (Citrus)", state: "Punjab", optimal_ph: [6.0, 7.5], optimal_n: [80, 100], optimal_p: [40, 60], optimal_k: [60, 80], avg_yield_t_ha: 25.0, price_inr_t: 20000 },
        { name: "Guava", state: "Punjab", optimal_ph: [6.5, 8.0], optimal_n: [90, 120], optimal_p: [50, 70], optimal_k: [70, 90], avg_yield_t_ha: 20.0, price_inr_t: 35000 },
    ],
    "Haryana": [
        { name: "Wheat", state: "Haryana", optimal_ph: [6.5, 7.5], optimal_n: [120, 150], optimal_p: [50, 70], optimal_k: [30, 50], avg_yield_t_ha: 4.8, price_inr_t: 21500 },
        { name: "Mustard", state: "Haryana", optimal_ph: [6.0, 7.5], optimal_n: [80, 100], optimal_p: [40, 60], optimal_k: [30, 40], avg_yield_t_ha: 2.5, price_inr_t: 54500 },
        { name: "Sugarcane", state: "Haryana", optimal_ph: [6.5, 8.0], optimal_n: [150, 200], optimal_p: [60, 80], optimal_k: [50, 70], avg_yield_t_ha: 75.0, price_inr_t: 3700 },
        { name: "Rice (Paddy)", state: "Haryana", optimal_ph: [6.0, 7.5], optimal_n: [120, 160], optimal_p: [50, 70], optimal_k: [40, 60], avg_yield_t_ha: 4.0, price_inr_t: 22000 },
        { name: "Bajra (Pearl Millet)", state: "Haryana", optimal_ph: [6.5, 8.0], optimal_n: [60, 80], optimal_p: [30, 50], optimal_k: [30, 40], avg_yield_t_ha: 2.0, price_inr_t: 23500 },
        { name: "Guava", state: "Haryana", optimal_ph: [6.5, 8.0], optimal_n: [90, 120], optimal_p: [50, 70], optimal_k: [70, 90], avg_yield_t_ha: 18.0, price_inr_t: 35000 },
        { name: "Ber (Jujube)", state: "Haryana", optimal_ph: [6.5, 8.5], optimal_n: [40, 60], optimal_p: [20, 30], optimal_k: [50, 70], avg_yield_t_ha: 15.0, price_inr_t: 30000 },
    ],
    "Uttar Pradesh": [
        { name: "Sugarcane", state: "Uttar Pradesh", optimal_ph: [6.5, 7.5], optimal_n: [150, 250], optimal_p: [60, 80], optimal_k: [60, 90], avg_yield_t_ha: 80.0, price_inr_t: 3500 },
        { name: "Wheat", state: "Uttar Pradesh", optimal_ph: [6.0, 7.5], optimal_n: [100, 150], optimal_p: [40, 60], optimal_k: [30, 50], avg_yield_t_ha: 4.5, price_inr_t: 21500 },
        { name: "Potato", state: "Uttar Pradesh", optimal_ph: [5.5, 7.0], optimal_n: [120, 180], optimal_p: [80, 100], optimal_k: [100, 150], avg_yield_t_ha: 30.0, price_inr_t: 12000 },
        { name: "Rice (Paddy)", state: "Uttar Pradesh", optimal_ph: [5.5, 7.0], optimal_n: [100, 150], optimal_p: [50, 70], optimal_k: [40, 60], avg_yield_t_ha: 3.5, price_inr_t: 22000 },
        { name: "Lentil (Masoor)", state: "Uttar Pradesh", optimal_ph: [6.0, 8.0], optimal_n: [20, 30], optimal_p: [40, 60], optimal_k: [20, 30], avg_yield_t_ha: 1.0, price_inr_t: 70000 },
        { name: "Mango", state: "Uttar Pradesh", optimal_ph: [6.5, 7.5], optimal_n: [80, 100], optimal_p: [40, 60], optimal_k: [70, 90], avg_yield_t_ha: 12.0, price_inr_t: 50000 },
        { name: "Guava", state: "Uttar Pradesh", optimal_ph: [6.5, 8.5], optimal_n: [90, 120], optimal_p: [50, 70], optimal_k: [70, 90], avg_yield_t_ha: 22.0, price_inr_t: 38000 },
    ],
    "Rajasthan": [
        { name: "Mustard", state: "Rajasthan", optimal_ph: [6.5, 7.5], optimal_n: [70, 90], optimal_p: [40, 50], optimal_k: [30, 40], avg_yield_t_ha: 1.5, price_inr_t: 54500 },
        { name: "Bajra (Pearl Millet)", state: "Rajasthan", optimal_ph: [6.0, 8.0], optimal_n: [40, 60], optimal_p: [20, 40], optimal_k: [20, 30], avg_yield_t_ha: 1.2, price_inr_t: 23500 },
        { name: "Wheat", state: "Rajasthan", optimal_ph: [6.5, 8.0], optimal_n: [100, 140], optimal_p: [50, 70], optimal_k: [30, 50], avg_yield_t_ha: 3.5, price_inr_t: 21500 },
        { name: "Gram (Chickpea)", state: "Rajasthan", optimal_ph: [6.5, 8.5], optimal_n: [20, 30], optimal_p: [40, 60], optimal_k: [20, 30], avg_yield_t_ha: 1.1, price_inr_t: 52000 },
        { name: "Groundnut", state: "Rajasthan", optimal_ph: [6.0, 7.5], optimal_n: [20, 40], optimal_p: [40, 60], optimal_k: [40, 50], avg_yield_t_ha: 1.8, price_inr_t: 58000 },
        { name: "Pomegranate", state: "Rajasthan", optimal_ph: [6.5, 8.0], optimal_n: [100, 120], optimal_p: [50, 70], optimal_k: [60, 80], avg_yield_t_ha: 10.0, price_inr_t: 90000 },
        { name: "Orange", state: "Rajasthan", optimal_ph: [6.0, 7.5], optimal_n: [70, 90], optimal_p: [40, 60], optimal_k: [60, 80], avg_yield_t_ha: 15.0, price_inr_t: 40000 },
    ],
    // West India
    "Gujarat": [
        { name: "Cotton", state: "Gujarat", optimal_ph: [6.0, 8.0], optimal_n: [80, 120], optimal_p: [40, 60], optimal_k: [40, 60], avg_yield_t_ha: 2.5, price_inr_t: 60000 },
        { name: "Groundnut", state: "Gujarat", optimal_ph: [6.0, 7.5], optimal_n: [20, 40], optimal_p: [40, 60], optimal_k: [40, 50], avg_yield_t_ha: 2.2, price_inr_t: 58000 },
        { name: "Castor", state: "Gujarat", optimal_ph: [6.0, 7.5], optimal_n: [60, 80], optimal_p: [40, 50], optimal_k: [30, 40], avg_yield_t_ha: 2.0, price_inr_t: 62000 },
        { name: "Cumin", state: "Gujarat", optimal_ph: [7.0, 8.5], optimal_n: [40, 60], optimal_p: [30, 50], optimal_k: [20, 30], avg_yield_t_ha: 0.6, price_inr_t: 250000 },
        { name: "Mango (Kesar)", state: "Gujarat", optimal_ph: [6.5, 7.5], optimal_n: [70, 90], optimal_p: [40, 50], optimal_k: [60, 80], avg_yield_t_ha: 10.0, price_inr_t: 65000 },
        { name: "Banana", state: "Gujarat", optimal_ph: [6.0, 7.5], optimal_n: [180, 220], optimal_p: [80, 100], optimal_k: [200, 250], avg_yield_t_ha: 60.0, price_inr_t: 14000 },
    ],
    "Maharashtra": [
        { name: "Cotton", state: "Maharashtra", optimal_ph: [6.0, 8.0], optimal_n: [80, 120], optimal_p: [40, 60], optimal_k: [40, 60], avg_yield_t_ha: 2.0, price_inr_t: 60000 },
        { name: "Soybean", state: "Maharashtra", optimal_ph: [6.0, 7.0], optimal_n: [20, 40], optimal_p: [60, 80], optimal_k: [40, 60], avg_yield_t_ha: 1.8, price_inr_t: 43000 },
        { name: "Sugarcane", state: "Maharashtra", optimal_ph: [6.5, 7.5], optimal_n: [200, 300], optimal_p: [80, 100], optimal_k: [100, 150], avg_yield_t_ha: 100.0, price_inr_t: 3150 },
        { name: "Jowar (Sorghum)", state: "Maharashtra", optimal_ph: [6.0, 8.5], optimal_n: [60, 80], optimal_p: [30, 50], optimal_k: [30, 40], avg_yield_t_ha: 1.5, price_inr_t: 29000 },
        { name: "Grapes", state: "Maharashtra", optimal_ph: [6.5, 7.5], optimal_n: [70, 90], optimal_p: [50, 70], optimal_k: [100, 120], avg_yield_t_ha: 25.0, price_inr_t: 80000 },
        { name: "Pomegranate", state: "Maharashtra", optimal_ph: [6.5, 8.0], optimal_n: [100, 120], optimal_p: [50, 70], optimal_k: [60, 80], avg_yield_t_ha: 15.0, price_inr_t: 110000 },
        { name: "Mango (Alphonso)", state: "Maharashtra", optimal_ph: [6.0, 7.5], optimal_n: [70, 90], optimal_p: [40, 50], optimal_k: [60, 80], avg_yield_t_ha: 8.0, price_inr_t: 150000 },
    ],
    // Central India
    "Madhya Pradesh": [
        { name: "Soybean", state: "Madhya Pradesh", optimal_ph: [6.0, 7.5], optimal_n: [20, 40], optimal_p: [60, 80], optimal_k: [40, 60], avg_yield_t_ha: 1.2, price_inr_t: 43000 },
        { name: "Wheat", state: "Madhya Pradesh", optimal_ph: [6.5, 7.5], optimal_n: [100, 140], optimal_p: [50, 70], optimal_k: [40, 60], avg_yield_t_ha: 3.2, price_inr_t: 21500 },
        { name: "Gram (Chickpea)", state: "Madhya Pradesh", optimal_ph: [6.0, 8.0], optimal_n: [20, 30], optimal_p: [40, 60], optimal_k: [20, 30], avg_yield_t_ha: 1.0, price_inr_t: 52000 },
        { name: "Orange", state: "Madhya Pradesh", optimal_ph: [6.0, 7.5], optimal_n: [70, 90], optimal_p: [40, 60], optimal_k: [60, 80], avg_yield_t_ha: 18.0, price_inr_t: 40000 },
        { name: "Guava", state: "Madhya Pradesh", optimal_ph: [6.5, 8.0], optimal_n: [90, 120], optimal_p: [50, 70], optimal_k: [70, 90], avg_yield_t_ha: 20.0, price_inr_t: 35000 },
    ],
    // South India
    "Karnataka": [
        { name: "Coffee", state: "Karnataka", optimal_ph: [6.0, 6.5], optimal_n: [120, 160], optimal_p: [90, 120], optimal_k: [120, 160], avg_yield_t_ha: 1.0, price_inr_t: 220000 },
        { name: "Ragi (Finger Millet)", state: "Karnataka", optimal_ph: [5.5, 7.5], optimal_n: [40, 60], optimal_p: [20, 40], optimal_k: [20, 30], avg_yield_t_ha: 2.0, price_inr_t: 35000 },
        { name: "Sugarcane", state: "Karnataka", optimal_ph: [6.5, 7.5], optimal_n: [250, 300], optimal_p: [80, 100], optimal_k: [100, 150], avg_yield_t_ha: 90.0, price_inr_t: 3100 },
        { name: "Mango", state: "Karnataka", optimal_ph: [6.5, 7.5], optimal_n: [80, 100], optimal_p: [40, 60], optimal_k: [70, 90], avg_yield_t_ha: 9.0, price_inr_t: 45000 },
        { name: "Pomegranate", state: "Karnataka", optimal_ph: [6.5, 8.0], optimal_n: [100, 120], optimal_p: [50, 70], optimal_k: [60, 80], avg_yield_t_ha: 14.0, price_inr_t: 100000 },
    ],
    "Andhra Pradesh": [
        { name: "Rice (Paddy)", state: "Andhra Pradesh", optimal_ph: [5.5, 7.0], optimal_n: [150, 200], optimal_p: [60, 80], optimal_k: [40, 60], avg_yield_t_ha: 6.0, price_inr_t: 22000 },
        { name: "Chilli", state: "Andhra Pradesh", optimal_ph: [6.5, 7.5], optimal_n: [100, 150], optimal_p: [60, 90], optimal_k: [50, 80], avg_yield_t_ha: 4.0, price_inr_t: 140000 },
        { name: "Groundnut", state: "Andhra Pradesh", optimal_ph: [6.0, 7.0], optimal_n: [20, 30], optimal_p: [40, 60], optimal_k: [40, 50], avg_yield_t_ha: 2.5, price_inr_t: 58000 },
        { name: "Banana", state: "Andhra Pradesh", optimal_ph: [6.0, 7.5], optimal_n: [180, 220], optimal_p: [80, 100], optimal_k: [200, 250], avg_yield_t_ha: 70.0, price_inr_t: 14000 },
        { name: "Mango", state: "Andhra Pradesh", optimal_ph: [6.5, 7.5], optimal_n: [80, 100], optimal_p: [40, 60], optimal_k: [70, 90], avg_yield_t_ha: 15.0, price_inr_t: 48000 },
    ],
    "Telangana": [
        { name: "Cotton", state: "Telangana", optimal_ph: [6.0, 8.0], optimal_n: [100, 150], optimal_p: [50, 70], optimal_k: [50, 70], avg_yield_t_ha: 2.2, price_inr_t: 60000 },
        { name: "Rice (Paddy)", state: "Telangana", optimal_ph: [5.5, 7.0], optimal_n: [140, 180], optimal_p: [60, 80], optimal_k: [50, 70], avg_yield_t_ha: 5.5, price_inr_t: 22000 },
        { name: "Maize", state: "Telangana", optimal_ph: [6.0, 7.2], optimal_n: [150, 200], optimal_p: [60, 80], optimal_k: [60, 80], avg_yield_t_ha: 7.0, price_inr_t: 19500 },
        { name: "Turmeric", state: "Telangana", optimal_ph: [6.0, 7.5], optimal_n: [80, 120], optimal_p: [50, 80], optimal_k: [100, 150], avg_yield_t_ha: 6.0, price_inr_t: 75000 },
        { name: "Sweet Orange", state: "Telangana", optimal_ph: [6.0, 7.5], optimal_n: [70, 90], optimal_p: [40, 60], optimal_k: [60, 80], avg_yield_t_ha: 20.0, price_inr_t: 35000 },
    ],
    "Tamil Nadu": [
        { name: "Rice (Paddy)", state: "Tamil Nadu", optimal_ph: [5.5, 6.5], optimal_n: [100, 150], optimal_p: [50, 75], optimal_k: [50, 75], avg_yield_t_ha: 5.5, price_inr_t: 23000 },
        { name: "Coconut", state: "Tamil Nadu", optimal_ph: [5.5, 8.0], optimal_n: [40, 60], optimal_p: [30, 40], optimal_k: [80, 120], avg_yield_t_ha: 12.0, price_inr_t: 32000 },
        { name: "Sugarcane", state: "Tamil Nadu", optimal_ph: [6.5, 7.5], optimal_n: [275, 325], optimal_p: [90, 110], optimal_k: [110, 160], avg_yield_t_ha: 110.0, price_inr_t: 3050 },
        { name: "Banana", state: "Tamil Nadu", optimal_ph: [6.0, 7.5], optimal_n: [180, 220], optimal_p: [80, 100], optimal_k: [200, 250], avg_yield_t_ha: 65.0, price_inr_t: 15000 },
        { name: "Mango", state: "Tamil Nadu", optimal_ph: [6.5, 7.5], optimal_n: [80, 100], optimal_p: [40, 60], optimal_k: [70, 90], avg_yield_t_ha: 10.0, price_inr_t: 55000 },
    ],
     "Kerala": [
        { name: "Coconut", state: "Kerala", optimal_ph: [5.5, 8.0], optimal_n: [40, 60], optimal_p: [30, 40], optimal_k: [80, 120], avg_yield_t_ha: 10.0, price_inr_t: 34000 },
        { name: "Rubber", state: "Kerala", optimal_ph: [4.5, 6.0], optimal_n: [30, 50], optimal_p: [30, 50], optimal_k: [30, 50], avg_yield_t_ha: 1.5, price_inr_t: 170000 },
        { name: "Pepper", state: "Kerala", optimal_ph: [5.5, 6.5], optimal_n: [80, 100], optimal_p: [60, 80], optimal_k: [100, 140], avg_yield_t_ha: 0.5, price_inr_t: 550000 },
        { name: "Cardamom", state: "Kerala", optimal_ph: [5.0, 6.5], optimal_n: [75, 125], optimal_p: [75, 125], optimal_k: [150, 200], avg_yield_t_ha: 0.4, price_inr_t: 1100000 },
        { name: "Banana", state: "Kerala", optimal_ph: [6.0, 7.0], optimal_n: [150, 200], optimal_p: [70, 90], optimal_k: [180, 220], avg_yield_t_ha: 30.0, price_inr_t: 28000 },
        { name: "Jackfruit", state: "Kerala", optimal_ph: [6.0, 7.5], optimal_n: [60, 80], optimal_p: [40, 60], optimal_k: [80, 100], avg_yield_t_ha: 20.0, price_inr_t: 20000 },
    ],
    // East India
    "West Bengal": [
        { name: "Rice (Paddy)", state: "West Bengal", optimal_ph: [5.5, 7.0], optimal_n: [80, 120], optimal_p: [40, 60], optimal_k: [40, 60], avg_yield_t_ha: 3.0, price_inr_t: 22000 },
        { name: "Jute", state: "West Bengal", optimal_ph: [5.0, 7.0], optimal_n: [40, 60], optimal_p: [20, 30], optimal_k: [40, 60], avg_yield_t_ha: 2.5, price_inr_t: 50000 },
        { name: "Potato", state: "West Bengal", optimal_ph: [5.0, 6.5], optimal_n: [120, 180], optimal_p: [80, 100], optimal_k: [100, 150], avg_yield_t_ha: 25.0, price_inr_t: 13000 },
        { name: "Tea", state: "West Bengal", optimal_ph: [4.5, 5.5], optimal_n: [100, 150], optimal_p: [40, 60], optimal_k: [80, 120], avg_yield_t_ha: 1.8, price_inr_t: 250000 },
        { name: "Mango", state: "West Bengal", optimal_ph: [6.0, 7.5], optimal_n: [70, 90], optimal_p: [40, 60], optimal_k: [60, 80], avg_yield_t_ha: 9.0, price_inr_t: 40000 },
    ],
    "Bihar": [
        { name: "Rice (Paddy)", state: "Bihar", optimal_ph: [5.5, 7.0], optimal_n: [100, 140], optimal_p: [50, 70], optimal_k: [40, 60], avg_yield_t_ha: 2.5, price_inr_t: 21800 },
        { name: "Wheat", state: "Bihar", optimal_ph: [6.0, 7.5], optimal_n: [100, 140], optimal_p: [50, 70], optimal_k: [40, 60], avg_yield_t_ha: 3.0, price_inr_t: 21500 },
        { name: "Maize", state: "Bihar", optimal_ph: [5.8, 7.2], optimal_n: [120, 180], optimal_p: [60, 80], optimal_k: [50, 70], avg_yield_t_ha: 5.0, price_inr_t: 19500 },
        { name: "Litchi (Lychee)", state: "Bihar", optimal_ph: [6.5, 7.5], optimal_n: [60, 80], optimal_p: [40, 60], optimal_k: [80, 100], avg_yield_t_ha: 8.0, price_inr_t: 120000 },
        { name: "Mango", state: "Bihar", optimal_ph: [6.5, 7.5], optimal_n: [80, 100], optimal_p: [40, 60], optimal_k: [70, 90], avg_yield_t_ha: 10.0, price_inr_t: 45000 },
    ],
    "Odisha": [
        { name: "Rice (Paddy)", state: "Odisha", optimal_ph: [5.0, 6.5], optimal_n: [60, 100], optimal_p: [30, 50], optimal_k: [30, 50], avg_yield_t_ha: 2.2, price_inr_t: 21800 },
        { name: "Pulses (Arhar)", state: "Odisha", optimal_ph: [6.0, 7.5], optimal_n: [20, 30], optimal_p: [40, 60], optimal_k: [20, 30], avg_yield_t_ha: 0.8, price_inr_t: 68000 },
        { name: "Groundnut", state: "Odisha", optimal_ph: [5.5, 7.0], optimal_n: [20, 30], optimal_p: [40, 60], optimal_k: [40, 50], avg_yield_t_ha: 1.5, price_inr_t: 58000 },
        { name: "Mango", state: "Odisha", optimal_ph: [6.0, 7.5], optimal_n: [70, 90], optimal_p: [40, 50], optimal_k: [60, 80], avg_yield_t_ha: 7.0, price_inr_t: 40000 },
        { name: "Cashew", state: "Odisha", optimal_ph: [4.5, 6.5], optimal_n: [50, 70], optimal_p: [30, 40], optimal_k: [50, 70], avg_yield_t_ha: 1.0, price_inr_t: 700000 },
    ],
    // Northeast India
    "Assam": [
        { name: "Tea", state: "Assam", optimal_ph: [4.5, 5.5], optimal_n: [100, 150], optimal_p: [40, 60], optimal_k: [80, 120], avg_yield_t_ha: 2.0, price_inr_t: 180000 },
        { name: "Rice (Paddy)", state: "Assam", optimal_ph: [5.0, 6.5], optimal_n: [40, 80], optimal_p: [20, 40], optimal_k: [30, 50], avg_yield_t_ha: 1.8, price_inr_t: 21800 },
        { name: "Jute", state: "Assam", optimal_ph: [5.0, 7.0], optimal_n: [40, 60], optimal_p: [20, 30], optimal_k: [40, 60], avg_yield_t_ha: 2.2, price_inr_t: 50000 },
        { name: "Pineapple", state: "Assam", optimal_ph: [5.0, 6.0], optimal_n: [100, 120], optimal_p: [50, 70], optimal_k: [100, 120], avg_yield_t_ha: 20.0, price_inr_t: 25000 },
        { name: "Banana", state: "Assam", optimal_ph: [6.0, 7.5], optimal_n: [150, 200], optimal_p: [70, 90], optimal_k: [180, 220], avg_yield_t_ha: 30.0, price_inr_t: 15000 },
    ]
};

// --- The Seeding Function ---
const seedDatabase = async () => {
    console.log('Starting to seed the database with comprehensive INR prices...');
    const cropsCollection = db.collection('crops');

    // Flatten the object of arrays into a single array of crop objects
    const allCrops = Object.values(cropData).flat();

    for (const crop of allCrops) {
        try {
            // Check if a crop with the same name and state already exists to avoid duplicates.
            const query = await cropsCollection.where('name', '==', crop.name).where('state', '==', crop.state).get();
            if (query.empty) {
                await cropsCollection.add(crop);
                console.log(`Added crop: ${crop.name} for state: ${crop.state}`);
            } else {
                // If it exists, update it with the new price (and other details)
                const docId = query.docs[0].id;
                await cropsCollection.doc(docId).update(crop);
                console.log(`Updated crop: ${crop.name} for state: ${crop.state}`);
            }
        } catch (error) {
            console.error(`Could not process crop ${crop.name}:`, error);
        }
    }
    console.log('Database seeding finished!');
};

// Run the function
seedDatabase();

