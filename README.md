# Modern Calculator

A responsive web calculator with dark/light theme switching, keyboard support, memory buttons, percent conversion, and history persistence.

## Features

- Basic arithmetic: `+`, `-`, `*`, `/`
- Decimal support `.`
- Percent `%` handling
- Square root `√` and logarithm `log` functions
- Light/Dark theme toggle
- Memory buttons: `M+`, `M-`, `MR`, `MC`
- Calculation history saved in `localStorage`
- Keyboard navigation: arrow keys, backspace, enter, escape
- Responsive design for mobile and desktop

## Files

- `index.html` — main application markup
- `style.css` — visual styling and responsive layout
- `index.js` — calculator logic, theme handling, history, keyboard support

## Usage

1. Open `index.html` in your browser.
2. Click buttons or use your keyboard to enter numbers and operators.
3. Press `=` or `Enter` to calculate.
4. Use the theme button to toggle between dark and light modes.
5. Click history entries to reuse expressions.

## Notes

- The theme persists between reloads using `localStorage`.
- History retains the last 10 calculations.
- The percent button converts the selected number or last entered number into a decimal percentage.
- `log(` evaluates the natural logarithm, and `sqrt(` evaluates the square root.
