# Clever Campus Recovery

*"Build a modern, high-contrast web application called 'DetectAI: Campus Lost & Found'. Use a clean dashboard layout with 4 tabs:

'Report Found Item': Upload a photo, select Campus Zone (Library, Canteen, Academic Block, Hostel, Main Gate), and timestamp. Use Google Gemini API (gemini-2.5-flash) to analyze the image, extract public attributes (category, color, brand), and secretly store 2 hidden visual details not shown on the UI.

'Report Lost Item': Enter item description, optional photo, Campus Zone, and approximate time lost. Run a matching algorithm using Gemini that compares visual traits, text, location proximity, and time difference against all Found items.

'Live Matches & Verification': Show top matches with a Match Confidence % badge and reasoning. Include a 'Verify & Claim' button that opens an interactive AI chat where the Verification Agent asks 2 questions based on the hidden visual details. If answered correctly, generate a 4-digit Recovery PIN and show a simulated SMS/Telegram notification alert. If failed, lock the claim.

'Agent Collaboration Log': A real-time visual log showing the step-by-step handoff between Vision Agent, Matching Detective Agent, and Verification Agent. Include a button to 'Load Sample Campus Data' for quick testing."*

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://clever-campus-recovery.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1b89f487-03c3-4a81-a83c-b79cc51b87ed).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
