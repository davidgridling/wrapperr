# Plan: English and German on the public pages

Status: not started. For a release after v3.5.0. Work on a separate branch
(`feat/i18n` suggested), in the pieces below; each piece can be merged on its own.

## Goal

- The front page, the wrapped page, share links and the share card show in the
  visitor's language: German when the browser prefers German, English otherwise.
- Day, month and hour names follow the same language as the text around them.
- The admin pages stay English only.
- Admins can still change every text. They do it per language.

## Decisions already made

- Languages: `en` and `de`. English is the fallback for anything missing.
- The admin interface is not translated.
- The German defaults are written by Claude and reviewed by a German speaker
  later; users can override any text from the Customization page.

## What exists today

- 216 text fields in `wrapperr_customize` (`files/configDefault.json`, Go struct
  `models.WrapperrCustomize`). Each is one string in `config.json`.
- 28 shorter texts of the front page and share card, with the same defaults in
  `pageTextDefaults` (`web/js/functions.js`), kept in step with the JSON by
  `TestPageTextDefaultsMatchJS`. The server sends them as `wrapperr_text` in the
  `get/wrapperr-version` reply (`models.WrapperrVersion`, `PageText()`).
- `FillEmptyPageText` fills empty fields from the defaults, on load
  (`files/config.go`) and on admin save (`routes/admin.go`).
- Share links store a snapshot of the texts (`models/links.go`, `Functions`).
- Dates, weekdays and hours use `toLocaleDateString(undefined, ...)` in
  `web/js/get_stats.js` (`activityDate`, `activityWeekday`, `activityHour`), so
  they already follow the browser, which gives mixed-language sentences.
- Some strings are hard-coded in `get_stats.js`, `index.js` and `shareCard.js`.
  They have not been counted yet (piece 1).

## Design

### Storage

Keep `wrapperr_customize` exactly as it is: it is the English text. This means
no change for existing configs and no risky migration.

Add German as overrides only:

```json
"wrapperr_customize_translations": {
  "de": { "wrapperr_unwrap": "Auspacken" }
}
```

A key that is absent has no override and uses the shipped default.

Shipped defaults live in embedded files: `files/lang/en.json` (generated from
`configDefault.json`, or `configDefault.json` stays the English source) and
`files/lang/de.json`. A text resolves in this order:

1. the admin's override for the language (`wrapperr_customize_translations`),
2. for English, the admin's value in `wrapperr_customize`,
3. the shipped default for the language,
4. the English text.

Untouched fields keep following the shipped defaults, so later fixes to a
translation reach everyone who did not change it.

### Choosing the language

- The browser sends it: `navigator.languages` is read once, reduced to the first
  supported language (`de`, `de-AT`, `de-CH` all mean `de`), and sent as `?lang=`
  on the API calls that return texts. `?lang=de` in the page URL overrides it,
  for testing and for share links.
- The server does not guess from `Accept-Language`; the client decides and the
  same value drives the date formatting (`ACTIVITY_LOCALE` becomes this value).
- An unsupported value falls back to `en`.

### API

- `get/wrapperr-version`, `get/statistics` and the share link fetch take `lang`
  and return the resolved texts for it.
- Share links keep storing the English snapshot plus the German overrides that
  existed at creation, so a link opened in German is German. Links older than
  this change only have English; that is acceptable (they expire after 7 days).

### Front end

- One function, `t(key, values)`, replaces direct reads of `functions.*` and
  `pageText()`. Placeholders like `{username}` keep the current replacement.
- Every hard-coded string in the public JS gets a key and moves to the files.
- `<html lang>` of the front page is set from the chosen language.

### Admin

- The Customization page gets a language switch (English / Deutsch) above the
  text fields. Switching loads that language's resolved values; saving stores
  an override only where the text differs from the shipped default.
- An emptied field resets to the default, as today.

## Pieces

1. **Inventory.** List every public string (the JSON fields, `pageTextDefaults`,
   hard-coded strings in `get_stats.js`, `index.js`, `shareCard.js`,
   `functions.js`). Give the missing ones keys. No behaviour change.
2. **Backend.** `files/lang/*.json`, the resolve function, `lang` on the three
   API calls, `wrapperr_customize_translations` in the model and config, tests
   (resolution order, fallback, empty field, share link snapshot).
   `TestPageTextDefaultsMatchJS` is extended or replaced.
3. **Front end.** `t()`, language detection, `<html lang>`, date and time
   formatting from the chosen language, `?lang=` override.
4. **German texts.** Translate all keys, informal "du" form to match the tone of
   the English text. Mark the file as machine-written in its header until
   reviewed.
5. **Admin.** Language switch on the Customization page, per-language save,
   a note in STYLE_GUIDE.md section 6 (copy rules) and the README.

## Risks and checks

- Strings with placeholders and plurals (`{days} days`, "1 play" / "2 plays"):
  the plural words are separate keys today; German needs the same split. Check
  every key that takes a number.
- Word order differs in German; texts with several placeholders may need the
  placeholders in a different order, which the `{name}` style already allows.
- CSP and the service worker: new JSON files under `web/` must be in the
  service worker cache list if it caches texts (check `service-worker.js`).
- Cover with `docker-test`: a German `Accept-Language`/`?lang=de` run of the
  front page, the wrapped page and a share link, plus a screenshot per language.
- Long German words can overflow buttons and the share card; check at mobile
  width.

## Not in scope

- A third language (the structure allows it: add `files/lang/<code>.json` and
  the code to the supported list).
- Translating the admin pages or log messages.
- Translating Plex/Tautulli data such as titles and genres.
