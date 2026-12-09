# Design System Master File — CanvaVault

> **LOGIC:** When building a specific page, first check `design-system/canvavault/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** CanvaVault (Canva Templates Marketplace)
**Generated:** 2026-12-09
**Category:** Digital Goods E-Commerce Marketplace
**Token files:** `tokens.json` (W3C Design Tokens Community Group JSON), `tokens.css` (`:root` custom properties).

---

## Global Rules (Aligned with PRD Section 5 & UI/UX Pro Max)

### Color Palette

| Role | Hex | CSS Variable | Usage |
|------|-----|--------------|-------|
| Primary | `#6D28D9` | `--color-primary` | Primary CTAs, active tabs, brand highlights (7.0:1 on white) |
| Primary Hover | `#5B21B6` | `--color-primary-hover` | Button hover states |
| On Primary | `#FFFFFF` | `--color-on-primary` | Text/icons on primary purple buttons |
| Secondary | `#FFFFFF` | `--color-secondary` | Clean card surfaces, secondary button background |
| On Secondary | `#1F2937` | `--color-on-secondary` | Text on secondary white surfaces |
| Accent (Lavender) | `#8B5CF6` | `--color-accent` | Soft highlights, badges, active borders |
| Lavender Tint | `#EDE9FE` | `--color-accent-soft` | Category badges, hero pills, selected chip fill |
| On Lavender Tint | `#4C1D95` | `--color-on-accent-soft` | High-contrast text inside lavender pills |
| Background | `#F8F9FC` | `--color-background` | Light grey/white page canvas |
| Foreground (Charcoal) | `#1F2937` | `--color-foreground` | Primary headings & body copy |
| Card | `#FFFFFF` | `--color-card` | Product cards, checkout panels, admin tables |
| Card Foreground | `#1F2937` | `--color-card-foreground` | Text inside cards |
| Muted | `#F1F5F9` | `--color-muted` | Subtle section bands, input hover fills |
| Muted Foreground | `#4B5563` | `--color-muted-foreground` | Captions, metadata, helper copy (>7:1 on white) |
| Border | `#E5E7EB` | `--color-border` | Hairline card borders, dividers |
| Destructive | `#DC2626` | `--color-destructive` | Delete actions, validation errors |
| Success | `#059669` | `--color-success` | Paid status, verified purchase badges |
| Warning | `#D97706` | `--color-warning` | Pending payment, draft badge |
| Ring | `#7C3AED` | `--color-ring` | Keyboard focus indicator |

### Typography

- **Heading Font:** `Poppins` (weights 500, 600, 700)
- **Body Font:** `Inter` (weights 400, 500, 600, 700)
- **Google Fonts:** `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700&display=swap`

### Spacing & Radius

- **Buttons:** Rounded corners (`12px` / `rounded-xl`), `cursor-pointer`, `transition-all duration-200`, minimum `44px` touch target height for interactive controls.
- **Cards:** White `#FFFFFF`, `1px solid #E5E7EB`, `border-radius: 16px`, soft shadow (`0 4px 20px rgba(17, 24, 39, 0.06)`), hover lift (`shadow-lg`, `200ms`).
- **Grid Gaps:** `gap-6` (`24px`) for product cards and bento grids; `48px`–`64px` section spacing.

### Accessibility & UX Rules

- No emojis as UI icons — use consistent `lucide-react` SVG icons.
- Visible `<label>` elements on all form inputs (never placeholder-only).
- Preserve form inputs on failed submission and show inline field errors.
- Visible focus rings (`focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2`).
- Respect `prefers-reduced-motion` (`@media (prefers-reduced-motion: reduce)`).
- Responsive across `375px`, `768px`, `1024px`, and `1440px` with zero horizontal scroll.
