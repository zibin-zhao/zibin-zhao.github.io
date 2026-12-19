# Between the lines

Canonical direction: September 10, 2026.

A visitor arrives inside an unfamiliar manuscript and discovers the person and work by exploring it. The desktop opening fills the browser viewport with the original Lanting Xu reproduction. There is no permanent homepage name, navigation bar, instruction strip, progress counter, or content inventory. The first visit alone shows a brief introduction (see Discovery and reading).

This brief supersedes the earlier visible menu, below-fold index, puzzle contours, and mixed utility typography. The source manuscript and factual portfolio remain canonical. A single optional Highlight control restores findability without exposing a navigation bar.

## Discovery and reading

The complete scan retains its proportions and original arrangement. Native horizontal scrolling follows the columns. A mouse wheel also moves through the writing; touch and keyboard navigation remain native. No scroll instruction is displayed.

Twelve transparent regions lie over existing words. Proximity gently enlarges the current word and reinforces its dark ink. Hover and keyboard focus reveal one destination note at a time. Moving away returns the writing to the original scan. Clicking or tapping opens a rectangular reading sheet from that point. There is no mandatory order or discovery quota.

On the first visit only, Highlight turns on by itself for nine seconds and one short note beside 一觀 names the person and says the darker words open the research, projects, and CV. The manuscript then returns to the original. Any click, tap, scroll, key press, or hover over a darker word ends the note at once and keeps Highlight on; pressing 一觀 itself switches Highlight off as usual. The note never blocks the words beneath it. A shared reading link skips the introduction, which then waits for a later plain visit. A page opened in a background tab waits until it is shown. Returning visitors never see it again.

The only visible homepage button uses the earlier original-manuscript 一觀 lettering, with the accessible name Highlight (显影). It has no filled background or box border. Activating it temporarily softens the surrounding manuscript while the twelve entry regions retain clear dark ink. Names appear individually on hover or keyboard focus, keeping the revealed manuscript free of a label inventory. Past versions stays behind a small sourced 昔 glyph, visible only during Highlight and identified by its accessible name and hover title. That glyph opens the eight retained editions with names and dates. Toggling Highlight off restores the original manuscript and conceals the history glyph. Returning from an edition restores the list; closing it returns focus to the history glyph.

The original 蘭亭 words open Contents. This discovered index contains all thirteen reading records, links to the research and project pages, the language switch, manuscript attribution, and existing history links. Ordinary leaves also offer Contents and previous/next controls. Changing language inside Contents preserves that context.

Closing, Escape, and browser Back restore the originating word, focus, and horizontal position. Browser Forward restores the reading view. Paging replaces the current reading state instead of filling browser history. Shared reading URLs open the intended content; closing a direct link stays on the homepage.

## Typography

The original manuscript remains an image. Reading and interface text share one book typography stack: Georgia for Latin with Songti SC, Noto Serif CJK SC, SimSun, and generic serif fallbacks for Chinese. System font availability may change the exact glyph rendering between operating systems.

Headings use regular weight, restrained Latin tracking, and normal Chinese tracking. Body text is 16–18 px at the default browser size; supporting text is at least 14 px. Monospace is reserved for actual code. No handwriting font is needed for ordinary prose.

Projects use compact rows with a title, summary, contribution, stack, and real destinations. Research, About, CV, Contact, and Prompts use the same paper, typography, and spacing rules as the reader.

## Preserved contracts

Keep fourteen bilingual portfolio routes, six projects, eight publication records, exact source relationships, CV PDF, eight prompt stages and eleven original prompt blocks, contact destinations, and both embedded applications. Preserve all current archive destinations without redesigning their contents.

The original bitmap and base image must not be replaced, filtered, rearranged, or retouched. Reader cues quote its existing regions. Highlight applies ink-only overlays registered at the original scale and position, with a reversible paper veil underneath. The currently approached, hovered, or keyboard-focused region enlarges to 114% over 340 ms. A feathered source-paper layer prevents doubled strokes during enlargement without a frame or raised shadow. Highlight never enlarges all entries at once. Source hashing, geometry checks, and restored-state pixel comparison protect this contract.

Reduced motion removes discovery and sheet transitions. Every concealed entry is keyboard reachable. Without JavaScript, the original links still navigate directly and the 蘭亭 anchor reaches a complete static index. The no-JavaScript index is the only homepage content below the manuscript.

## Delivery

Implementation begins from production source commit `92745b6` in the isolated `codex/manuscript-discovery` worktree. The original working directory is preserved. Run `npm run verify` and `npm run test:browser`, inspect actual desktop and phone renders, and report local verification separately from any publication.
