# Nourhan Ashraf — portfolio v2

Static site: `index.html` plus four project pages, `style.css`, `script.js` and `assets/`.
Deployed on GitHub Pages from `main`.

## The hero clip

`assets/hero-clip.mp4` (720x1280, 9.9s). It plays once when the page opens, muted, and stops on its last frame. The button under the copy brings the sound in and can replay it. The poster is `assets/hero-clip-poster.jpg`.

## Music

`ambient.mp3` (repo root) is a 90 second loop, mono, 80 kbps, 900 KB.

- Track: **"Meditation Impromptu 01" by Kevin MacLeod** (incompetech.com).
- Licence: **Creative Commons Attribution 4.0 (CC BY 4.0)**, http://creativecommons.org/licenses/by/4.0/ . Free to use, including commercially, with credit to the composer.
- Source: https://incompetech.com/music/royalty-free/mp3-royaltyfree/Meditation%20Impromptu%2001.mp3
- Credit line to keep with the site: *"Meditation Impromptu 01" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0.*

Solo piano, no vocals, no percussion. It never starts when the page opens. It comes in on the reader's first scroll, and on the first tap or key if the browser insists on a gesture. The small round button at the bottom left is the mute, it appears once the music has started, and it remembers the choice in `localStorage` under `nourhan:music`. While the hero clip is playing with its sound on, the music drops to almost nothing and returns when she stops.
