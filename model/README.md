# Grainwala rainfall scenarios

For exploring historical state averages only. A farm's yield can differ substantially. No local trial data, sowing dates, crop varieties, irrigation schedules, pest pressure or market forecasts are available. The weather card is independent of the model.

## Reproduction

Use Node 22.12+ and Python 3 with NumPy. Download [crop_yield.csv](https://github.com/Srikanthkovilkar/Agricultural_Crop_Yield_in_Indian_States_Dataset/blob/main/crop_yield.csv) to the project root as training.csv. The source is a third-party historical compilation, Git blob 2d5ae2abbd1ca1d103f3c9b3181b7c395f9133cd. Verify sources and reuse rights before wider use. No raw records are shipped.

Run the following from the root.

    python model/train.py training.csv
    node tests/preview.mjs

The website loads the resulting public/model.json. No training or Python runtime runs on Vercel. No user or Firebase records are sent for training.

## Interpretation

- For each eligible crop and state, annual yield is summed production divided by summed harvested area, assuming tonnes and hectares. Annual state rainfall is the median across season rows. Unit-ambiguous products and short series are excluded. Data checks and crop aliases are in train.py.
- There are 937 usable annual observations covering 42 crop and state combinations in 14 states. The three rainfall levels represent the 20th, 50th and 80th percentiles within each series. Rainfall in millimetres can therefore differ across crops.
- Ridge regression fits a time trend plus linear and quadratic standardized rainfall. We use its difference from typical rainfall at the last observed year to adjust the average of the last five observed yields. Scenario changes show historical associations, not causal responses. Historical range shows the 10th to 90th percentiles of observed state yields scaled by entered area. It is not a forecast confidence interval.
- Soil match is a separate rule-based score. Simple mode uses rough profiles and defaults. Rank follows soil match, then illustrative gross revenue. Fixed prices exclude costs. Sample cards use the profile's average yield without a weather adjustment. No fertilizer dose is inferred.

## Evaluation

Train through 2016, evaluate 126 later state-crop-years. Pooled mean absolute errors in tonnes per hectare were 4.29 for the full historical mean, 3.44 for ridge with median rainfall, and 2.79 for the most recent five-observation average. These comparisons informed the choice of baseline. A retrospective check selecting the nearest rainfall scenario using realized annual rainfall gave 2.76. That information would be unavailable in advance. The small difference does not establish a predictive improvement. No independent farm-level accuracy has been established. Large-yield crops have disproportionate impact on this metric.
