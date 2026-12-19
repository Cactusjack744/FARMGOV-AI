# FarmGov AI

> **Hackathon demo prototype.** All programmes, deadlines and amounts are **fictional** and only *inspired by* real Nigerian schemes. Not official government advice. Do not enter real personal data or a real NIN.

FarmGov AI helps smallholder farmers in Kwara State (and Nigeria more broadly) discover agricultural grants, subsidies and programmes, and explains in plain language whether they are **Eligible**, **Not Eligible** or **Missing Info**.

## Features
1. **Landing / login** — demo auth: any valid-looking email and any password works (nothing is sent or stored except the email and a session flag).
2. **Farmer profile** — name, phone, LGA (16 Kwara LGAs), farm size, farm type, years of experience, cooperative membership, NIN (demo only), language, optional age. Required after first login, editable later.
3. **Dashboard** — greeting, profile chips, stats (Eligible / Missing Info / Closing Soon), filter tabs, search, and opportunity cards.
4. **Opportunity cards** — type badge (GRANT / SUBSIDY / PROGRAM), provider, deadline, eligibility badge, **See why**, **View details**, **Add to my list**.
5. **See why** — per-rule explanation, e.g. "You are eligible because you farm in Kwara State and you are a smallholder with 5 hectares or less" or "Not eligible: requires registered cooperative membership".
6. **My List** — saved opportunities (persisted in localStorage).
7. **Check an opportunity** — paste grant text; keyword/regex rules are extracted (Kwara, cooperative, hectares, age/youth, NIN, experience, farm type) and compared with your profile.
8. **11 sample opportunities** (5 Kwara, 6 Federal) with varied rules so results are mixed.

