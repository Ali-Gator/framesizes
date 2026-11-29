# Design

## Context

The owner checked the live tool pages against a new tool-page blocks doc on 2026-11-29 (a Google Doc; its rules were compared with the On-page SEO guide in that session). They kept the current approach and picked three fixes. A fourth, a comparison table on F3, F5 and F6, is being designed in a separate session and is not part of this batch. Three read-only investigators triaged the members.

| Id     | Lane | Why                                                                                                                 |
| ------ | ---- | ------------------------------------------------------------------------------------------------------------------- |
| BL-147 | B    | Real: only A3–A5 show a date. It needed two choices: what the policies show, and how X1's translations read it.     |
| BL-148 | B    | Real: seven questions, two of them repeat the section. Dropping them changes an existing e2e test.                  |
| BL-149 | A    | Real: the two `h3`s hold sibling spans with no whitespace. A space fixes the raw text and leaves the rest as it is. |

**Correction to BL-147's bullet:** it says "only F1 shows a date". F1's "last checked" line is the size data's `CHECK.date` (frame-size-chart). It stays as it is, because it means something else. The pages that already show a page date are the three policies ("Last updated" under the `h1`, `company-page.tsx`).

**Correction to BL-148's bullet:** the On-page SEO guide allows three to six questions, not four to six. Five fits either range.

## Goals / Non-Goals

**Goals:** one visible, honest page date on every live page, taken from the date the sitemap already uses; no repeated question on F5; readable step headings in F4's server HTML.

**Non-Goals:** moving any `lastModified` (adding the line is not a content change); an `Article` or `dateModified` in JSON-LD; changing F1's "last checked" line; the comparison block.

## Decisions

### 1. BL-147: which pages, and what the policies show

The line goes at the very end of every live page, as the doc puts its signature: after Related tools on tool pages, after the last section on company pages. The policies already show "Last updated" under the `h1`. The options were (a) keep that line and skip the end line on A3–A5, (b) replace it with the end line, or (c) show both. (a) keeps legal convention and needs no test edit. (b) gives one place and one word on every page. (c) gives two dates on one page. Recommendation: (a).

**Answer:** (b), move it to the end. Every page reads "Updated" in the same place. The edit to `e2e/company-pages.spec.ts`'s policy-date test was named in the option, so the user approved it with this answer (user, 2026-11-29).

### 2. BL-147: X1's 27 translations

The options were (a) translate the line, with the date written in the language, (b) keep it English, marked `lang="en"`, or (c) leave it off the translations. Recommendation: (a), because it matches the rest of each translated page.

**Answer:** (a), translate it, with a Gregorian calendar and Western digits (user, 2026-11-29). Thai would otherwise default to the Buddhist year and Arabic to Arabic-Indic digits.

The date comes from `Intl.DateTimeFormat(hreflang, { dateStyle: "long", calendar: "gregory", numberingSystem: "latn", timeZone: "UTC" })`. English uses the same call with `en-US` and gives "November 23, 2026". Each `copy/<code>.ts` holds one template with a `{date}` slot, because word order differs from language to language:

| code    | template                |
| ------- | ----------------------- |
| en      | Updated {date}          |
| ar      | آخر تحديث: {date}       |
| de      | Aktualisiert am {date}  |
| el      | Ενημερώθηκε στις {date} |
| es      | Actualizado el {date}   |
| et      | Uuendatud {date}        |
| fi      | Päivitetty {date}       |
| fr      | Mis à jour le {date}    |
| hi      | अपडेट किया गया: {date}  |
| hr      | Ažurirano {date}        |
| hu      | Frissítve: {date}       |
| id      | Diperbarui {date}       |
| it      | Aggiornato il {date}    |
| ja      | 更新日：{date}          |
| ko      | 업데이트: {date}        |
| nl      | Bijgewerkt op {date}    |
| no      | Oppdatert {date}        |
| pl      | Zaktualizowano {date}   |
| pt-br   | Atualizado em {date}    |
| pt-pt   | Atualizado a {date}     |
| ru      | Обновлено {date}        |
| sv      | Uppdaterad {date}       |
| th      | อัปเดตเมื่อ {date}      |
| tl      | Na-update noong {date}  |
| tr      | Güncellendi: {date}     |
| uk      | Оновлено {date}         |
| vi      | Cập nhật ngày {date}    |
| zh-hans | 更新于 {date}           |

### 3. BL-148: the e2e test edit

`e2e/frame-mat-content.spec.ts`, test "seven questions, each answered in the HTML, the first open". The edit cites the new scenario anchor (`#scenario-the-five-questions`), renames the test to five questions, drops the two strings from the `toEqual` list, and expects the `open` array `[true, false, false, false, false]`. The old assertion pins the repeat this fix removes on purpose. The 11x14 and diploma case tests read only the section and stay as they are.

**Answer:** approved (user, 2026-11-29).

## Per member

**BL-147.** New server component `apps/web/src/components/site/updated-line.tsx`: `UpdatedLine({ id, locale? })` reads `builtPage(id).seo.lastModified` and renders a `small text-ink-muted` paragraph with the template and a `<time dateTime>`. `longDate` moves there from `company-page.tsx`. It is placed as the last child of each page's content wrapper, before the JSON-LD script, in `app/page.tsx`, the seven tool pages under `app/*/page.tsx`, `components/extension/how-to.tsx` and `components/company/company-page.tsx`. In `how-to.tsx` it goes after both mode sections, so pin mode shows it too, and inside the element that carries `lang`. `CompanyPage` loses its `updated` prop and the line under the `h1`. Add the new file to the `seo-base` row of `openspec/specs/README.md` before creating it. After archive, update the permanent `company-pages` and `seo-base` specs' Public Interface and Behavior to match.

**BL-148.** `app/frame-mat-calculator/page.tsx`: drop the first two `QUESTIONS` entries and the `cap` / `withArticle` helpers only they use. The section keeps its h3s "What size frame for an 11x14 print?" and "What size frame for a diploma?", so both secondary keys keep a heading.

**BL-149.** `components/measure-frame/measure-frame.tsx`: a `{" "}` between the desktop and phone spans in the step 2 and step 3 `h3`s. The spans are `display: none` by width, so the visible text and the accessible name don't change. No other widget puts desk and phone spans inside a heading.

## Risks / Trade-offs

- F1 shows two dates: "last checked" (the size data) in the widget and "Updated" (the page) at the end. They mean different things, so both stay.
- A page date that nobody moves goes stale. Nothing forces `lastModified` to move when a page changes; that holds for the sitemap already, and the line makes it visible.
- The 27 templates were written in triage, not by a translator. They are short, and each sits next to a date written by `Intl`.

## Review notes (apply, 2026-11-29)

The phase review found what the plan missed, and these shipped with the batch:

- **Content dates.** "No `lastModified` changes" held for adding the line only. BL-148 changes F5's FAQ, and the review rewording below changes the Privacy Policy and Terms of Use, so F5, A3 and A4 move to 2026-11-29 (`site-map.ts`: the date changes in the PR that changes the page's content).
- **Policy wording.** The Terms said "The date at the top shows the latest version" and the Privacy Policy "the date at the top". Both now point at the date on the Updated line at the end of the page.
- **`UpdatedLine` takes a `template`** (default "Updated {date}"). X1 passes `copy.updated`, so the shared component no longer imports X1's copy.
- **F5 keywords.** "what size frame for 11x14 print" and "what size frame for diploma" keep their h3s, "What size frame for an 11x14 print?" and "What size frame for a diploma?". The On-page SEO guide puts secondary keywords in headings "in natural form", so the dropped FAQ questions carried no keyword the page loses.
