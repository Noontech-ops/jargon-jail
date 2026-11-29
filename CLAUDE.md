# Jargon Jail

Static site — vanilla HTML/CSS/JS, no build step, no dependencies.

## Structure
- dictionary.js — jargon entries by category with plain translations
- analyzer.js — pattern matching, density calculation, shame scoring
- app.js — UI wiring, tabs, example buttons
- index.html — single page
- style.css — dark-mode-first with CSS custom properties

## Rules
- No npm, no build tools, no frameworks
- All analysis is client-side regex/heuristic
- Multi-word phrases must match before single words (sorted by word count)
- Shame levels: 0-5% clear, 5-15% buzz, 15-30% corporate, 30-50% peak, 50%+ press release
