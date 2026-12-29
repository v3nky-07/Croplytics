# Grainwala rainfall scenarios

For exploring historical state averages only. A farm's yield can differ substantially. The yield model lacks farm trials, sowing dates, crop varieties, irrigation schedules, pest pressure and market forecasts. Planting month and irrigation enter the separate water calculation. The weather card is independent of the model.

## Reproduction

Use Node 22.12+ and Python 3 with NumPy and scikit-learn. Download [crop_yield.csv](https://github.com/Srikanthkovilkar/Agricultural_Crop_Yield_in_Indian_States_Dataset/blob/main/crop_yield.csv) to the project root as training.csv. The source is a third-party historical compilation, Git blob 2d5ae2abbd1ca1d103f3c9b3181b7c395f9133cd. Verify sources and reuse rights before wider use. No raw records are shipped.

Run the following from the root.

    python model/train.py training.csv
    node tests/preview.mjs

The website loads the resulting public/model.json. No training or Python runtime runs on Vercel. No user or Firebase records are sent for training.

## Interpretation

- For each eligible crop and state, annual yield is summed production divided by summed harvested area, assuming tonnes and hectares. Annual state rainfall is the median across season rows. Unit-ambiguous products and short series are excluded. Data checks and crop aliases are in train.py.
- There are 937 usable annual observations covering 42 crop and state combinations in 14 states. The three rainfall levels represent the 20th, 50th and 80th percentiles within each series. Rainfall in millimetres can therefore differ across crops.
- Ridge regression fits a time trend plus linear and quadratic standardized rainfall. We use its difference from typical rainfall at the last observed year to adjust the average of the last five observed yields. Scenario changes show historical associations, not causal responses. Historical range shows the 10th to 90th percentiles of observed state yields scaled by entered area. It is not a forecast confidence interval.
- Soil match is a separate rule-based score. Simple mode uses rough profiles and defaults. Ranking depends on the selected comparison. Default prices are illustrative. Net returns require user-entered costs. Sample cards use the profile's average yield without a weather adjustment. No fertilizer dose is inferred.

## Evaluation

Train through 2016, evaluate 126 later state-crop-years. Pooled mean absolute errors in tonnes per hectare were 4.29 for the full historical mean, 3.44 for ridge with median rainfall, and 2.79 for the most recent five-observation average. These comparisons informed the choice of baseline. A retrospective check selecting the nearest rainfall scenario using realized annual rainfall gave 2.76. That information would be unavailable in advance. The small difference does not establish a predictive improvement. No independent farm-level accuracy has been established. Large-yield crops have disproportionate impact on this metric.

## Grainwala 2.0 planning assumptions

The annual control now uses common state rainfall amounts so all crops on the same farm see the same rainfall. To reproduce public/rain.json, download [the historical subdivision series](https://github.com/rajiv8/Rainfall-Prediction/blob/master/rainfall%20in%20india%201901-2015.csv) as rain.csv and run `python model/rain.py rain.csv > public/rain.json`. The file is the 1901–2015 third-party rainfall compilation, Git blob 51328d6d2fa4c96715622987450bba9044cf4894. Verify reuse rights before wider use. No individual farm records are included.

1. For 1986–2015, average the mapped subdivisions equally in each month, keeping complete years. Some regions include neighboring territories. Apply each state's mean monthly shares to its 20th, 50th or 80th percentile annual total. This estimates a regional seasonal pattern. It cannot resolve rainfall in a village or a particular year.
2. Interpolate crop yields within the existing three fitted rainfall points, holding endpoints constant outside their range. The earlier evaluation covers the underlying models only. This interface and the water calculations have no independent field validation.
3. For each month of the selected growing period, estimate effective rain using [FAO chapter 4](https://www.fao.org/4/s2022e/s2022e08.htm), add the user's monthly net irrigation, and sum positive monthly shortfalls. Seasonal needs use [FAO chapter 3](https://www.fao.org/4/s2022e/s2022e07.htm) ranges with representative durations rounded to months. Demand is spread evenly with no soil storage carryover. Paddy field preparation, losses, flooding, irrigation efficiency and individual crop stages are outside this calculation. A user-entered seasonal requirement and duration replace these defaults. The range represents low and high demand assumptions. The percentage uses midpoint demand.
4. Sort by water deficit share (default), soil match or estimated net return. Missing values sort last. Soil score then gross revenue resolve ties. Net is estimated tonnes times price per tonne minus total cost per acre times acres. Enter all costs, including irrigation, and use comparable crop periods. No live market feed is connected.
5. The city forecast shows recent forecast temperatures, humidity and rain. Expected rain combined with slow drainage prompts a standing-water check. This does not diagnose disease or predict flood risk. Input changes to soil or city require a new analysis. Reapply edited budgets before switching controls. Saved results contain applied values.

## Crop-specific tree comparison

Run the training script with NumPy and scikit-learn installed. The script now reproduces the rainfall model and a separate experimental estimate. It writes public/model.json and model/evaluation.json. The latter file reports errors in tonnes per hectare.

- Each crop has a separate ExtraTreesRegressor with 96 trees, a minimum leaf size of four and a fixed seed. States contribute historical sequences for the same crop. Each training target is yield divided by the preceding five observations' mean, clipped to 0.2–2. Features use lagged yields, variability and historical rainfall. No current production or harvested area enters the predictor.
- A minimum of 25 training examples is required. Final model values use data through the last available year. They represent a typical next observation from historical information. There is no live plot-level retraining or 2026 weather input. The browser scales the exported value by area. Changing the rainfall selector affects the separate ridge scenarios.
- The 2013–16 rolling comparison examined mean, median and tree candidates. A fixed-origin evaluation using history before 2017 compared later yields. For 102 eligible observations, five-observation baseline MAE was 3.3915 and Extra Trees MAE was 3.4257. Including 24 fallback cases gives 2.7863 versus 2.8140. The comparison selected by the rolling exercise had MAE 2.8301. The default therefore stays on the baseline with historical rainfall adjustments.
- Across eight eligible crops, the trees had lower MAE for six, with small samples. Yield scales differ greatly by crop. Series inclusion depends on data availability, the same time split informed development, and no prospective independent farm test has been done. Do not claim a percentage accuracy from these numbers.
