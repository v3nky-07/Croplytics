# Croplytics 3.0

[Open Croplytics](https://croplytics.vercel.app/) · [Model results](model/evaluation.json) · [Automated checks](https://github.com/v3nky-07/Croplytics/actions)

How much would a wetter year change a rice harvest in Tamil Nadu? Croplytics compares historical rainfall scenarios, soil suitability, water requirements and budgets for Indian farms in 11 languages. It is an exploratory prototype.

## How it started

Croplytics began as **Grainwala**, a project by **Team IDEA ENGINE** at SRM Institute of Science and Technology, Vadapalani Campus, Chennai. The campus nominated the six-member team for **Smart India Hackathon 2025**. The team took on problem **SIH25044**, *AI-Powered Crop Yield Prediction and Optimization*.

After the hackathon project, team member **Venkat Vishal Guddanti** continued developing the prototype as Croplytics. Version 3.0 lets you change one assumption at a time and see what happens to harvest estimates, water needs and potential returns. The example below shows why those numbers can move in different directions.

## Try it in 60 seconds

Select **Try a sample farm** and find **Rice (Paddy)**. Compare **Typical** and **Wet** for the two-acre Chennai example. These are rounded results from the bundled data with June planting and zero irrigation.

| Annual rain scenario | Estimated rice harvest | Seasonal water gap | Gross revenue at the sample price |
| --- | ---: | ---: | ---: |
| Dry | 2.77 t | 308–558 mm | ₹63,644 |
| Typical | 2.78 t | 286–536 mm | ₹63,855 |
| Wet | 2.71 t | 250–500 mm | ₹62,258 |

The wet scenario narrows the water gap while its harvest estimate falls slightly. The water calculation uses monthly rainfall and crop requirements. The yield calculation uses historical state data. Changing irrigation affects only the water balance. These figures cannot establish how an individual field will respond.

## Why keep a simple baseline?

Across 126 historical observations, the five-observation average had a mean absolute error of **2.79 t/ha**. Extra Trees scored **2.85 t/ha**. Trees did better for 10 of 16 crops, but large errors on high-yield crops affected the combined score. The dashboard keeps the historical baseline with a rainfall adjustment and shows the tree estimate separately. [Inspect the method and limitations](model/README.md).

Development of this version included AI assistance with code, tests and documentation. The [evaluation scripts](model/) and sample data are included so you can check the results yourself.

![Croplytics farmland illustration](public/fields.webp)

**New here?** Start with [Windows, Git and the complete project walkthrough](START-HERE.md). See [model assumptions](model/README.md) and [measured errors by crop](model/evaluation.json).

## Try a sample in two commands

With Node.js 24 installed, open a terminal in the project folder.

```powershell
npm.cmd test
npm.cmd run demo
```

Open [the local demo](http://127.0.0.1:3000) and select **Try a sample farm**. The demo uses bundled records and skips sign-in, cloud writes and live feeds. No npm installation, keys or bills are required for this mode. Stop it with Ctrl+C.

## Connected preview

Run `npm.cmd run live` instead of the demo to request Open-Meteo weather and geocoding plus regional NASA imagery with no sign-in. City and state are used to locate the forecast. Data availability varies. Check the returned city. For local mandi quotes set DATA_GOV_IN_API_KEY privately in .env and run `node --env-file=.env demo.cjs --live`. Choose a market card, check the variety and date, choose a quote and press Apply. Sample figures remain in use until you apply a price.

Use the moon button to change theme. Select a crop in the suitability chart to jump to its details. Open Field watch to pan and zoom regional imagery. Select Print / Save PDF and choose Save as PDF in your browser. The report excludes private chat and login information.

## What you can compare

- Enter measured soil values or explore a simplified soil profile. Compare crops by water deficit, soil match or estimated net return.
- Change planting month, monthly net irrigation, or historical rainfall. See a breakdown of the water gap, yield and estimated gross revenue.
- Expand a crop to set local prices, cultivation costs and optional water assumptions. With an authorized data.gov.in key, review recent mandi quotes before applying one.
- Compare historical estimates against an experimental Extra Trees model. It has outputs for 42 state and crop combinations across 16 crops. Baseline-plus-rainfall estimates cover 42 combinations. Other cards use fixed samples.
- Use the local assistant in 11 interface languages. It retrieves the closest topic and reads the selected crop's actual result. With optional Gemini access, you can also ask free-form questions and attach a leaf photo.
- In the connected version, field watch uses a city forecast for crop-specific scouting flags. It separately shows modelled soil moisture and requests a NASA regional map where supported.

## What the numbers mean

A high soil score is a close match to the selected profile. It is not a probability of success. All prices default to examples. Market quotes describe a particular market, grade and date. A forecast for a nearby city cannot capture a specific field. These estimates are for exploring scenarios. Verify local conditions, crop practices, pricing and treatment decisions with qualified local sources.

## Running with external services

Use Node.js 24, then run `npm ci` and `node --env-file=.env server.js`. For Vercel, keep the project root and Express preset. Use Vercel Secrets and deploy after changing values. Keep preview credentials separate from production wherever possible.

| Server variable | Purpose |
| --- | --- |
| FIREBASE_SERVICE_ACCOUNT_JSON | One-line service account JSON for the same Firebase project as the web config. Required for Firestore and saved results. |
| GEMINI_API_KEY | Optional server-only key for Google Gemini. |
| GEMINI_MODEL | A current image-capable Gemini model ID available to your account, without the models/ prefix. |
| AI_ALLOWED_UIDS | Comma-separated Firebase Authentication user IDs permitted to call Gemini. |
| WEATHER_API_KEY | Optional OpenWeather five-day forecast. Its city coordinates also locate field watch. |
| DATA_GOV_IN_API_KEY | Optional. Obtain approved access to the [daily mandi price resource](https://www.data.gov.in/apis/9ef84268-d588-465a-a308-a864a43d0070). |

Never store server credentials under public, in git or in a screenshot. Firebase web configuration identifies the project. Enforce access through Firebase rules and server-side authorization. Review access, usage limits and provider licences before production. Old credentials exposed in earlier versions must remain revoked.

## Data and limitations

- [OpenWeather](https://openweathermap.org/forecast5) supplies the five-day forecast. [Open-Meteo](https://open-meteo.com/en/docs) supplies forecast weather and modelled 3–9 cm soil moisture. Respect provider terms and attribution requirements.
- [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/) provides regional SMAP imagery when a matching layer can be discovered. The numeric value is from Open-Meteo. Satellite coverage, cloud service availability and time stamps vary.
- Mandi quotes use [AGMARKNET via India's OGD platform](https://www.data.gov.in/apis/9ef84268-d588-465a-a308-a864a43d0070), Government Open Data License – India. Up to 200 rows are sampled, filtered to today and the previous seven India dates, then sorted by report date. Check variety, market, unit and grade. Quotes are not farm-gate offers.
- The [Hutton weather screen](https://potatoes.ahdb.org.uk/development-and-implementation-of-a-new-national-warning-system-for-potato-late-blight-in-great-britain-hutton-criteria) originated in Great Britain. The [soybean mite scouting reference](https://extension.umn.edu/agriculture/crop-production/soybean/managing-spider-mite-on-soybean) supports monitoring during hot dry conditions. Our two-day 32°C and under 1 mm per day screen is an illustrative heuristic. Neither flag is validated for local farms in India. Absence of a flag does not rule out disease or pests.
- [Methods and reproducibility](model/README.md) describe training, source datasets and water calculations. The illustration was generated for this project.
- A rice blast scouting reminder checks for a humid, cooler early morning and some rain on the same day. This simplified signal uses a subset of [TNAU's rice disease guidance](https://agritech.tnau.ac.in/pdf/8.pdf). Leaf wetness, cultivar and infection are unknown.

## Optional AI and photo checks

In Firebase Authentication → Users, copy your own UID. In Vercel Preview settings add the three AI variables above and redeploy. Sign in, run an analysis, open Farm assistant, select your crop and opt in. Each Ask sends only that question, crop summary and optional re-encoded image to Google Gemini through the server. Prior messages stay in the page for the current session. Clear removes the visible history. Photos must be JPEG, PNG or WebP under 8 MB. Avoid personal information in photos and questions.

The vision feature suggests possibilities for scouting. It has no field-validated diagnostic accuracy. Verify symptoms with a local expert. Do not rely on it for treatment decisions. Check [Gemini image input guidance](https://ai.google.dev/gemini-api/docs/image-understanding), terms, cost and quotas before enabling. The per-user limit of four requests per minute is per running process. Set provider limits and use shared rate limiting before expanding access.

Tests run with Node 24, built-in modules and simulated providers. No credentials are needed. Check GitHub Actions on pushes and pull requests.
