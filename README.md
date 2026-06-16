# BigQuery Release Insights 🚀

A premium, interactive web application built with **Python Flask** and **Vanilla HTML/CSS/JavaScript** that aggregates, parses, and presents the latest Google Cloud BigQuery Release Notes. It allows users to search, filter, and easily share specific updates directly to X (formerly Twitter).

---

## 🌟 Features

- **Dynamic Feed Parsing:** Automatically fetches and formats the XML Atom feed from Google Cloud BigQuery.
- **Vibrant & Modern UI:** Designed with a dark glassmorphic layout, custom micro-animations, glowing components, and responsive grid patterns.
- **Smart Filtering & Search:** Categorize release notes by type (*Features*, *Breaking Changes*, *Announcements*, *Changes*, and *Issues*) or query them with real-time text search.
- **Skeleton Shimmer Loading:** Smooth skeleton screen loading states rather than boring spinner page-blocks.
- **Mock & Real X (Twitter) Composer:** 
  - Visual post editor with profile indicators.
  - Interactive character-limit circular progress ring.
  - Direct integration with **X Web Intent** (`twitter.com/intent/tweet`) alongside a full-blown local mock post simulation complete with physics-based emoji confetti feedback.

---

## 🛠️ Technology Stack

- **Backend:** Python 3, Flask (Lightweight feed fetching & clean regex Atom XML parser)
- **Frontend:** Vanilla HTML5, Vanilla CSS3 (Custom design tokens & responsive layouts), Vanilla JavaScript (ES6+ state management)

---

## 📂 File Structure

```text
bq_release_notes/
├── templates/
│   └── index.html      # UI Structure & Composer Modals
├── static/
│   ├── style.css       # Visual System, Glowing Accents, and Animations
│   └── app.js          # DOM Controller, Filters, Search & Twitter share intents
├── app.py              # Flask server & Atom XML parser
├── .gitignore          # Git exclusion rules
└── README.md           # Documentation
```

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have **Python 3.x** installed. (This project works out-of-the-box with Anaconda).

### 2. Run the Application
Open your terminal inside the root directory and start the Flask server:
```bash
python app.py
```
*(Or specify the absolute interpreter path if utilizing virtual envs/Anaconda, e.g. `C:\Users\dsen2\anaconda3\python.exe app.py`)*

### 3. Open in Browser
Once the server starts, navigate to:
👉 **[http://127.0.0.1:5000/](http://127.0.0.1:5000/)**

---

## 📜 License
This project is open-source and available under the MIT License.
