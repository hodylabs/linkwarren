# Fonts

Self-hosted (CSP `font-src 'self'`), bundled by Vite from `styles.css`. Nothing loads from Google Fonts or a CDN.

- Host Grotesk (variable, weights 300 to 800): all text and headings. Licence: `OFL-HostGrotesk.txt`.
- DM Mono (400, 500): small labels, table numbers and short links. Licence: `OFL-DMMono.txt`.

Both come from the official google/fonts repository (`ofl/hostgrotesk`, `ofl/dmmono`), converted to woff2 and split into
latin and latin-ext subsets. They are the same files the Kahalia design system ships.
