Managers: follow [the task-setter workflow](docs/task-setter-workflow.md).

Stable promotion requires the reviewed `acceptance: "isolated-gnome51"` mode
and a successful isolated GNOME Shell 51 run against the exact downloaded
release ZIP. Do not claim Bluefin or physical-input acceptance from automation;
owner machine reports are optional feedback.
# Agent preflight

Use the smallest relevant checks during iteration, then retain the full CI gate described in [development and validation](docs/development.md). Install locked dependencies with `npm ci --ignore-scripts` and `pip install -r requirements-dev.txt`. Node 24 and Python 3.12+ match CI. Do not regenerate checked-in XKB data for ordinary changes; follow [the XKB update procedure](CONTRIBUTING.md#update-xkb-data) only when changing that data.

For TypeScript changes run `npm run typecheck`, `npm run lint`, and `npm run format:check`; build with `npm run build` and run affected tests using `node --test build/tests/search.test.js` (or another affected test). For Python scripts use Ruff and strict mypy as in `scripts/check.sh`. For preferences, packaging, or Shell integration use the targeted commands and prerequisites in [development and validation](docs/development.md#targeted-checks-and-diagnostics). Report actual results, unavailable prerequisites and remaining real-host checks. Never replace or weaken CI or release gates.
