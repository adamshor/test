# Test App

A one-page app for checking the Git integration. Open `index.html` in a browser; there is nothing to install.

## Learning Meadow

`math/index.html` is a learning game for phones and tablets: math, English reading and English writing for grades 1 to 4, and a Hebrew version that teaches letters, reading and writing with vowel marks. There is nothing to install or build. Progress is saved in the browser on the device.

- Each player types a first and last name once and gets a username, such as noal42. Players share a device but keep their own progress, and typing the same name again signs back in. Names and progress are stored in the browser. With sync turned on (`math/sync-rules/SETUP.md`), the username and a secret code bring the same player to other devices, and an encrypted copy is kept online.
- A child picks a grade and a subject. A round is 10 questions. There is no timer, and each finished round adds a friend to the meadow, whatever the score.
- Reading and writing mix hearing, matching pictures, completing words and sentences, tracing, building, typing, dictation, short passages and stories. Tapping a word with a dotted line says it.
- Grade 1 math mixes picking, typing, a number line and animal stories up to 20. Grades 2 to 4 go on to 100, times tables, division, 1,000 and fractions. Math has squared writing paper.
- A right answer gets one of 13 celebrations (`math/fun.js`). A wrong one gets a spoken tip that fits the kind of mistake, and comes back a few questions later and in later rounds.
- The level moves up after about 8 of 10 right on the first try and down after 4 or fewer. Review leans on weak levels and on letters that get mixed up. The Grown-ups page shows strengths, weak points, paper work from wrong answers, and stories.
- Lessons are in `math/lessons/`. The format and a checker are in `math/lesson-src/`: run `node lesson-src/check.js 1` from `math/`.
- English is read aloud with recorded speech in `math/voice/`, made with the Kokoro voice (Apache-2.0). After changing any English line, record it again with the scripts in `math/voice-src/`. Hebrew is recorded too, with Google's Gemini voice Leda: see `math/voice-src/hebrew.js` and `build_he.py`.
- `math/admin.html` is a private page for the creator: number of players, log-ins and rounds, counted by `math/usage.js`. Setup is in `math/sync-rules/SETUP.md`.
