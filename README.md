# Test App

A one-page app for checking the Git integration. Open `index.html` in a browser; there is nothing to install.

## Math meadow

`math/index.html` is a phone game for practicing first grade addition and subtraction up to 20, in English and Hebrew. There is nothing to install or build. Progress is saved in the browser on the device.

- A round is 10 mixed questions: pick an answer, type it, hop a frog on a number line, or solve a short animal story.
- A mistake shows a ten-frame picture and a strategy, and the same fact comes back a few questions later.
- Squared writing paper for working things out by hand: beside the question on tablets, sliding up from the bottom on phones. It starts clean for each question.
- There are eight levels. The level moves up after 8 of 10 right on the first try and down after 4 or fewer.
- There is no timer. Each finished round adds a friend to the meadow, whatever the score.
- English is read aloud with recorded speech in `math/voice/`, made with the Kokoro voice (Apache-2.0). After changing any English sentence, record it again with the scripts in `math/voice-src/`. Hebrew uses the device's own voice.
