# KeyBeat 🎹

A browser-based typing rhythm game where letters fall from the sky and you smash your keyboard to the beat. It's basically Guitar Hero but for people who can't afford a plastic guitar.

**[▶ Play it live → keybeat-six.vercel.app](https://keybeat-six.vercel.app)**

---

## What is this?

Letters drop down the screen in time with a song's lyrics. Your job is to type each letter as it enters the hit zone. Nail them in sequence, build a combo, and feel like a typing god. Miss too many and... well, you'll hear the sad sound.

No downloads, no installs, just open the link and start typing :)

---

## How to Play

1. **Pick a song** — three bangers to choose from (see below)
2. **Pick a difficulty** — Easy, Normal, or Hard
3. Hit **Play** and start typing the falling letters when they reach the dashed line
4. Type the **right letter at the right time** to score. Early or wrong = life lost
5. Chain hits without missing to build a **combo** (3x+ = bonus points)
6. Clear all the words to win. Lose all 5 lives and it's game over

**Tip:** Watch the word panel in the top-right corner — it shows you which letters are coming next so you're never caught off guard.

---

## Songs

| Song | Artist |
|------|--------|
| Never Gonna Give You Up | Rick Astley (yes, really) |
| We Will Rock You | Queen |
| All Star | Smash Mouth |

---

## Scoring

- **+1 point** per correct hit
- **+2 points** per hit when your combo is 3 or higher
- Your best score is saved locally in your browser — beat it and earn that ★

---

## Running Locally

No build step, no dependencies, no drama. It's just three files.

```bash
git clone https://github.com/your-username/KeyBeat.git
cd KeyBeat
```

Then open `index.html` in your browser. That's literally it.

If you want a local dev server (so audio works properly in all browsers):

```bash
# Python
python -m http.server 8000

# Node
npx serve .
```

Then visit `http://localhost:8000`.

---

## Project Structure

```
KeyBeat/
├── index.html   # Game layout and UI
├── style.css    # All the visuals
└── script.js    # Game logic, audio, input handling
```

No frameworks, no dependencies. Pure vanilla HTML/CSS/JS. Old school :)

---

## Contributing

Found a bug? Have a song idea? Want to add a difficulty that makes people cry? PRs are welcome.

1. Fork the repo
2. Make your changes
3. Open a pull request with a short description of what you changed

Please keep it lightweight — no build tools or npm packages. The whole point is that it runs with just a double-click.

---

## License

MIT — do whatever you want with it. Credit is nice but not required.

---

Made with way too much time and a keyboard :)
