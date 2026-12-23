# Mercator's Quest · The Last Shipment

A Port Virtual Lab game, by Escola Europea – Intermodal Transport.

| File | What it is for |
|---|---|
| `index.html` | The game (phone, tablet and computer) |
| `about.html` | The cover page: what the game is, access with the PIN, live leaderboard, log out and contact |
| `leaderboard.html` | The live leaderboard, built with React, to project in class |
| `config.js` | Paste the Google Sheet address here. It is the only file you edit |
| `img/` | The pictures: port, office and companies (1664 × 936) and the portraits. Replace a file with another of the same name and size to change it |
| `intro.mp4`, `intro.js` | The intro video and the window that plays it. To change the video, replace `intro.mp4` and its cover `img/intro.webp` |
| `art.js`, `art.css` | The port map, its clickable buildings and the animations, shared by the game and the cover page |
| `logo-pvl.webp`, `logo-escola.webp` | Logos of the cover page |
| `react*.js`, `htm.umd.js`, `qrcode.js` | React and the QR generator. Do not change |
| `Code.gs` | The code you paste into the Google Sheet |

## 1. Upload the game to GitHub

1. On github.com, with the `portvirtuallab` account: **New repository**. Name: `mercators-quest`. Type: **Public**. **Create repository**.
2. Click **uploading an existing file**. Drag in the contents of this folder. **Commit changes**.
3. **Settings > Pages**. Source: **Deploy from a branch**. Branch: **main**, folder **/ (root)**. **Save**.
4. After a few minutes the game is at `https://portvirtuallab.github.io/mercators-quest/`.

## 2. Prepare the Google Sheet

1. Create a new sheet at sheets.new. Name: `Mercator's Quest – Mission Control`.
2. **Extensions > Apps Script**. Delete what is there, paste all of `Code.gs` and save.
3. At the top, choose the function `setup` and click **Run**. Accept the permissions (spreadsheet and Drive).
4. Go back to the sheet. You will see the tabs **Sessions, Teams, Evidence** and **Settings**.
5. In **Settings**, next to `Game URL`, paste `https://portvirtuallab.github.io/mercators-quest/`.

## 3. Connect the game to the sheet

1. In Apps Script: **Deploy > New deployment**. Type: **Web app**.
2. Execute as: **Me**. Who has access: **Anyone**. **Deploy**.
3. Copy the URL that ends in `/exec`.
4. On GitHub open `config.js`, click the pencil and paste the URL between the quotes of `API_URL: ""`. **Commit changes**.

If you change `Code.gs` later: **Deploy > Manage deployments > pencil > New version**. The URL stays the same.

## 4. Before each class

1. In the sheet: menu **Mercator's Quest > New session**. If you do not see the menu, reload the sheet.
2. It gives you the **PIN**, the student link and the leaderboard link.
3. In **Sessions**, fill in `SDG Lines course code` (the course code of the Quotation Desk) and `SDG Airlines PIN`. Students receive them when they buy the code in the Marketplace.
4. If you do not want to use SDG Airlines, untick `Include air quotation` before the teams join.
5. Project the leaderboard. Students join with the QR code.

### Start from scratch

Menu **Mercator's Quest > Delete everything and start again**. It empties Sessions, Teams and Evidence for all classes, after you type DELETE, and keeps Settings. It can also move the files the teams sent to the Drive trash. For a normal class you do not need this: create a new session.

## 5. Assess

Everything is in the **Evidence** tab, one row per piece of evidence:

- **What they filled in**, **Message from the team**, **Quotation ref.** and **Total €**.
- **Automatic check**: compares the total with the reference in Settings.
- **Proof**: opens the screenshot or PDF, stored in your Drive.
- **Decision**: `Accepted` or `Needs work`. The team sees it in the game and can send another screenshot.
  - `Accepted` gives 10 extra points and moves the ship forward a little.
  - `Needs work` takes 5 points away and moves the ship back a little. When the team sends the evidence again, it returns to `To review` and the penalty disappears.
  - Change both values in **Settings**. Use 0 to switch them off.
- **Trainer points**: extra or penalty points of your choice, on top of the above.
- **Comment for the team**: the team reads it in the game.

The score of each team, category by category, is in **Teams**.

To hide the points on screen, untick `Show points` in Sessions. To close the class, untick `Open`.

## Escola Europea and Marco

The school is on the map from mission 3. Marco opens the **Knowledge Hub**, the **Logistics Dictionary** and **Discover the Escola**. Visits are optional and do not change the points, but the mission clock keeps running.

To change the texts, look for `HUB`, `DICT`, `HISTORY`, `MEMBERS` and `FACTS` in `index.html`. Every entry in the Knowledge Hub carries its source. The anniversary video is the YouTube code in `V20`; the mission clock stops while it is open.

## Trainer access

**Trainer access**, on the start screen, opens the evidence files that teams send by hand and a solved sample team, so it asks for a code. The code is in **Settings**, row `Trainer code`. Change it whenever you like. If the row is missing, choose **Mercator's Quest > Recalculate totals**.

The game is a public page, so the code keeps students out but does not hide the answers from someone who reads the source.

## Personal data

First names, answers and screenshots are stored in the sheet and the Drive of the person who creates it. The leaderboard shows team names only.
