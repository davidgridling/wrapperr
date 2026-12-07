# Theme examples

Looks that are not shipped with Wrapperr but work as starting points. To use
one, copy its folder into `config/themes/` (next to `config.json`), then pick
it under **Customization → Look of the wrapped pages**:

| Folder | Look |
|---|---|
| `wrapped-2026` | **Made for the card deck.** Flat colour per card (ink, amber, burgundy, navy, teal, purple), Bricolage Grotesque with JetBrains Mono labels, dark stat tiles, an amber Next pill. From the Plex Wrapped 2026 design. |
| `winter` | Falling snow and a snowy photo behind the front page, night-blue share card. |
| `pulse` | Flat neon colour blocks, huge Inter type, dark sticker cards. |
| `cinephile` | Curtain gradients, gold frames, Bebas Neue headings, film strips. |

The other three were made for the old scrolling page. The wrapped page is now a deck of
cards (STYLE_GUIDE.md §4.1), so some of their layout rules (full-height
sections, scroll snapping) no longer apply and are overridden. The colours,
type and cards still work; adjusting them to the deck is open. See
`web/assets/themes/README.md` for how a theme is built. A test keeps every
example loadable and scoped under its own `body.style-<id>` class.
