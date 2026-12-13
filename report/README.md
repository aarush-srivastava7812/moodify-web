# Moodify technical report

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
