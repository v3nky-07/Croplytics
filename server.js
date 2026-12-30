const express = require('express');
const path = require('path');
const admin = require('firebase-admin');

const initializeFirebase = require('./firebase');
const app = express();
const port = process.env.PORT || 3000;

// --- API Keys ---
const WEATHER_API_KEY = process.env.WEATHER_API_KEY?.trim();

// --- Middleware ---
app.use('/api/user/advice',express.json({limit:'1400kb'}));
app.use(express.json());
require('./feeds').register(app);
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/user', (req, res, next) => {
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

const advisor=require('./advisor.cjs');
app.get('/api/user/advice',verifyToken,(req,res)=>res.set('Cache-Control','no-store').json({enabled:advisor.allowed(req.user.uid)}));
app.post('/api/user/advice',verifyToken,advisor.advise);

const cropData = require('./crop-data');

// GET Crop Data
app.get('/api/crops/:state', async (req, res) => {
    const state = req.params.state;
    try {
        initializeFirebase();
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
        // Preserve public sample access without bypassing auth on user data.
        if (Object.hasOwn(cropData, state)) {
            res.set('X-Crop-Source', 'bundled');
            return res.json(cropData[state]);
        }
        res.status(500).send("Server error");
    }
});

// GET Weather Data (Corrected)
app.get('/api/weather/:city', async (req, res) => {
    const city = req.params.city;
    const fallback=async()=>{
        try{return res.json(await require('./feeds').outlook(city,req.query.state));}
        catch{return res.status(503).json({error:'Forecast unavailable'});}
    };
    if(!WEATHER_API_KEY)return fallback();
    try{
        const url=new URL('https://api.openweathermap.org/data/2.5/forecast');
        url.search=new URLSearchParams({q:city+',IN',appid:WEATHER_API_KEY,units:'metric'});
        const response=await fetch(url,{signal:AbortSignal.timeout(4500)});
        if(!response.ok)return fallback();
        const data=await response.json();
        if(!data.list?.length)return fallback();
        res.json({...data,source:'OpenWeather'});
    }catch{return fallback();}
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
