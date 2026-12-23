# React Arabic UI Audit Tool

Paste or upload HTML, React JSX/TSX, CSS/Tailwind files (multiple, drag & drop) and instantly audit Arabic / RTL user-interface problems — in the browser, no backend.

**[العربية](#العربية)** · Built with React 19 + TypeScript + Vite + Tailwind CSS.

## What it checks

- Missing `lang="ar"` / `dir="rtl"` on documents and fragments
- `letter-spacing` disconnecting joined Arabic letters, `text-transform: uppercase`
- Physical CSS (`margin-left`, `text-align: left`, floats) instead of logical properties
- Mixed Arabic/Latin text without bidi isolation (`<bdi>`)
- Arabic-capable font stacks and line-height for diacritics
- Images without `alt`, inputs without labels (placeholder ≠ label), icon buttons without names
- Tailwind physical classes (`ml-`, `text-left`, `space-x` without `rtl:space-x-reverse`, `tracking-*`), JSX `class`/`for` instead of `className`/`htmlFor`, physical inline styles
- Mixed numeral systems (123 vs ١٢٣) and directional icons that should mirror in RTL

Each finding is scored (error / warning / info), explained in Arabic and English with a concrete fix,
and exportable as a Markdown report. A sandboxed live preview renders HTML, React JSX/TSX
(transpiled in-browser with Sucrase, inline styles and common Tailwind utilities, sample props
for components) and CSS (applied to a sample Arabic UI) inside a CSP-locked iframe with no
network or parent-page access.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest unit tests for the audit engine
npm run build    # typecheck + production build in dist/
```

## Deploy

Static site — deploy `dist/` anywhere (Vercel, Netlify, GitHub Pages):

```bash
npm run build
# Vercel: framework preset "Vite", output directory "dist"
```

## Architecture

Clean folders, small files, reusable components, OOP services — the standing
structure rule for this and future projects:

```
src/
  app/                 App composition only
  components/ui/       Reusable design-system components (Button, Panel, Badge, Typography)
  design-system/       tokens.ts + theme.css (Tailwind @theme: colors, fonts,
                       display/title/subtitle/body/small text, radii)
  features/audit/
    rules/             One AuditRule subclass per concern (Document, Typography,
                       Css, Accessibility, Bidi) — add a check by subclassing
    AuditEngine.ts     Orchestrates injected rules + ScoreCalculator
    AuditService.ts    Facade the UI talks to
    ReportService.ts   Markdown report generation
    HtmlDocument.ts    Parsed-markup queries shared by rules
    components/        EditorPanel, ResultsPanel, IssueCard
  styles/              Tailwind entry
```

Titles and paragraphs come only from `components/ui/Typography`
(`DisplayTitle`, `SectionTitle`, `SubTitle`, `BodyText`, `MutedText`,
`SmallText`), each owning its size/weight/leading from design tokens.

## العربية

أداة لتدقيق واجهات المستخدم العربية: الصق كود HTML واحصل فورًا على تقرير بمشاكل الاتجاه
(RTL)، الخطوط، النص مختلط الاتجاه، وإمكانية الوصول، مع حل عملي لكل مشكلة ودرجة من 100.

## License

MIT
