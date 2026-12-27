# Build your first campaign dashboard

## 1. Run the frontend

Install Python 3, Node.js 22 and Git. Extract the ZIP and open a terminal inside campaign, beside firebase.json. Run these commands one at a time.

    node check.js
    python -m http.server 8000 --directory public

On Windows use py instead of python if needed. Open http://localhost:8000 and look for “Local sample”. Select Audio and set From to 28 February 2026. You should see 829,440 completed listens. Reset to see 341,971,915 impressions. Stop the server with Ctrl+C.

The HTML sets up the page. Open public/app.js and follow start() to see how the browser requests data. draw() applies your filters and adds up each metric. It computes CTR from total clicks divided by total impressions, so large campaigns get their proper weight. Try changing the heading in public/index.html and refreshing.

## 2. Explore the spreadsheet

Upload Australia.xlsx to Google Drive, open with Google Sheets, then choose File → Save as Google Sheets. The 5.5 million populated cells fit within the 10 million cell limit. Conversion can be slow. If needed, split by month in Excel and import into separate spreadsheets.

Each row represents one simulated placement record with a unique ID. Dates are reporting days in Australia. Six fictional advertisers each have two campaigns. The six states exclude territories. True views here mean simulated qualified views for Video and CTV. Completed views are a subset. Audio has completed listens. Inapplicable counts and CTV clicks are zero. These assumptions are for learning and do not represent industry benchmarks.

generate.py creates the Excel file and public/report.json together. It sums placements by date, advertiser, campaign, channel and state. The remaining five fields in each JSON array are impressions, clicks, true views, completed views and completed listens. The 16,829 grouped rows keep every dashboard filter available. Sheets edits do not sync. To reproduce the sample locally run python -m pip install XlsxWriter then python generate.py in a fresh copy. This replaces both outputs. If changing the simulation, verify new totals before updating check.js.

## 3. Add the backend

Use a fresh learning project at https://console.firebase.google.com. Record the project ID from Project settings. Choose Build → Realtime Database → Create database. Select an available region and locked mode. The database provides the REST API, so you do not need to run a separate server.

Run this command in the project folder to wrap the report in a named node. In Data select the empty database root, then choose the menu → Import JSON and upload the resulting seed.json.

    node -e "require('fs').writeFileSync('seed.json',JSON.stringify({report:require('./public/report.json')}))"

Import replaces the selected location. Confirm that report contains numbered entries. In Rules paste the contents of database.rules.json and publish. This allows anyone to read /report and blocks client writes. Use only synthetic data. For private data add Firebase Authentication and access rules before importing. Each fresh page load downloads about 1.6 MB. Monitor usage in Firebase.

Copy the database URL shown in Data into public/config.js, keeping the quotes and omitting /report.json. For example, replace the entire line with your own URL in this format.

    const database = "https://YOUR-DATABASE.REGION.firebasedatabase.app"

Restart the local server. Check for “Firebase · AU” and repeat the Audio test. In browser developer tools → Network, refresh and inspect the request ending in /report.json. A permission error usually means the rules or path are wrong. A null response means that path is empty.

## 4. Publish once manually

    npm install -g firebase-tools
    firebase login
    firebase projects:list
    firebase deploy --only hosting --project YOUR_PROJECT_ID

Replace YOUR_PROJECT_ID with the actual ID. Open the Hosting URL printed by the CLI and verify totals. Hosting serves the HTML, CSS and JavaScript. firebase.json excludes the local JSON so configure the database before deploying. No firebase init is needed.

## 5. Set up GitHub and continuous integration

Create an empty private GitHub repository without a README. Sign in to GitHub using your usual Git credentials. In the extracted folder run the following, replacing the remote URL.

    git init -b main
    git add .github .gitignore README.md check.js generate.py public firebase.json database.rules.json
    git status
    git commit -m "Add Australian campaign dashboard"
    git remote add origin https://github.com/YOUR_NAME/YOUR_REPO.git
    git push -u origin main

Check GitHub → Actions → Dashboard. Every pull request and main push checks JavaScript syntax, date coverage, metric consistency and totals. Publishing starts disabled.

## 6. Enable continuous deployment

In Google Cloud Console select the same project. Under IAM & Admin → Service Accounts, create a dedicated account with Firebase Hosting Admin and Service Usage Consumer roles. Under Keys → Add key → Create new key, choose JSON. Keep the download outside the repository. If your organisation blocks keys, leave publishing disabled and use step 4 until you configure keyless authentication.

In GitHub repository Settings → Secrets and variables → Actions add the following.

* Repository secret FIREBASE_SERVICE_ACCOUNT holds the entire downloaded JSON. Never put it in browser code or Git. Remove the downloaded copy after storing it securely and revoke unused keys.
* Repository variable FIREBASE_PROJECT_ID holds the project ID.
* Repository variable DEPLOY_ENABLED holds true in lowercase.

Protect main with a ruleset requiring review and the test job before merging. Create a branch with git switch -c change-heading, edit the heading, then run these commands.

    git add public/index.html
    git commit -m "Update dashboard heading"
    git push -u origin change-heading

Open a pull request to main. Check that test passes and publish skips. Merge and check the next Actions run. The publish job deploys Hosting only. Refresh the live URL to see your change. Data imports and database rule changes remain manual. To roll back, revert the merge in GitHub or use Hosting release history in Firebase. Set DEPLOY_ENABLED to false to pause future deployments.
