# Grainwala on your Windows laptop

This walkthrough assumes you installed Git for Windows and are starting on a new computer. Your upgraded project is on **development/grainwala-3.0**. The production branch **main** still has an older version at the time of writing. Keep the two separate until the preview has been reviewed.

## 1. Get your copy

Install the [Node.js LTS release](https://nodejs.org/en/download) using the Windows installer. Node 24 was used for these tests. Install [VS Code](https://code.visualstudio.com/) if needed. Reopen PowerShell after installation. Run one command at a time.

```powershell
git --version
node --version
npm.cmd --version
```

If any command is missing, restart PowerShell and check the corresponding installation. The .cmd suffix avoids the PowerShell script policy issue with npm.ps1.

Use these commands once. They create a folder named Grainwala under your Windows home directory. If you already cloned it, skip the clone and go to section 5.

```powershell
Set-Location $HOME
git clone --branch development/grainwala-3.0 --single-branch https://github.com/v3nky-07/Grainwala.git
Set-Location Grainwala
git branch --show-current
git status
git remote -v
```

You should see development/grainwala-3.0 and a clean working tree. The remote named origin is the GitHub repository. The download includes earlier commits. Never reuse credentials from older commits.

## 2. Run the website safely

```powershell
npm.cmd test
npm.cmd run demo
```

Keep PowerShell open. Go to [http://127.0.0.1:3000](http://127.0.0.1:3000). If the port is occupied, stop the other copy of the demo with Ctrl+C. No installation of project dependencies is necessary for this demo. It skips Firebase, OpenWeather and live prices so that learning cannot change your cloud data.

1. Click **Try a sample farm** for Chennai, Tamil Nadu, two acres, June planting.
2. Select rice. Compare low and high rainfall. With zero irrigation the estimated water gap is roughly 308–558 mm for dry conditions and 250–500 mm for wet conditions.
3. Set monthly net irrigation to 50. The gap decreases. The modelled harvest stays unchanged because this version has no trained irrigation response.
4. Open a crop's price and cost editor. Try ₹25,000 per tonne and ₹10,000 per acre. Apply the budget. Change the sorting setting to net return. Only costs you enter are included.
5. In Farm assistant select the crop and ask “What is my profit?” or click a topic. Switch to Telugu. The same saved inputs remain on screen while the labels and answers change.
6. Press Ctrl+C in PowerShell to stop the server. Your files stay on the laptop.

## 3. Understand what happens when you click Analyze

| Stage | File | What happens |
| --- | --- | --- |
| Screen | public/index.html and garden.css | The browser loads the layout, form, illustration, language menu and results area. |
| Language | public/locales.js | Stable keys identify each sentence, crop and state across 11 languages. |
| Form | public/app.js | Simple mode estimates nutrients using a small profile lookup with a default. Advanced mode accepts your own measurements. |
| Data | server.js | Express receives a state and city. A crop query reads Firestore. A successful empty query falls back to crop-data.js. Weather is requested separately. |
| Training | model/train.py and model/rain.py | Offline Python converts historical CSVs into compact model and rainfall files. Training does not run every time a visitor clicks. |
| Estimation | public/estimate.js | The app compares each soil value with the crop range. It calculates yield and estimated money separately. |
| Water | public/plan.js | The selected annual rainfall is split into monthly amounts. The app estimates usable rain and subtracts it and irrigation from monthly demand. It adds up remaining deficits. |
| Field and price feeds | feeds.js | The server gets market quotes and city-level weather data, then discovers NASA imagery. Keeping the government API key here prevents it from appearing in the browser. |
| Assistant | public/insights.js and app.js | Local text matching finds the nearest topic. The response uses selected crop results. For opt-in photo and text analysis see the Gemini setup in README.md. |
| Save | server.js and firebase.js | Firebase signs in the user. The server verifies their token, uses the verified ID and saves under userResults / UID / results. |
| Local demo | demo.cjs | A lightweight alternative server supplies sample crop records only and disables sign-in. |

### Follow one calculation yourself

Two acres are 0.809372 hectares. Suppose the selected estimate is 3.5 tonnes per hectare. The harvest would be about 2.83 tonnes. At ₹25,000 per tonne the unrounded harvest produces ₹70,820 of gross revenue. With ₹10,000 of costs per acre the estimated net is ₹50,820. Real farms also face loss, transport, labour, market timing and other expenses.

The soil score adds up to 100 points. Soil pH gets 30, nitrogen and phosphorus 25 each and potassium 20. The score measures closeness to the crop profile. It is not a forecast confidence level. The historical band is the middle 80% of past yields scaled to your area. It is not a guarantee.

The default estimate uses five recent historical observations plus a regression adjustment for rainfall. The experimental AI model is a group of decision trees trained separately for each eligible crop. Each tree learns splits from historical features, and the model averages their outputs. [Read the comparison](model/README.md) to understand why the AI value is displayed separately. Fixed sample crops have no fitted yield response.

## 4. Make a real change using Git

Git records versions on your laptop. GitHub stores a shared copy online. Vercel deploys a particular commit as a website. Saving in VS Code changes only your disk until you commit and push.

| Term | Meaning in Grainwala |
| --- | --- |
| Repository | The Grainwala project folder and its version history. |
| Branch | A movable label pointing to a commit. Your changes can be tried independently. |
| Working tree | The files currently open on your computer. |
| Staging area | Changes selected for the next snapshot. |
| Commit | A snapshot with an ID, author and message. |
| Push | Send commits to GitHub. |
| Fetch | Download the latest remote branch information. |
| Pull | Fetch and integrate the remote changes into the current branch. |
| Pull request | A GitHub page for reviewing differences before merging. |
| Merge | Combine a branch's work into the chosen destination. |

Open a second PowerShell window while the demo runs. Replace the email below with your verified GitHub email or the exact private noreply address shown in [GitHub email settings](https://github.com/settings/emails). These settings apply to this repository.

```powershell
Set-Location "$HOME\Grainwala"
git config user.name "G. Venkat Vishal"
git config user.email "REPLACE_WITH_YOUR_GITHUB_EMAIL"
git switch -c venky/first-ui-change
code .
```

If code is unavailable, use **File → Open Folder** in VS Code. Open public/garden.css. In the first line change --pine from #095544 to #18634b. Press Ctrl+S, then refresh your local website. Check the button colour. Change it back in the editor if you prefer the original.

When you have an edit you want to keep, run these commands.

```powershell
git status
git diff -- public/garden.css
git add public/garden.css
git diff --staged
npm.cmd test
git commit -m "Adjust the primary button colour"
git log -3 --oneline
git push -u origin venky/first-ui-change
```

Sign in through the GitHub browser prompt if asked. Never paste passwords or access tokens into chat. Only the file you staged is included. Check the displayed diff for private information before committing. If a staged file was a mistake, use git restore --staged followed by the filename. This keeps the edit on disk.

Open [GitHub pull requests](https://github.com/v3nky-07/Grainwala/pulls). Pick **New pull request** and set **base** to **development/grainwala-3.0** and **compare** to **venky/first-ui-change**. Review Files changed. When Vercel finishes, compare the commit ID in Deployments with the short ID in git log. Use Visit to view the correct preview. Merge your practice change only when you want it in the shared preview.

## 5. Start your next work session

```powershell
Set-Location "$HOME\Grainwala"
git status
git switch development/grainwala-3.0
git pull --ff-only origin development/grainwala-3.0
git switch -c venky/improve-results
npm.cmd run demo
```

Use a new branch name for each new task. To continue yesterday's branch use git switch with its existing name, omitting -c. If git status lists unfinished edits, save them in a commit on your current branch before switching. If a pull cannot fast-forward, stop and inspect git log --oneline --graph --all -12. Avoid force-pushing and hard resets.

## 6. Enable online features and release

- Keep credentials in the Vercel project's Environment Variables as server-only secrets. Never put them into public files or paste them in chat.
- For mandi quotes use [the government API page](https://www.data.gov.in/apis/9ef84268-d588-465a-a308-a864a43d0070). Obtain your authorized key and set DATA_GOV_IN_API_KEY in Preview. Redeploy that preview and use the crop's market button. Select a verified grade and date, then apply the budget. If no quotes match, use a local price manually.
- Preview users can log in and save only with working Firebase configuration. Before wider release, check Firestore rules, confirm the previous exposed keys are revoked, and use separate test data where feasible.
- On the hosted preview, test weather, unavailable market data, a sample farm, a different language, a saved analysis and a phone-size layout. Check that the actual Vercel domain is one you intend to use.
- When you decide to release, open a separate pull request from development/grainwala-3.0 into main. Review the diff, production secrets and deployment settings. Merging can update the public site automatically. The work in this preview does not require that release.
