# Grainwala

A crop planning website for India. Choose a state and city to explore crop data and weather forecasts. Signed-in users can save results.

## Run locally

Use Node.js 22 or 24. Run `npm ci`, set the two server variables below in a private local .env file, then run `node --env-file=.env server.js`. Open http://localhost:3000.

## Deploy on Vercel

Use the repository root and the Express framework preset. Leave build and output overrides off. Vercel serves public/index.html and runs server.js for the API.

Set these server-side environment variables in the Vercel project settings before deploying. Use fresh credentials. Never commit them.

- FIREBASE_SERVICE_ACCOUNT_JSON holds the complete service account JSON as a single JSON object. Use the same Firebase project as the web app.
- WEATHER_API_KEY holds an OpenWeather API key with access to the five-day forecast.

Enable Firebase email/password sign-in and Firestore. Check the deployed hostname in Firebase Authentication's authorized domains. The crops collection needs records with a state field. Review seed.js before running it because it writes to Firestore.

## Verify

Check the home page, /api/crops/Punjab and /api/weather/Ludhiana. Sign in, save a result and reload to verify the history. Missing Firebase configuration returns 503 for crop and user API requests. The homepage can still load.

When Firestore returns no matches, the crop endpoint uses the sample records from crop-data.js and marks the response with X-Crop-Source: bundled. Weather outages disable the forecast and watering advice only.
