# Gilgameshthesleeper.com notes

## Done

- Version 1 has one main job: choose a sleep problem and receive one gentle, AI-guided wind-down plan.
- The difference is clear: it guides a person from their actual habit or worry instead of making them search through a large random-sound library.
- The OpenAI key stays in the local server and is read only from `.env`.
- The AI key comes from the server-only `getKey()` helper in `getKey.mjs`, using the MindDo values in `.env`.
- Model with “luna” in its name: `gpt-5.6-luna`.
- The AI turn uses the model’s fastest reasoning setting and a shorter answer limit so it can respond sooner.
- The AI answer now streams onto the page as it arrives, with a 30-second timeout instead of an endless loading state.
- If OpenAI rejects the key, the app now says to replace the key instead of blaming the internet.
- AI answers now use varied, concern-specific wording instead of repeating “wind down.”
- The visual theme is darker, and the AI avoids common `’s` contractions in answers.
- AI answers are plain text with no asterisks or bold Markdown.
- Safety wording is built in: no diagnosis or medication advice, gentle guidance, and a trusted-adult or healthcare-professional suggestion when needed.
- Two made-up sample stories are included for the demo.
- Saves on this computer only for now.
- The main flow now clearly asks how the person slept and sends that sleep report to the AI for bedtime tips.
- Added a language menu beside the sleep report box. The guide can explain the plan in English, Spanish, Chinese, French, or Arabic.
- Added a browser-only calming sound with a 5-second start countdown and a 60-second fade-out timer.
- The calming-sound timer is visible on screen during both the start countdown and the 60-second play period.
- Added a local one-minute guided breathing routine with visible inhale, exhale, and round steps. Completion is saved in the browser.

## Run it

From this folder, run:

`python3 server.py`

Then open [http://localhost:3000](http://localhost:3000).

## Put it online with Vercel

- Vercel serves the page from `public/` and runs `api/sleep-coach.js` as the small server function.
- The online function imports the server-only `getKey()` helper. It reads `KEYGEN_URL` and `KEYGEN_TOKEN` from Vercel Project Settings environment variables.
- Add `KEYGEN_URL` and `KEYGEN_TOKEN` in Vercel for the Production environment (and Preview if you want preview links to work). No other Vercel setting is required.
- Browser saving remains localStorage, so each browser keeps its own data.
- The local preview was checked again: the page loaded and one sample sleep report received a completed streamed AI answer.
- Vercel environment values must contain only the URL and token values, not `KEYGEN_URL=` or `KEYGEN_TOKEN=`.
- The Vercel function converts the OpenAI stream into the app format so answers appear on the page correctly online.

## Maybe Later

- Add voice input and voice playback.
- Add a real database and accounts.
- Add optional long-running calming sounds.
- Create the competition PDF and four-minute demo video.
- Add a more detailed sleep history and progress view.
