# The Shocked Cadet: how each video is made

One run = one new history video, 40 to 55 seconds, vertical, checked and posted. Quality comes first: a skipped slot is better than a wrong or ugly video.

## 1. Before anything
- If a file called `PAUSED` is in the repository root, stop. Post nothing.
- Read `log.csv`. Never repeat a topic that is in it, whatever its status, or in the Windsor `tiktok_organic` action history.
- If a `making` row is under 2 hours old, another run owns that topic: pick a different one.
- Five videos a day in total (the user lowered it from ten on Dec 28, 2026, to put quality first), counted on the Cambridge Bay date, one-time posts included. Before claiming a topic, count today's videos, each one once:
  - posts in the Windsor `tiktok_organic` action history that succeeded today (its times are UTC, so convert them);
  - `posted` rows in `log.csv` dated today that are not in that history (videos that went up through PostOnce);
  - `queued` rows in `log.csv` dated today whose time is still to come, except rows whose note starts with `WAITING FOR FILE`;
  - `making` rows under 2 hours old;
  - from Dec 29, 2026 until Part 5 is up: today's Shackleton part, if it is not up, not `making` and the 5:37 pm run has not passed. The 5:37 pm run itself leaves this one out of its count.
  If the count is 5 or more, stop: make nothing, add no row, and say the day is full. Count again just before posting, leaving out all `making` rows. If the day has filled up, do not post: set your row to `skipped` with the reason "day full".
- Claim your topic first: add a row with status `making`, commit, push. If the push is rejected, pull with rebase and check your topic is still free.

## 2. Topic
- Read `kit/LESSONS.md` first: what worked and what did not, from the account's own numbers. Lean towards it in about three of the day's five videos and keep the others varied, so there is something new to learn from. It never overrides this guide.
- One surprising true story with a clear person, object or event you can draw. Look at what history topics are being talked about now, and at anniversaries today. Vary place, century and mood across the day.
- Avoid: living people, current politics and conflicts, disputed history told as settled, graphic violence, sexual content, suicide or self-harm, anything mocking a tragedy, brand or film characters, a realistic likeness of a real person (simple woodcut figures are fine).
- Series: Shackleton's Endurance is in five parts, woodcut, colour `#C9540F`. The 5:37 pm run makes the next part, one part a day, starting Dec 29, 2026 with Part 2, and only if the part before it is already up (`posted` in the log or in the Windsor action history; if not, make a different topic). On Dec 28, 2026 the 5:37 pm run stops without making anything, because Part 1 has its own task at 6 pm. 2: the ice breaks the ship (abandoned Oct 27, sank Nov 21, 1915). 3: camp on the ice and the boats to Elephant Island. 4: the James Caird to South Georgia. 5: over the mountains and the rescue of all 22 men on Elephant Island. Check every fact again.

## 3. Facts
- Each factual claim in the script needs two independent reliable sources (museums, archives, universities, encyclopedias, major papers). Keep the list in `facts/<slug>.md` with links.
- Legends must be called legends. If sources disagree, say so or leave it out. No invented quotes. If the central claim can't be confirmed, drop the topic.

## 4. Script
- 95 to 125 words, spoken plainly, short sentences. The first line is under 12 words and carries the surprise. End on a turn, a question or a teaser.
- Write three different first lines and keep the strongest. Start with the person or the strange thing, never with a date or a place ("One soldier in the Polish army was a bear", not "In 1895, a café owner..."). The year can come in the second sentence.
- Read the script once as a stranger: cut any sentence that brings no new fact, picture or turn.
- The `postonce:hook-vault` and `postonce:viral-formats` skills help with the opening and shape, if available.

## 5. Make it
```
sh kit/setup.sh                       # prints LIB=<path>
cp -r kit/template /tmp/film && cd /tmp/film
# write script.json, then:
LIB=<path> $LIB/.venv/bin/python voice.py      # narration + word timings (voice 2, never change it)
# write film.js and mix.py, then look at stills before the full render:
cd $LIB && node core/render/still.mjs /tmp/film 0 3 8 12 --size 1080x1920      # JPGs land in /tmp/film/stills
LIB=<path> sh /tmp/film/build.sh /tmp/<slug>.mp4
```
- `kit/example-endurance-1/` is the finished standard to match: 10 to 14 shots, each one different, cuts on the spoken word, one orange thing at a time. It predates `base.js`, so use its drawing ideas with the template's `shot(t0, (g,t,k,u)=>…)`.
- Look: woodcut. Black, paper white and ONE colour, chosen for the story (`color` in makeFilm; it must read on cream paper). Figures sit in `figures.js`: `ship`, `man`, `husky`. Draw new subjects as bold black shapes with a white halo and a few white cuts. Face-on animals and faces read best. Check every new drawing in a still: would a stranger name it in one second?
- `folk.js` has people of any era (`person`, `face`, `crowd`), walking and running cycles, a car, hounds, trees, dust, skies and grounds. Import it as `K` and draw through it first; one red (or other colour) thing: `both(g,k,…)` prints it, `hide(k,…)` puts something in front of it.
- `bandkit.py` saves writing a mix from zero: `from bandkit import *` gives word times (`wt`), chords (`CH`), `comp(t0,t1,chords,beat,steps,bass,chord,melody,…)` for any backing pattern, and `effects()`, which plays a sound for each event name used in film.js (it prints any name it has no sound for). End with `master(silences=[…])`.
- `carve(paint)` turns a grey painting into knife cuts. Use it for skies, land, sea and buildings. Use `block`, `sil`, `line` and `poly` for crisp things in front.
- Captions are automatic. Keep faces, signs and whatever the story is about between y 0 and 1000 of the plate, and below y 400 no further right than x 850: TikTok's own text covers the bottom and its buttons the right side. Put the surprise itself above y 800. Scenery can fill the whole plate.
- Sound: write a new score each time to fit the story, with effects on the cuts.

