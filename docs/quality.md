# Local checks

Activate a Python 3.12–3.14 virtual environment and use Node 24 with pnpm.
After cloning, run the following once if you want staged checks. The last
command sets this clone's hooks directory, replacing any local hooksPath.

    python -m pip install -r requirements-dev.txt
    pnpm install --frozen-lockfile
    pnpm run hooks:install

Keep the virtual environment active when committing. CI checks pushes and
pull requests independently of local hooks. Generated imported.json and
src/static/gear.json use scripts/check-sync-data.mjs for data validation
instead of Prettier. Python tools check run_page at its original path.
