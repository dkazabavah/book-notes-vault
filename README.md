# Book & Notes Vault (Responsive UI Summative)

**Theme chosen:** Book & Notes Vault  
**Author:** David (Kdavid)  
**GitHub:** https://github.com/dkazabavah  
**Email:** d.kazabavah@alustudent.com

## Features
- Semantic layout: header/nav/main/section/footer
- Mobile-first responsive UI (breakpoints ~360px, 768px, 1024px)
- Records table (desktop) + cards (mobile)
- Add + inline edit + delete (with confirmation)
- Sorting: date, title, pages
- Regex validation (4+ rules + advanced back-reference)
- Live regex search with safe compiler + `<mark>` highlighting
- Dashboard stats: total records, total pages, top tag, last added
- Last-7-days trend chart (CSS/JS bars)
- Targets/cap logic with ARIA live messages (polite under / assertive over)
- Settings: target pages, pages↔chapters conversion, dark/light theme
- Persistence: auto-save to localStorage
- Import/Export JSON with structure validation
- tests.html basic assertions

## Regex Catalog
- Title: `/^\S(?:.*\S)?$/` (no leading/trailing spaces, non-empty)
- Numeric (pages): `/^(0|[1-9]\d*)(\.\d{1,2})?$/`
- Date: `/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/`
- Tag/Author: `/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/`
- Advanced (duplicate consecutive word): `/\b(\w+)\s+\1\b/i`

## Keyboard Map / A11y Notes
- Tab/Shift+Tab: navigate controls
- Enter/Space: activate buttons/checkboxes
- Skip link: jumps to main content
- Visible focus + aria-live status updates for errors and target alerts

## How to Run
1. Open the folder in VS Code
2. Install **Live Server** extension
3. Right-click `index.html` → **Open with Live Server**
4. For tests: open `tests.html` with Live Server and check Console.

## Seed Data
`seed.json` contains 10 diverse records.
