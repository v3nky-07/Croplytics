# Grainwala

A multilingual crop planning tool for India. Compare soil fit, historic yield scenarios, estimated water gaps and farm budgets across crops.

![Grainwala farmland illustration](public/fields.webp)

**New here?** Start with [Windows, Git and the complete project walkthrough](START-HERE.md). See [model assumptions](model/README.md) and [measured errors by crop](model/evaluation.json).

## Try a sample in two commands

With Node.js 24 installed, open a terminal in the project folder.

```powershell
npm.cmd test
npm.cmd run demo
```

Open [the local demo](http://127.0.0.1:3000) and select **Try a sample farm**. The demo uses bundled records and skips sign-in, cloud writes and live feeds. No npm installation, keys or bills are required for this mode. Stop it with Ctrl+C.

## What you can compare

- Enter measured soil values or explore a simplified soil profile. Compare crops by water deficit, soil match or estimated net return.
- Change planting month, monthly net irrigation, or historical rainfall. See a breakdown of the water gap, yield and estimated gross revenue.
- Expand a crop to set local prices, cultivation costs and optional water assumptions. With an authorized data.gov.in key, review recent mandi quotes before applying one.
- Compare historical estimates against an experimental Extra Trees model. It has outputs for 34 state and crop combinations across eight crops. Baseline-plus-rainfall estimates cover 42 combinations. Other cards use fixed samples.
- Use the local assistant in 11 interface languages. It retrieves the closest topic and reads the selected crop's actual result. It cannot answer general farming questions.
- In the connected version, field watch uses a city forecast for crop-specific scouting flags. It separately shows modelled soil moisture and requests a NASA regional map where supported.

## What the numbers mean

A high soil score is a close match to the selected profile. It is not a probability of success. All prices default to examples. Market quotes describe a particular market, grade and date. A forecast for a nearby city cannot capture a specific field. These estimates are for exploring scenarios. Verify local conditions, crop practices, pricing and treatment decisions with qualified local sources.

## Running with external services

Use Node.js 24, then run `npm ci` and `node --env-file=.env server.js`. For Vercel, keep the project root and Express preset. Use Vercel Secrets and deploy after changing values. Keep preview credentials separate from production wherever possible.

| Server variable | Purpose |
| --- | --- |
| FIREBASE_SERVICE_ACCOUNT_JSON | One-line service account JSON for the same Firebase project as the web config. Required for Firestore and saved results. |
| WEATHER_API_KEY | OpenWeather five-day forecast. Its city coordinates also locate field watch. |
| DATA_GOV_IN_API_KEY | Optional. Obtain approved access to the [daily mandi price resource](https://www.data.gov.in/apis/9ef84268-d588-465a-a308-a864a43d0070). |

Never store server credentials under public, in git or in a screenshot. Firebase web configuration identifies the project. Enforce access through Firebase rules and server-side authorization. Review access, usage limits and provider licences before production. Old credentials exposed in earlier versions must remain revoked.

## Data and limitations

- [OpenWeather](https://openweathermap.org/forecast5) supplies the five-day forecast. [Open-Meteo](https://open-meteo.com/en/docs) supplies forecast weather and modelled 3–9 cm soil moisture. Respect provider terms and attribution requirements.
- [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/) provides regional SMAP imagery when a matching layer can be discovered. The numeric value is from Open-Meteo. Satellite coverage, cloud service availability and time stamps vary.
- Mandi quotes use [AGMARKNET via India's OGD platform](https://www.data.gov.in/apis/9ef84268-d588-465a-a308-a864a43d0070), Government Open Data License – India. Up to 200 rows are sampled, filtered to today and the previous seven India dates, then sorted by report date. Check variety, market, unit and grade. Quotes are not farm-gate offers.
- The [Hutton weather screen](https://potatoes.ahdb.org.uk/development-and-implementation-of-a-new-national-warning-system-for-potato-late-blight-in-great-britain-hutton-criteria) originated in Great Britain. The [soybean mite scouting reference](https://extension.umn.edu/agriculture/crop-production/soybean/managing-spider-mite-on-soybean) supports monitoring during hot dry conditions. Our two-day 32°C and under 1 mm per day screen is an illustrative heuristic. Neither flag is validated for local farms in India. Absence of a flag does not rule out disease or pests.
- [Methods and reproducibility](model/README.md) describe training, source datasets and water calculations. The illustration was generated for this project.
- A rice blast scouting reminder checks for a humid, cooler early morning and some rain on the same day. This simplified signal uses a subset of [TNAU's rice disease guidance](https://agritech.tnau.ac.in/pdf/8.pdf). Leaf wetness, cultivar and infection are unknown.
