# MedCache Website

Official project website for **MedCache: Training-Free Spatially Aware Caching for Accelerated Medical Video Generation**.

The site is a dependency-free static page containing the method overview, equations, qualitative comparisons, benchmark results, ablations, and citation information.

## Local Preview

```bash
./start_server.sh
```

Open <http://127.0.0.1:8000>. Use `./status_server.sh` to inspect the server and `./stop_server.sh` to stop it.

## Project Structure

- `index.html`: semantic page content and benchmark tables.
- `styles.css`: responsive layout and visual system.
- `script.js`: navigation, result tabs, reveal effects, and citation copying.
- `assets/figures/`: paper figures exported for the web.
- `assets/medcache-logo.png`: project identity asset.

## GitHub Pages

The site has no build step. To publish it with GitHub Pages, select the `main` branch and repository root in **Settings > Pages**, then open the generated Pages URL.

## Release Links

The arXiv control and research-code control are intentionally unreleased in the current page. Once those artifacts are public, replace their placeholder state in `index.html`. The research-code control is separate from this website's source repository.
