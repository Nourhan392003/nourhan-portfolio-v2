# Nourhan Ashraf — portfolio v2

Static site: `index.html` plus four project pages, `style.css`, `script.js` and `assets/`.
Deployed on GitHub Pages from `main`.

## The hero clip

`assets/hero-clip.mp4` (720x1280, 9.9s). It plays once when the page opens, muted, and stops on its last frame. The button under the copy brings the sound in and can replay it. The poster is `assets/hero-clip-poster.jpg`.

## Music

`ambient.mp3` (repo root) is a 90 second seamless loop, mono, 64 kbps, 720 KB.

- Track: **"LA1" by Moby**, from *Long Ambients 1: Calm. Sleep.* (2016).
- Licence: **public domain**. Moby released the album as a free download and the file is tagged as a public-domain release by its author on Wikimedia Commons.
- Source: https://commons.wikimedia.org/wiki/File:Moby_-_LA1.mp3 (original release: https://moby.com/journal/new-ambient-album-free-download/)

It never starts when the page opens. It comes in on the reader's first scroll, and on the first tap or key if the browser insists on a gesture. The small round button at the bottom left is the mute, it appears once the music has started, and it remembers the choice in `localStorage` under `nourhan:music`. While the hero clip is playing with its sound on, the music drops to almost nothing and returns when she stops.
