# Racharla Umesh Reddy — Robotics Portfolio

A lightweight, scroll-driven GitHub Pages portfolio built around one engineering story:

**Embedded prototypes → Edge AI → international engineering → ROS 2 → semantic autonomy.**

The site is intentionally static **HTML + CSS + JavaScript**. There is no React/Vite/npm dependency and no build step.

## What changed in this enhanced version

- Dark robotics / autonomy visual system with larger typography and stronger contrast.
- Two-column hero with a real SHAN/TurtleBot3 validation visual.
- Scroll-driven TurtleBot3 companion and semantic-grid/LiDAR background.
- Undergraduate origin story now includes the automatic floor-cleaning robot and Raspberry Pi bartender.
- Real project media is loaded from the public GitHub repositories for:
  - Edge AI incident-response system
  - ROS 2 / MoveIt manipulator workshop
  - ESP32 elderly fall-detection system
- SHAN remains the flagship section with real thesis figures, dashboards and result charts.
- Click-to-expand lightbox for SHAN research figures.
- Corrected Vietnam location to **Da Nang**.
- Stronger mobile layouts and larger recruiter-friendly text.

## Folder structure

```text
portfolio/
├── index.html
├── style.css
├── script.js
├── README.md
├── MEDIA_SOURCES.md
├── .gitignore
└── assets/
    ├── img/
    │   ├── turtlebot3_burger.png
    │   ├── shan_architecture.png
    │   ├── baseline_vs_shan_rviz.png
    │   └── ...
    └── resume/
        └── Umesh_Reddy_Resume.pdf
```

## Run locally on Windows 11 + VS Code

No npm commands are required.

1. Extract the ZIP.
2. Open the extracted `portfolio` folder in VS Code.
3. Install the **Live Server** extension by Ritwick Dey.
4. Right-click `index.html` → **Open with Live Server**.
5. Open the URL Live Server gives you, usually:

```text
http://127.0.0.1:5500/index.html
```

The real GitHub project images require internet access because they are pulled from your public repositories. Local fallback illustrations are included for the main project images.

## Publish at your root GitHub Pages URL

Create a public repository named exactly:

```text
umeshreddyr24.github.io
```

Do not initialize it with another README.

From the VS Code terminal inside the portfolio folder:

```powershell
git init
git branch -M main
git add .
git commit -m "Launch robotics portfolio"
git remote add origin https://github.com/umeshreddyr24/umeshreddyr24.github.io.git
git push -u origin main
```

Then open the repository on GitHub → **Settings → Pages** and use:

```text
Source: Deploy from a branch
Branch: main
Folder: / (root)
```

Your site will be available at:

```text
https://umeshreddyr24.github.io/
```

## Updating later

Edit `index.html`, `style.css`, or replace files in `assets/`.

Then:

```powershell
git add .
git commit -m "Update portfolio"
git push
```

GitHub Pages normally refreshes within a few minutes.

## Important project-data note

The SHAN metrics are presented as proof-of-concept thesis results and are not described as statistical or clinical safety superiority. The page intentionally states the one-mission-per-condition limitation.
