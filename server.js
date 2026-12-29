const express = require('express');
const path = require('path');
const admin = require('firebase-admin');

const initializeFirebase = require('./firebase');
const app = express();
const port = process.env.PORT || 3000;

// --- API Keys ---
const WEATHER_API_KEY = process.env.WEATHER_API_KEY?.trim();

// --- Middleware ---
app.use(express.json());
require('./feeds').register(app);
app.use(express.static(path.join(__dirname, 'public')));

app.use(['/api/crops', '/api/user'], (req, res, next) => {
    try {
        initializeFirebase();
    } catch {
        return res.status(503).json({error: 'Firebase is not configured correctly.'});
    }
    next();
});

// --- Auth Middleware ---
const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(403).send('Unauthorized');
    }
    const idToken = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        req.user = decodedToken;
        next();
    } catch (error) {
        return res.status(403).send('Unauthorized');
    }
};

// --- API Routes ---

const cropData = require('./crop-data');

// GET Crop Data
app.get('/api/crops/:state', async (req, res) => {
    const state = req.params.state;
    try {
        const snapshot = await admin.firestore().collection('crops').where('state', '==', state).get();
        const crops = [];
        snapshot.forEach(doc => {
            crops.push({ id: doc.id, ...doc.data() });
        });
        if (!crops.length && Object.hasOwn(cropData, state)) {
            res.set('X-Crop-Source', 'bundled');
            return res.json(cropData[state]);
        }
        res.json(crops);
    } catch (error) {
        console.error("Error fetching crop data:", error);
        res.status(500).send("Server error");
    }
});

// GET Weather Data (Corrected)
app.get('/api/weather/:city', async (req, res) => {
    const city = req.params.city;
    // This check is now corrected to only fail if the key is a placeholder
    if (!WEATHER_API_KEY || WEATHER_API_KEY === "YOUR_OPENWEATHERMAP_API_KEY") {
        return res.status(500).json({ error: "Weather API key is not configured on the server." });
    }
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)},IN&appid=${WEATHER_API_KEY}&units=metric`;
    try {
        // Modern Node.js has fetch built-in, no need for node-fetch
        const weatherResponse = await fetch(url,{signal:AbortSignal.timeout(6500)});
        const weatherData = await weatherResponse.json();
        
        if (String(weatherData.cod) !== "200") {
            const errorMessage = weatherData.message || `Could not find weather for city: ${city}. Please check spelling.`;
            return res.status(weatherResponse.status === 404 ? 404 : 502).json({ error: errorMessage });
        }
        res.json(weatherData);
    } catch (error) {
        console.error("Weather feed unavailable");
        res.status(500).send("Server error while fetching weather.");
    }
});

// Protected User Data Routes
app.post('/api/user/results', verifyToken, async (req, res) => {
    const userId = req.user.uid;
    const resultData = req.body;
    try {
        const docRef = await admin.firestore().collection('userResults').doc(userId).collection('results').add(resultData);
        res.status(201).send({ id: docRef.id });
    } catch (error) {
        console.error("Error saving user results:", error);
        res.status(500).send('Failed to save result.');
    }
});

app.get('/api/user/results', verifyToken, async (req, res) => {
    const userId = req.user.uid;
    try {
        const snapshot = await admin.firestore().collection('userResults').doc(userId).collection('results').orderBy('timestamp', 'desc').get();
        const results = [];
        snapshot.forEach(doc => {
            results.push({ id: doc.id, data: doc.data() });
        });
        res.json(results);
    } catch (error) {
        console.error("Error fetching user results:", error);
        res.status(500).send('Failed to fetch results.');
    }
});

// --- Start the Server ---
if (require.main === module) app.listen(port);
module.exports = app;
