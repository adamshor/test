# Lesson format

`lessons/g1.js` to `g4.js` each hold one grade of English reading and writing:

    (window.LESSONS = window.LESSONS || {})[1] = { "levels": [ { "name": "...", "nameHe": "...", "read": [items], "write": [items] }, ... ], "he": { "ship": "ספינה", ... } };

The right-hand side is strict JSON. Six levels per grade, easiest first; at least 18 `read` and 18 `write` items per level. Check with `node lesson-src/check.js 1`.

Every item has `t` (its type) and `h`, a hint of at most 90 characters shown and read aloud after a first mistake. The hint teaches a strategy and never gives the answer. Items marked * are not scored and take no hint.

Reading
- `hear`  `{t,w,o:[2-3],h}` The child hears `w` and finds it among look-alikes `o`. No `o` may sound the same as `w`.
- `pic`   `{t,w,o:[2-3],h}` A picture of `w` is shown; pick the word. `w` must be in the picture list.
- `gap`   `{t,s,a,o:[2-3],h}` `s` holds `___` once; `a` fills it. No `o` may also make a sensible, correct sentence.
- `yn`    `{t,s,a:true|false,h}` Is the sentence true? Only plain facts any child of the grade knows, with no exceptions to argue about.
- `scene` `{t,s,a:[x,rel,y],o:[[x,rel,y]x2],h}` Read the sentence, tap the matching picture. `rel` is `on`, `under` or `by`; x and y are in the picture list. Only the answer may match `s` (note "x by y" also means "y by x").
- `part`  `{t,w,parts:[...],q,a,h}` `parts` joins to `w`; tap the part that answers `q`.
- `quiz`  `{t,p,q,a,o:[2-3],h}` Passage `p`, question `q`. Answerable from the passage; one right answer.
- `aloud`* `{t,s}` A sentence or two to read to a grown-up.

Writing
- `trace`* `{t,w}` Trace a letter pair or word of at most 5 letters with a finger.
- `miss`  `{t,w,i,n,o:[2-3],h}` `w` with `n` letters missing from index `i`. The child hears `w`. No `o` may give another correct spelling of the same sound of `w`.
- `tiles` `{t,w,g:[...],x:[2-3],h}` Build `w` from sound tiles `g` (which join to `w`), with extra tiles `x`. No other arrangement may also spell a word that sounds like `w`.
- `spell` `{t,w,h}` Hear `w` and type it. If `w` has a homophone, add `s`, a sentence that uses it and makes the meaning clear; it is read aloud too.
- `order` `{t,s:[3-8 words],alt?:[[...]],h}` Put the words in order. Capital and end mark stay on their words. List every other correct order in `alt`; prefer sentences with none.
- `fix`   `{t,q,a,o:[2-3],h}` `q` says what to look for, such as "Which sentence is written correctly?"; pick the correct sentence.
- `dict`  `{t,s,h}` Hear a sentence and type it, with capital and end mark. At most 8 words. Only letters, spaces, `'` `,` `.` `?` `!`.
- `gap`   as above, for joining words, homophones and endings.
- `story`* `{t,q,c:[3-4 checks]}` A writing prompt with a short checklist. Grade 3 and 4 only.

Rules for all text: American spelling; straight quotes; characters A-Z a-z 0-9 space and `. , ? ! ' " : ; -` only (`___` in `gap`). `w` is lower case, one word, no names. Avoid words with two pronunciations (read, live, wind, tear, lead, close, bow, wound). Nothing scary, no brands, no religion, no food or family assumptions that leave a child out. `he` gives a short Hebrew meaning, without vowel points, for every `w` and every `gap` answer that has a clear one, plus harder words used in sentences and passages.

Picture list: see `PICS` in `check.js`.

## Hebrew lessons

`lessons/he.js` is generated. Edit the words and sentences in `lesson-src/he-data.js` (steps 1 to 10) or `lesson-src/he-data-2.js` (steps 11 to 20), then run `node lesson-src/build-he.js`. It writes every question, and stops if a word uses a letter or vowel mark before the step that teaches it, or if a wrong answer sounds the same as the right one. All Hebrew text carries vowel marks, except what the child types. The instructions are in `HTXT` in `index.html`, and the same line is shown and spoken. Extra pictures are in `lessons/pics-he.js`.

Steps 11 to 20 lead to what Israeli schools expect at the end of first grade: accurate reading with vowel marks, a story of about 70 words, short dictation, and spelling that may still mix up letters that sound the same. They add small words in front (the, and, in, to, from), plurals, he and she, past tense, long words in parts, word families, and joining words. New kinds of question: `last` (the letter at the end), `pair` (change a word, or find its family or opposite), `fam` (choose between letters that sound the same, using a word from the same family), `dict` (a sentence to type without vowel marks) and `pen` (writing on paper, not scored). A step's `rules` are cards shown once before it. Add new steps at the end, because saved progress keeps the step's number.

After changing Hebrew lines, `node voice-src/hebrew.js more` makes a page that records only what is missing.

Sources: the first-grade reading tests of the Ministry of Education (RAMA, "Yesodot" and the earlier reading and writing test, with its teacher guide), the ministry's teaching plan for grades 1 and 2, and Schiff, Rosenstock and Ravid (2020) on Hebrew spelling and word structure.
