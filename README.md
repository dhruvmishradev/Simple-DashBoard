# 📊 eSIM Sales Monitor (Bootcamp Presentation Guide)

Welcome to the **eSIM Sales Monitor**. This repository contains a streamlined, production-ready React dashboard built with **Vite, TypeScript, and Tailwind CSS**. 

For ease of explanation in your bootcamp class, the entire codebase has been consolidated into **just one core file** (`src/App.tsx`) under 300 lines of code. This allows you to walk through the entire application logic in a single file without switching tabs.

---

## 🚀 Quick-Start Commands (How to Run)

| Command | Action | Description |
| :--- | :--- | :--- |
| `npm install` | **Install Packages** | Installs React, Lucide Icons, and Recharts dependencies into `node_modules`. |
| `npm run dev` | **Start Dev Server** | Launches the dashboard locally. Open [http://localhost:5173](http://localhost:5173) to view. |
| `npm run build` | **Build for Production** | Compiles TypeScript and bundles styles into a minified, lightweight production build. |
| `npm run preview` | **Preview Build** | Runs the production-built files locally on a static server. |

---

## 🛠️ Tech Stack & Libraries Used

1. **React 19**: Core JavaScript library for building component-based user interfaces.
2. **TypeScript**: Adds static typing to JavaScript, preventing runtime bugs and providing clean autocomplete.
3. **Vite**: Ultra-fast next-generation frontend tool and bundler.
4. **Tailwind CSS 4**: A utility-first CSS framework used for formatting the layout and light/dark theme variables.
5. **Recharts**: A composable charting library built on top of SVG elements.
6. **Lucide React**: Premium icon package representing folders, calendar selectors, currency, and orders.

---

## 💎 Feature-by-Feature Breakdown (Explain These in Class!)

Here is the exact explanation of every single feature implemented in [App.tsx](file:///C:/Coding/BootCamp/Simple%20DashBoard/src/App.tsx):

### Feature 1: Header Brand & API Connection Badge
- **What it does**: Displays the title `eSIM Sales Monitor` next to a connection status pill (`● Live API` or `● Mock Mode`).
- **How it works**: The app automatically checks if your Supabase env keys (`VITE_API_URL` and `VITE_API_KEY`) are present in `.env`. If they are, it connects to the database and shows `Live API`. If they are empty or unconfigured, it gracefully falls back to mock mode showing `Mock Mode` in amber.

### Feature 2: Date Selector & Interval Logic
- **What it does**: Provides a clean calendar input in the header.
- **How it works**: Changing the date calculates the bounds of that month. For example, selecting `2026-05-12` automatically creates a database query range from the 1st of the month (`2026-05-01`) to the selected day (`2026-05-12`) in UTC ISO format, updating the stats dynamically.

### Feature 3: Dynamic Data Calculations in Mock Mode
- **What it does**: When offline or in mock mode, selecting another date recalculates all values on the screen.
- **How it works**: The mock generator runs loops to compute daily summaries, sum up Month-to-Date (MTD) revenue and orders, scale the eSIM product counts, and adjust performer sales relative to the day and month selected by the user.

### Feature 4: May 31, 2026 Sandbox
- **What it does**: Restores exact screenshot metrics when the date is set to `2026-05-31`.
- **How it works**: We hardcoded May 31 boundaries to match your screenshot:
  - Today's Revenue card: `₹41,911.70`
  - Today's Orders card: `44` (AOV: `₹952.54`)
  - MTD Revenue card: `₹8,18,589.00` (970 orders)
  - Top Performer card: `Faizan` (`MTD: ₹2,18,502.00` representing 26.69% of MTD revenue, progress: `213.6%`)

### Feature 5: Double Y-Axis Daily Line Chart (`Daily Revenue & Order Trends`)
- **What it does**: Displays daily performance aggregates spanning the month.
- **How it works**: We configured a Recharts line chart with two separate vertical axes:
  - Left Y-Axis (Blue): Renders daily revenue.
  - Right Y-Axis (Green): Renders daily orders count.
  - Toggles: Tab buttons (`All`, `Revenue`, `Orders`) hide or display the lines dynamically using the `hide` prop in Recharts.

### Feature 6: Double Y-Axis Monthly Bar Chart (`Monthly Performance`)
- **What it does**: Compares monthly revenue and order volumes side-by-side for the past 5 billing cycles.
- **How it works**: Renders side-by-side blue and green columns mapped to left (revenue scale) and right (orders count scale) vertical axes.

### Feature 7: Top Destinations Donut Chart & Legend
- **What it does**: A central pie chart showing order distribution percentages among top eSIM product lines.
- **How it works**: Renders a Recharts donut ring (`innerRadius={35}`, `outerRadius={55}`) with colored segments matching the eSIM legend descriptions:
  - `Plastic SIM - Thailand - 50 GB for 10 Days` (Blue)
  - `eSIM - Thailand - 50 GB for 10 Days` (Teal)
  - `eSIM - Vietnam - 5 GB for 7 Days` (Orange)
  - `Japan - 1 GB for 7 Days` (Purple)

### Feature 8: Chart-to-Calendar Navigation
- **What it does**: Allows you to click directly on points in the daily line graph to change the active selected date.
- **How it works**: The click listener in `LineChart` retrieves the text label (e.g., `12 May`), extracts the day and month index, reconstructs the date string (`2026-05-12`), and updates the `selectedDate` state. This immediately recalculates the card metrics to show that day's statistics.

### Feature 9: Static, Zero-Clutter Layout (No Tooltips or Animations)
- **What it does**: Disables Recharts popups and load-in motion paths.
- **How it works**:
  - Removed all `<Tooltip>` elements to prevent floating boxes from sticking on click or hover.
  - Configured `isAnimationActive={false}` on all lines, bars, and pies to render charts instantly, keeping the layout clean and static for easy presentation.
  - Removed Tailwind CSS transitions (`transition-all`) and connection pulses to optimize page rendering.

### Feature 10: Clean Dark Mode Aesthetics
- **What it does**: Styles the dashboard in a sleek, low-contrast slate-dark mode.
- **How it works**: Utilizes Zinc 950 backgrounds (`bg-zinc-950`), semi-transparent Zinc 900 cards (`bg-zinc-900/60`), thin Zinc 800 boundaries (`border-zinc-800`), low-contrast grid lines (`#27272a`), and white text values.

---

## 🎓 Class Q&A Cheat Sheet (Prepare for Questions!)

### Q1: What is the benefit of placing everything in `App.tsx`?
> **Answer**: *"For a production app, we would modularize these sections into separate file folders (`/components`, `/hooks`, `/utils`). However, for a class presentation, consolidating the logic into `App.tsx` allows us to explain the entire state flow, handlers, calculations, and JSX renders in under 300 lines of code without switching browser or editor tabs."*

### Q2: How does the chart click navigation work in React?
> **Answer**: *"We attach an `onClick` listener to the Recharts `LineChart`. When a user clicks a coordinate point, Recharts passes the active data payload (which contains the date string like `12 May`). We parse that string, convert it into the standard `YYYY-MM-DD` date format, and update our `selectedDate` state. React immediately re-renders, and our mock parser updates all KPI cards to reflect May 12 metrics."*

### Q3: Why did you disable chart animations?
> **Answer**: *"Recharts animations draw SVG paths dynamically, which can cause lag or visual delays during a live screen-shared presentation. Setting `isAnimationActive={false}` renders the visual charts instantly, making the dashboard feel highly responsive, professional, and clutter-free."*