9. **Lucide icons** — all icons are [Lucide](https://lucide.dev) (loaded from a CDN); there are no emojis in the UI.
10. **Kwara State logo** — `assets/kwara-logo.jpeg` appears in the navbar, login page, profile, dashboard, check page, footer and as the favicon. It is used for demonstration only. The app shows that it is an independent prototype, **not affiliated with or endorsed by the Kwara State Government**.
11. **Languages** — a language selector in the navbar (it also follows the profile's "Preferred language").
    - **Fully translated UI:** English, Yoruba, Hausa, Igbo and Nigerian Pidgin.
    - **Not translated:** the sample programme text and the eligibility explanation sentences stay in English in this prototype.
    - The translations are best-effort and should be reviewed by native speakers before real use.
    - To add a language: copy `js/i18n-en.js` to `js/i18n-xx.js`, change the code passed to `I18N.add('xx', {...})`, translate the values, and add a `<script>` tag in `index.html`.

### New in this version
12. **Email or phone login** — two tabs on the landing page: "Login with Email" and "Login with Phone Number". Demo mode: any valid-looking email or phone number (10+ digits) with any password works. The identifier used is stored as `{ id, idType }`; the password is never stored.
13. **Profile completion** — a progress bar ("Profile 60% complete") on the Profile page (updates live as you type) and on the Dashboard. It counts 9 items: name, phone or email, LGA, farm type, farm size, NIN, experience, cooperative and language. It also lists what is still missing.
14. **Five languages only** — English, Hausa, Igbo, Nigerian Pidgin and Yoruba, in the navbar selector, the profile dropdown and the chat. (The 12 extra fallback languages were removed.)
15. **Ask AI chat + voice** — a floating "Ask AI" button (bottom right) opens a chat panel with its own language selector, quick-question buttons, and a microphone button. Replies are rule-based (no external AI API): how to use the app, which grants you are eligible for (personalised from your profile), how to apply, documents, NIN, cooperatives, tracking and deadlines. Voice uses the browser's `SpeechRecognition` (works in Chrome/Edge/Safari). Hausa/Igbo/Yoruba recognition depends on the browser; if a language is not supported it retries in Nigerian English, and if voice is unavailable the chat shows a message asking you to type.
16. **Apply and track** — each card and the details modal have an **Apply** button, enabled only when the status is Eligible (grey and disabled otherwise, with a hint). Applying saves a record in localStorage. The new **My Applications** page (in the navbar) lists each application with its programme, status (Submitted → Under Review → Approved / Rejected) and date, and opens a timeline. The status moves to "Under Review" automatically after about 5 seconds, and a demo-only panel in the application window lets you set any status. **No real application is sent anywhere.**

17. **Responsive layout** — on phones and tablets (under 1280px) navigation is a fixed **bottom tab bar** (Home, Saved, Applied, Check, Profile, with count badges), each tab opening as its own screen; a log-out icon sits in the header. On desktop the top navigation is used. Filter tabs scroll sideways on phones, card buttons form a 2×2 grid, and the "Ask AI" button sits above the tab bar.

## How to run
No build step and no server needed.
- Double-click `index.html`, **or**
- run a static server, e.g. `npx serve .` or `python -m http.server`, and open the URL.

Tailwind CSS and the Lucide icons load from CDNs, so the first load needs internet. Without it the page still works, but unstyled and without icons.

**Quick demo:** log in with any email/password → fill the profile (try 2.5 ha, crop, Ilorin West, cooperative = Yes, NIN `12345678901`, experience 4) → explore the dashboard.

## Deploy
It is static files only: push the folder to GitHub and enable Pages, or drag the folder into Netlify.

## Project structure
```
index.html           All pages as <section>s, Tailwind CDN, footer
css/styles.css       Small custom styles (skeleton, spinner, toast, form fields)
js/data.js           Constants: LGAs, languages, field labels, date helper
js/data-kwara.js     5 fictional Kwara opportunities
js/data-federal.js   6 fictional Federal opportunities (+ combined OPPORTUNITIES)
assets/kwara-logo.jpeg  Kwara State logo (demo use only)
js/i18n.js           Translation engine and language list
js/i18n-en|yo|ha|ig|pcm.js  Dictionaries (English, Yoruba, Hausa, Igbo, Pidgin)
js/i18n2-*.js        More strings: login tabs, completion, applications, chat replies
js/completion.js     Profile completion % + progress bar
js/applications.js   Simulated applications (localStorage) and status logic
js/apps-view.js, apps-wire.js  My Applications page, timeline modal, auto "Under Review"
js/chat.js, chat-intents.js, chat-voice.js  Ask AI panel, rule-based replies, voice input
js/storage.js        localStorage wrapper (user, profile, saved list)
js/eligibility.js    Rule engine: evaluate(opp, profile) -> status + reasons
js/ui.js, ui-modal.js  Cards, badges, toast, details modal, empty/skeleton states
js/app.js            Hash router, route guards, navigation, demo login
js/profile.js        Profile form and validation
js/check-rules.js    Text -> rules extraction for "Check an opportunity"
js/check.js          Check page UI
js/views.js          Dashboard, My List, card actions; starts the app
```

## Adding an opportunity
Add an object to `js/data-kwara.js` or `js/data-federal.js`:
```js
{ id: 'my-id', type: 'GRANT', level: 'Kwara', title: '…', provider: '…',
  description: '…', details: '…', benefits: '…', deadline: daysFromNow(30),
  howToApply: '…', documents: ['…'],
  rules: [{ field: 'farmSize', op: '<=', value: 5, label: 'a farm of 5 hectares or less', why: 'you are a smallholder' }] }
```
Fields: `state, lga, farmSize, farmType, nin, experience, cooperative, age`. Ops: `<=  >=  ==  in  exists`.

**Status logic:** any failed rule → Not Eligible; otherwise any missing profile field → Missing Info; otherwise Eligible. "Closing soon" = deadline within 30 days.

## Limitations
- Client-side only: no real authentication, no database, no real grant data.
- The text checker is a simple heuristic and can miss or misread requirements.
- Data lives in your browser's localStorage only.
- Not tested in a browser by the AI agent that wrote it (see notes in the hand-off summary); please test before presenting.

## Built with
- HTML, Tailwind CSS (CDN), vanilla JavaScript
- Built with an AI coding agent (**Cline**) during a hackathon. The underlying model is not specified here.