- HyperFrames' editing guides are installed by `kit/setup.sh` (it prints `HF_GUIDES=<path>`). Before writing film.js, read `types/vertical.md` and `motion.md` there, up to its "Transitions with a cause" table. Use them for how things move: arrive slowly, leave quickly, start the next thing before the last one stops, hold still 0.3 to 0.75 seconds before the payoff, and never let everything drift or pulse. This guide wins where they differ, on the look, captions and sound above all. Keep drawing and rendering with this kit. Send HyperFrames no usage notes or feedback, sign in to nothing there, and do not update it.
- Pace: the picture changes clearly within the first 3 seconds, then at least every 4.5 seconds, the last shot included. Something moves in every shot. Do not use the same drawing twice unless something in it has changed.

## 6. Check, all of it, before posting
0. Run `python3 kit/check.py /tmp/<slug>.mp4` (under a minute). Fix every `FAIL`. For each `LOOK`, watch that moment and fix it, unless holding still is clearly the better choice. Then open the two pictures it saves, the first 3 seconds and one frame per picture change, and judge them as a stranger scrolling past: is the surprise clear without sound, and is every drawing clear, and is anything important under the grey areas, where TikTok puts its text and buttons? Then follow section 2 of `review.md` in the HyperFrames guides: say in one sentence what each picture shows, and fix the ones that need explaining. Nobody else watches the video before it goes out, so this look is the review.
1. Look at `out/overview.jpg` and at full-size stills of the first frame and every new drawing. Fix anything unclear and render again.
2. 1080x1920, 40 to 58 seconds, sound present, loudness near -14, music 9 dB or more under the voice.
3. Read the captions word by word against `facts/<slug>.md`. Numbers, dates and names must match.
4. If it still fails after two fixes, set the row to `skipped` with the reason, and post nothing.

## 7. Post, once
1. Commit the facts file to `main` and push. Do not commit the video to `main`: it would make the repository too big. Store it with `sh kit/store.sh /tmp/<slug>.mp4` instead. That puts it (under 50 MB) on this month's video branch, checks the public link and prints it as `URL=<link>`. If the script fails twice, commit the video to `main` as before, use its raw link once it returns 200, and say so in the row's note. Videos already on `main` stay there, because scheduled posts link to them. Never delete a video branch or a stored video.
2. Check the Windsor action history again: not already posted.
3. `tiktok_organic_create_video_post` on the account named "The Shocked Cadet" (id from `get_connectors`), `video_url` = the link from step 1, `is_ai_generated` true. Caption, in this order (2,200 characters at most in total; count them):
   - a hook line;
   - a long description, 80 to 150 words in short paragraphs: who, what, where and when, one or two details the video leaves out, and a closing question. Use the words people would search for. Every fact in it needs the same two sources as the narration, listed in `facts/<slug>.md`. Legends stay called legends;
   - exactly 20 different hashtags. The five strongest go first: `#history #historytok`, one mid-size tag that fits (`#weirdhistory`, `#historyfacts`, `#onthisday`...) and two for this story's own subject, person or place. Then 15 more that truly fit: the place, the century, the people, the theme, history learning. Real tags people search, nothing unrelated, not the same 20 every time.
   TikTok may allow only five hashtags on some accounts. If it clearly refuses the post because of its hashtags or caption, and the action history shows it is not up, post once more with the same description and only the first five; that is the one retry. After posting, read the caption back (`get_data`, `tiktok_organic`, `video_caption`) and put in the row's note how many hashtags were kept.
4. On an error or timeout, look at the action history before anything else. Retry at most once, and only if it is not there. If TikTok itself reports a limit or refuses the video, stop and say so: PostOnce would not help.
5. Backup: PostOnce, only when Windsor clearly did not post this video. "Clearly" means one of these:
   - the Windsor posting tool was missing or its call was refused, so nothing was ever sent;
   - Windsor returned an error (an expired connection or a plan limit included), 10 minutes have passed, the action history shows no success for this video, and the account's own video list (`get_data`, `tiktok_organic`, field `video_caption`) does not show it.
   After a timeout, or if you cannot read both of those lists, do not use PostOnce: set the row to `skipped` with the reason "Windsor unclear" and say so.
   Before sending, change the row's note to `sending through PostOnce`, commit and push. From then on, never send this video through Windsor again.
   Then use `create_post` once: only the TikTok account "The Shocked Cadet" (id from `list_accounts`), the same caption and link, `platform_options` `ai_generated` true, `publish_mode` `direct` and public privacy (check the tool's schema), and one `idempotency_key`, `<slug>`. If it is unclear whether it worked, look at `get_post` or `list_posts`; never create a second post. If PostOnce is not connected, or the AI label cannot be set, set the row to `skipped` and say what is missing.
6. Set the row to `posted` with the time, and `through PostOnce` in the note if that is how it went up. Commit, push. For PostOnce, do this only once `get_post` says it is published.

Post nothing else, reply to no comments, change no account settings. Report in two or three lines: title, posted or not, anything the user should know.

## Credits
Cut detection and editing guides: HyperFrames by HeyGen, Apache-2.0, https://github.com/heygen-com/hyperframes. Woodcut engine: Lemo-Opuscar by Lemomo (LemoLab), MIT, https://github.com/lemomo-ai/lemo-opuscar. Fonts: Anton and IM Fell English SC, OFL.
