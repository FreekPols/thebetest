# Live Python for Jupyter Book 2

Live Python lets readers edit and run Python cells directly in a Jupyter Book page. They can see a precomputed plot, change a parameter and redraw it without leaving the chapter. The book can be hosted as a static website. Readers need no local Python installation or Jupyter server.

Keep writing ordinary Jupyter notebooks (`.ipynb`) or MyST Markdown files with `{code-cell} python`. You do not need a separate `{pyodide}` directive or a second copy of your code.

## Try the example book

With Node.js 22 or later, npm and Python 3 installed, open a terminal in the extracted folder containing `myst.yml` and run the following commands.

```sh
npx --yes mystmd@1.15.0 build --html
python -m http.server 8000 --directory _build/html
```

Open [localhost:8000](http://localhost:8000). The first page is a notebook with saved outputs of **21** and **42**.

1. Select **Live Code** above the first cell. The saved results remain visible.
2. Change `x = 21` to `x = 33`.
3. Select **Alles uitvoeren** (Run all). The first run downloads Python. The results should change to **33** and **66**.
4. Select **Live Code sluiten** (Close Live Code) to see the published page again.

The **Markdown** page demonstrates the same calculation with two MyST code cells and a third, read-only cell.

## Add Live Python to an existing book

Copy the entire [live](live/) directory next to your book's `myst.yml`. Keep `plugin.mjs` and `widget.mjs` together. Add `live/plugin.mjs` to the existing `project.plugins` list. A minimal configuration looks like this.

```yaml
version: 1
project:
  plugins:
    - live/plugin.mjs
site:
  template: book-theme
```

Rebuild your HTML book. Live Python manages its own browser session, so leave other in-page execution providers disabled on these pages. No separate Anywidget or Pyodide installation is required for the book.

### Publish precomputed results

For a notebook, run the cells and save the notebook with its outputs before building. For Markdown, use a Python kernelspec as shown in [markdown.md](markdown.md) and execute the book during the build.

```sh
myst build --html --execute
```

Build-time execution requires a working Jupyter kernel and the Python packages used by the book on the build machine. Only execute trusted sources. If you skip this step, readers can still run the Markdown cells in their browser.

**Saved output does not initialize Python variables.** Each page starts with an empty browser session. If a later cell depends on imports or variables from earlier cells, run those cells first or use **Alles uitvoeren**. Keep required setup code in visible, executable cells.

## Example with NumPy and Matplotlib

Paste this block into a MyST Markdown page. In a notebook, paste just the Python into a code cell.

````markdown
```{code-cell} python
import numpy as np
import matplotlib.pyplot as plt

frequency = 2
x = np.linspace(0, 2 * np.pi, 400)

fig, ax = plt.subplots(figsize=(7, 3))
ax.plot(x, np.sin(frequency * x))
ax.set(xlabel="x", ylabel="Amplitude", title=f"Frequency = {frequency}")
plt.show()
```
````

Change `frequency` from `2` to `5` and press **Shift+Enter**. The plot should now show five complete cycles. The browser displays a PNG of the figure. The first run may take longer while Pyodide downloads the scientific packages.

### Keep a cell read-only

Add `disable-execution-cell` to a notebook cell's metadata tags, or use the following MyST syntax.

````markdown
```{code-cell} python
:tags: [disable-execution-cell]
print("This cell stays static.")
```
````

Run all skips this cell. Ordinary fenced Python examples without the `{code-cell}` directive also stay static.

## Reader controls

Version 0.1.0 uses Dutch button labels.

| Control | Effect |
| --- | --- |
| **Live Code** | Opens the editors. Python loads on the first execution. |
| **▶ Execute** or **Shift+Enter** | Runs the current cell in the shared page session. |
| **Execute all** | Runs the editable cells in page order and stops at the first error. |
| **Restore cell** | Restores the published code and output for one cell. Python variables keep their current values. |
| **Restart Python** | Clears the Python session and restores published outputs. Edits remain in the editors. |
| **Stop and restart** | Interrupts running code by terminating the worker and resets the session. |
| **Close Live Code** | Closes the editors, clears the session and shows the published page. Reopening retains edits until the page reloads. |

A successful run replaces the displayed output for that cell. If execution fails, the error appears above the previous result. That result may be stale. To reproduce the published calculation from scratch, reload the page and run all cells. Reloading discards edits.

## How it works

The [MyST transform](live/plugin.mjs) inserts an Anywidget before each eligible Python cell and keeps the original cell and its outputs in the document. The [widget](live/widget.mjs) switches between the published view and an editable text area. One Web Worker per page runs Pyodide 0.27.7 and shares Python variables across cells.

- **Hosting.** Serve the book over HTTP or HTTPS. The browser needs access to `https://cdn.jsdelivr.net/pyodide/v0.27.7/full/`. A restrictive content security policy may block WebAssembly, blob workers or CDN requests.
- **Packages and files.** Pyodide detects imports and loads supported packages. Local files and packages from the build environment are not automatically available in the browser.
- **Output.** Live execution supports printed text, the Python representation of a final expression and static Matplotlib figures. IPython magics, interactive input, rich Jupyter widgets and interactive plot backends are outside the scope of this version.
- **Theme compatibility.** The widget relies on Book Theme's HTML structure, including the adjacent cell's `.myst-code` element. If the button is missing, check the theme, cell language and tags. Retest after theme upgrades.

## Testing

The example book was built with MyST CLI 1.15.0 and Book Theme. Chromium tests covered both source formats, edits, shared variables, error handling and returning to the published view. NumPy calculations and Matplotlib plots were also verified manually in a live book.

To run the [browser test](test.mjs), build the HTML first, then run these commands from the example book directory.

```sh
npm install --no-save playwright@1.66.0 pyodide@0.27.7
npx playwright install chromium
node test.mjs
```

Look for `PASS /` and `PASS /markdown/`. The test serves the generated HTML and Pyodide from local files through Playwright. It does not check CDN access, scientific packages or build-time execution.
