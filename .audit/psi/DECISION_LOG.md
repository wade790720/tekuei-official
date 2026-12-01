# PageSpeed ≥90 decision log

Gate: ZH+EN `/`, `/projects`, `/journal` · mobile + desktop Performance ≥ 90
Verify on tekuei-next, then squash-merge main. No prod R2 writes. No admin auth changes.

## Decisions

## 2026-12-01 baseline (PageSpeed web UI, remote lab)

- https://tekuei.com/ mobile Performance **69** (FCP 2.3s, LCP 2.3s, TBT **1060ms**, CLS 0, SI 5.5s)
- https://tekuei.com/ desktop Performance **64** (FCP 0.5s, LCP 0.5s, TBT **10390ms**, CLS 0.023, SI 2.5s)
- Local Lighthouse poisoned by AdGuard proxy injection; do not trust local LH numbers.
- Limiter: main-thread work from HomeHero `mountKoiPond` + `mountGrainHaze` starting on hydrate (ascii fillText every frame). Also render-blocking Google Fonts CSS.

## Fix 1

- Defer koi/haze until load+idle or first input; dynamic-import the modules.
- Load fonts with media=print → onLoad media=all.
- Delay click sounds 2s.


## Fix 2
- tekuei-next home mobile after Fix 1: **99** (TBT 20ms)
- desktop still **61** — idle timeout still started pond inside desktop TBT window
- Change: mount koi/haze **only on first pointer/key/scroll**; CSS gradient holds the hero until then

next home desktop 100, mobile was 99 after fix1; fix2 interaction-only

## Fix 3 — Projects LCP (mobile was 78, LCP 5.2s)

- Cause: `.fade-in` starts at opacity 0 until hydrate + IO; matsu cover JPEG 2880×1200 ~308KB.
- Change: progressive reveal (`has-reveal` only after seeding above-fold `is-visible`); matsu → WebP 960/1600 (~9–20KB) with srcset; first card `fetchPriority=high`.

## Gate re-measure (tekuei-next, PageSpeed web UI, after Fix 3)

| URL | Mobile | Desktop |
|---|---:|---:|
| `/` | 100 | 100 |
| `/projects` | 92 (LCP 3.0s) | 100 |
| `/journal` | 98 | 100 |
| `/en` | 100 | 100 |
| `/en/projects` | 99 | 100 |
| `/en/journal` | 100 | 100 |

All ≥ 90. Residual: projects mobile LCP still 3.0s / SI 4.4s; image-delivery insight may remain for other R2 thumbs, not gate-blocking.

## Fix 4 — restore koi without interaction-only

- Interaction-only made passive readers wait forever (experience regression).
- Change: keep dynamic import; start on first pointer/key/scroll **or** after `load` + idle (timeout 1.2s) with a 2s hard cap.
