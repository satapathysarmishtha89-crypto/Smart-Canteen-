# Smart Canteen – Build Plan for Google Antigravity IDE

Project: **Smart Canteen – Customer Experience Website**
Stack (per your CSE syllabus): HTML, CSS, Bootstrap, JavaScript, jQuery, UX/CX design, user feedback.

This plan adapts your ChatGPT outline into a workflow that actually uses **Antigravity's agent-driven development** (Agent Manager + IDE), instead of you hand-typing every file.

---

## 0. Set up Antigravity

1. Download and install **Antigravity IDE** from antigravity.google (Windows/Mac/Linux).
2. On first launch, sign in with your Google account and pick a theme.
3. When asked how the agent should operate, choose:
   - **Review-driven development** while you're learning (agent asks before running commands/writing files) — safer for a graded academic project since you can review every change.
   - Switch to **Agent-driven ("Autopilot")** later once you trust the flow.
4. Skip enterprise-only options; install only the extensions/plugins you think you'll need (web dev basics are fine, you don't need special MCPs for this project).
5. Open the **Agent Manager** panel — this is where you'll assign tasks/"missions" to agents, and the **Editor** (VS Code-like) where you can inspect/edit files directly.

---

## 1. Give the agent the project brief (don't just say "build a website")

Antigravity works best with a clear, scoped brief up front — it plans, then executes across editor/terminal/browser. In the Agent Manager, open a new task and paste a brief like this:

> Create a static front-end web project called "Smart-Canteen" using plain HTML, CSS, Bootstrap 5, vanilla JavaScript, and jQuery (no backend/database — all data can be hardcoded in JS arrays or localStorage). Folder structure:
> ```
> Smart-Canteen/
> ├── index.html
> ├── menu.html
> ├── cart.html
> ├── order.html
> ├── feedback.html
> ├── css/style.css
> ├── js/script.js
> └── images/
> ```
> Build pages one at a time, starting with index.html, and show me each before moving to the next.

Use the `/grill-me` slash command first if you want the agent to interrogate the plan with you and confirm scope before it starts — good for making sure it doesn't over-build.

---

## 2. Step-by-step build order (assign each as its own agent task/turn)

### Step 1 — Home page (`index.html`)
Ask the agent to build: navbar (Smart Canteen logo/name), hero/welcome banner, food category buttons (Burger/Pizza/Drinks), a "Popular Items" card grid pulling from a sample JS array, and a footer. Bootstrap for layout/responsiveness.

### Step 2 — Menu page (`menu.html`)
Ask for a food menu list/array in `script.js` (name, price, image, category), rendered as Bootstrap cards on `menu.html` with **Add to Cart** buttons. Include a search box and category filter (JS `filter()`/`includes()`).

### Step 3 — Cart logic (`cart.html` + JS)
This is the most important interactivity part — be explicit:
> Implement Add to Cart using localStorage as the "database" (array of {name, price, qty}). On cart.html, list cart items with quantity +/- and remove buttons, and auto-calculate the total. Update the cart badge count in the navbar on every page.

### Step 4 — Order tracking (`order.html`)
> Add a "Place Order" button on cart.html that clears the cart, stores an order object in localStorage, and redirects to order.html. On order.html, show a status stepper (Order Placed → Preparing → Ready → Delivered) and use `setTimeout` to auto-advance the status every few seconds to simulate real tracking.

### Step 5 — jQuery interactivity
> Add jQuery for: smooth scroll to menu section, a fade-in animation on food cards as they load, a toast/pop-up ("Added to cart!") on Add to Cart click, and a hide/show mobile nav toggle.

### Step 6 — Feedback page (`feedback.html`)
> Build a feedback form: star rating (clickable, jQuery-driven), comment textarea, and a submit button that shows a thank-you message via JS (no backend needed — or connect a Google Form if you want real data collection).

### Step 7 — Dark/Light mode
> Add a toggle button (navbar) that switches a `data-theme` attribute / CSS class and persists the choice in localStorage.

### Step 8 — Responsive pass
> Review every page at mobile (375px), tablet, and desktop breakpoints using Bootstrap's grid/utility classes; fix any overflow or spacing issues.

---

## 3. Use Antigravity's verification loop (this is its main advantage over just using ChatGPT)

After each step:
1. Let the agent open the built-in **browser** to click through what it just built and take screenshots/recordings — ask it explicitly: *"Open this in the browser and test the Add to Cart flow, show me a recording."*
2. Review the diff it shows you before accepting (if you're in review-driven mode).
3. If something looks off, reply in the same task with the fix needed rather than starting a new task — the agent keeps context.

---

## 4. Non-coding syllabus deliverables (do these alongside, not in Antigravity)

Antigravity only builds the website — it won't do your UX research artifacts. Keep these separate:

| Deliverable | Tool |
|---|---|
| Persona (e.g., "Rahul, 21, wants to order quickly") | Doc/slide |
| Customer journey map | Figma or even draw.io |
| Wireframes (Home/Menu/Cart/Order/Feedback) | Figma |
| User testing notes (5–10 students) | Spreadsheet/doc |
| Final presentation | Slides |

Tip: you can ask the Antigravity agent to generate a written summary/report of what it built (it's good at this — Antigravity emphasizes "artifacts" and reports), which you can then paste into your presentation.

---

## 5. Testing & iteration (syllabus Steps 13–14)

1. Once all pages work locally, ask the agent to run through the full customer journey once end-to-end and list any bugs it finds.
2. Get 5–10 classmates to actually click through it; note friction points.
3. Feed that feedback back to the agent as a new task: *"Users found the Add to Cart button too small on mobile and didn't notice the cart badge — fix these."*

---

## 6. Save reusable patterns (optional but useful)

If you like how the agent approached something (e.g., the localStorage cart pattern), use the `/learn` command to save it as a reusable **Rule** or **Workflow** in Antigravity's Customizations panel — useful if you extend this project or build something similar later.

---

## Recommended order of operations

1. Set up Antigravity → 2. Brief the agent with full scope → 3. Build pages in the order above, verifying each with the built-in browser → 4. Do UX artifacts (Figma/persona/journey map) in parallel → 5. Test with real users → 6. Iterate → 7. Prepare presentation.
