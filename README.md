# Ramanujan Square

A small project containing a browser-based Ramanujan-style magic square generator and a Python console version.

## Browser website

The main website is in the `UI` folder. Enter a day, month, and year, then select **Build Square** to generate the square and its color-coded group previews. Dates must be valid; the form is set up for years 1900–2099.

### Run it

No installation or build step is required. Open `UI/index.html` in a modern web browser, or open the project in Visual Studio Code and serve the `UI` folder with an extension such as Live Server.

### Group previews

The website calculates qualifying rectangles and displays seven generated rectangle groups, followed by an additional group defined by these four sets of cells:

- `a11, a12, a33, a34`
- `a13, a14, a31, a32`
- `a21, a22, a43, a44`
- `a23, a24, a41, a42`

Here, `a12` means row 1, column 2. The four sets in the additional group are checked against the generated square's total before they are shown. Groups 2, 3, and 6 use the requested custom color patterns.

## Python console version

Run `python Ramanujan_Square.py` from the project root. It prompts for a month, day, and year and prints a text version of the square. `saikrishna.py` provides the table-formatting helper used by the console program.

## Project files

```text
Ramanujan_Square.py   Python console square generator
saikrishna.py         Console table-formatting helper
UI/
  index.html          Website structure and date form
  script.js           Square generation and group calculations
  styles.css          Website styling and responsive layout
```
