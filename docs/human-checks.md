# Human checks: kits for the steps an agent cannot do

An agent prepared these kits. An agent cannot do the checks themselves. Each kit says who is needed and what to
bring back. Do not tick a box on someone else's behalf.

## 1. Read-aloud check for the In short boxes (#75, from #54)

**Who:** a reader of English as a second language (the listener) and a second person who reads aloud.
They must not be the person who wrote the box.

**Pages:** read three of the boxes. Pick one track (for example Product discovery), one program page
(for example The Way, five rules) and one other track page.

**Steps (about 20 minutes):**
1. The reader reads the box aloud at a normal pace, once. No extra explanations.
2. The listener says, in their own words, who the page is for and what they will do. Write it down.
3. Ask the listener which words or sentences they did not follow. Note each one, with the key word if any.
4. Compare with the page. Anything the listener got wrong or could not say is a fix: shorter sentence, plainer
   word, or a glossary change.

**Bring back (post on #75):** the three pages, the role of each person (not names), what was unclear, and the
fix list. Then fix the wording; `tests/in-short.test.ts` keeps the length rules.

## 2. Screen reader, phone and browser pass (#72)

**Who:** one person with a Windows PC with NVDA, or a Mac or iPhone with VoiceOver; a phone with text size at
200%; Safari and Firefox. One sitting also serves the search timing asked for on #72.

**Steps:** open `docs/accessibility-review.md`. For each unchecked line, do the pass, then tick it with
initials and the date, or open a `type::bug` issue and link it. Cover the track page and resource hub headings
(not checked by the Orca run). For the phone search timing, follow the note on #72.

**Recruitment text (send as written):**
> We are looking for one person for a 90-minute accessibility check of developerdojo.org. You use a screen
> reader (NVDA or VoiceOver) or you can borrow a phone and a Mac or PC. You will work through a short list of
> pages and tell us what is hard. Your first name or role is used only if you agree. We cannot pay unless this is
> agreed first. Reply on the issue or to the maintainer.

## 3. Translation pilot (#73)

**Who:** a maintainer who picks the language (one that learners asked for) and names a reviewer who reads
that language fluently and English well.

**Recruitment text:**
> We would like help checking one short summary in <language>. It is about 120 words, from the Product
> discovery track. You read the English and the translation side by side and fix wrong meanings, hard
> sentences and idioms. About 45 minutes. We name you by first name or role only, and only if you agree.

**Reviewer checklist:**
- [ ] Same facts as the English. Nothing added: no new claims, numbers or promises.
- [ ] Sentences stay short (under 15 words) in this language too.
- [ ] Each key word matches the glossary meaning.
- [ ] No idiom that a second-language reader would miss.
- [ ] Reviewer wrote down every change and why.
- [ ] A second reader, shown only the translation, can say who the track is for.

**Bring back:** language and where the request came from, the reviewer's first name or role, change notes, time
taken, what was hard. After that an agent can draft the translation from `master` for the reviewer, as the
issue says. Disclose AI use in the MR.

## 4. Week 3 epics and week 4 roadmap, Shiftwren (#55)

**Who:** a person who writes as the human author. Rule 1 of The Way: an agent never writes epics.

**Steps:** read `shiftwren-week-3-problems-to-epics.md` and `shiftwren-week-4-defend-the-roadmap.md`. Replace the
agent-drafted epics and roadmap with your own, in your own words, keeping the "Example only" line true. Keep
each page 800 to 1,500 words. Say who wrote it.
