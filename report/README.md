# Moodify technical report

## Experiment 07 · Live NVIDIA inference

Local FastAPI TestClient, two concurrent workers, 65 editorial songs, one timed call per original prompt. The private service requested JSON from thinkingmachines/inkling-2-mini via NVIDIA. No cached responses. Eight requests needed clarification, including two with missing date evidence. Two provider responses failed or timed out. None produced a playlist. Unresolved restrictions and sequence requests trigger a conservative rejection in the API even when the model returns valid JSON. These measurements exclude the browser and Render network path.

| Prompt | HTTP | Seconds |
| --- | ---: | ---: |
| Adrenaline and driving | 422 | 24.104 |
| Emotional contradiction | 422 | 7.064 |
| Hinglish | 422 | 8.308 |
| Multiple strict exclusions | 422 | 11.872 |
| Cinematic excitement | 422 | 10.751 |
| Conflicting musical preferences | 422 | 6.159 |
| Complex Hinglish with context | 502 | 16.593 |
| Nostalgia without sadness | 422 | 6.229 |
| Playlist progression | 422 | 16.342 |
| Ultimate stress test | 502 | 25.579 |

## Experiment 06 · Private ranker over local HTTP

Run node tests/api.mjs with the companion server on port 8765. The harness uses the same 65 editorial titles for every request, discards one warm-up round and records five client round trips including JSON decoding. [Raw samples](../site/replay.json) include the first three recommendations for each successful query. These timings exclude rendering and external providers. No NVIDIA or Spotify calls were made.

All ten [original prompts](../tests/complex.json) required clarification. No complex prompt produced a playlist. Five simpler controls returned matches. Neither response status nor latency measures musical relevance.

| Request | Outcome | Tracks | Median ms |
| --- | --- | ---: | ---: |
| Adrenaline and driving | Clarify | 0 | 3.15 |
| Emotional contradiction | Clarify | 0 | 2.94 |
| Hinglish | Clarify | 0 | 3.18 |
| Multiple strict exclusions | Clarify | 0 | 2.39 |
| Cinematic excitement | Clarify | 0 | 2.8 |
| Conflicting musical preferences | Clarify | 0 | 2.79 |
| Complex Hinglish with context | Clarify | 0 | 3.09 |
| Nostalgia without sadness | Clarify | 0 | 3.16 |
| Playlist progression | Clarify | 0 | 2.96 |
| Ultimate stress test | Clarify | 0 | 3 |
| Energetic and uplifting | Ranked | 30 | 4.13 |
| Calm, no rap | Ranked | 19 | 4.62 |
| Sukoon wale Hindi gaane | Ranked | 12 | 3.42 |
| Happy, no artist "Coldplay" | Ranked | 12 | 4.19 |
| Calm, no title "Yellow" | Ranked | 19 | 3.66 |

## Experiment 05 · Mixer and public demo dashboard

The mixer combines photo presets, source selection and an editable request. Motion follows the system preference and stops offscreen. This revision removes the pause control and roadmap from Experiment 04.

Overview counts catalog tags directly. Architecture runs three sample requests through the browser matcher. Benchmarks displays Experiment 02 timings, four targeted filter checks and ten complex requests. All ten still needed clarification on replay. These results describe the public demo only.

In site/app.js, update the snapshot precision and ndcg fields after collecting listener judgments. Publish the labeled sample size, relevance threshold, graded gains and handling of short results with the scores. Null means unmeasured.

### Visual review

The first pass had cramped mobile headers and a text-only architecture panel. The second exposed a clipped track title in the interactive trace. The third fixed that title and added segmented test counts. Chrome checks covered widths of 320, 375, 768 and 1280 pixels with no horizontal page overflow. Motion and interaction tests ran at 375 and 1280 pixels.

Subjective design scores out of ten for hierarchy, readability and consistency across the page were 9.3 for the hero, 9.1 for the mixer, 9.2 for overview, 9.0 for architecture, 9.0 for benchmarks and 9.1 overall. These are self-review scores. Listener evaluation is pending.

## Experiment 04 · Homepage orbit and performance panel

The homepage streams 16 photographs around a record on wide screens and nine on narrow phones. The loop stops when the scene leaves the viewport, the tab is hidden or the visitor pauses it. Reduced motion starts the page paused. The performance panel uses the measurements and duplicate handling caveat from Experiment 02. Roadmap entries describe future work.

The motion test now verifies changes in tile position, pause and resume at 1280 and 375 pixels. A fixed 350 ms initial check failed on one run. The retained test waits for an actual transform change with a timeout. This checks movement without claiming a guaranteed frame rate.

[Experiment 01 · Browser baseline and title lookup](2026-12-13.md)

[Experiment 02 · Responsive workspace and complex requests](2026-12-13-workspace.md)

## Experiment 03 · Mix reveal

![Frame sequence captured from the working browser demo](reveal.gif)

Up to eight matching songs enter along curved paths. The longest animation lasts 1,226 ms including stagger. Links are immediately available. Selecting a photo jumps to the corresponding track. The 65 illustrative [photographs](../site/credits.md) total about 2.1 MB. They have no effect on ranking.

Chrome checks at 1280 and 375 pixels covered catalog scrolling, multiple and single matches, selecting the sixth card, and reduced motion. The first run left a previous animation active after a quick change of mood. Reset now cancels running animations. To repeat the checks, install playwright-core in a development checkout with Chrome available and run node tests/motion.cjs. Pass the hosted site URL as the first argument to test production. The GIF samples browser animations every 50 ms and pauses on the last frame.

## System boundary

The static edition reads files with the browser File API. It normalizes case, punctuation and Unicode, builds a title index, checks optional artist credits and drops ambiguous matches. Ranking operates on the intersection of the imported list and the sample catalog. The browser keeps no saved account or upload history. Clicking a search link sends that title and artist to Spotify.

The service edition uses the same interface. It sends recognized titles and the prompt to a same-origin ranking endpoint. Server-side parsing and scoring remain private. The service is tested locally and is not required by the hosted demo.

## Reference method

The public baseline counts matching positive tags. It keeps tied recordings in input order. Explicit restrictions run before scoring. Excluding a tag needs an editorial absence annotation. Missing evidence can therefore produce an empty mix. Quoted artist and title exclusions operate on the matched recording. Mood descriptions use a small vocabulary and are not general language understanding.

## Evidence and limits

The fixture contains 35 Hindi film songs from project editorial annotations and 30 manually tagged additions. The tags reflect editorial judgement. It contains no audio or album artwork. Album art in the interface is original SVG. The fixture does not establish generalization, exclusion accuracy on new audio, or listener satisfaction.

## Maintenance

Append a dated experiment for every material ranking, data or latency change. Record the revision, environment, fixture provenance, baseline, change, repetitions, median, p95, failures and limitations. Retain unfavorable comparisons. Keep imports, private weights and tokens out of reports. Run the correctness suite before publishing. Next evaluation should use distinct recordings and independent listener judgments before reporting relevance metrics.
