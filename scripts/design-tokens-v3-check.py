#!/usr/bin/env python3
"""Machine check for Nero Portfolio visual language (dark base; v4 cold accent)."""
from __future__ import annotations
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
EXIT_OK, EXIT_FAIL, EXIT_TOOL = 0, 10, 90

# Warm paper / light-page bans on MAIN site stylesheet and demo page roots.
BANNED_MAIN = [
    "#f5f3ee",
    "#fffefa",
    "#edeae3",
    "#f8f4eb",
    "#fffef9",
    "#f6f3ed",
    "#f0f4f9",
]
REQUIRED_TOKENS = ["--bg-0", "--bg-1", "--bg-2", "--accent", "--ink", "--line", "--muted"]
# Q12=3 cold precise · Q13=A Orbit Hero
ACCENT = "#5ee7ff"


def fail(msg: str, errors: list[str]) -> None:
    errors.append(msg)


def main() -> int:
    errors: list[str] = []
    tokens = ROOT / "css" / "tokens.css"
    styles = ROOT / "css" / "styles.css"
    kit = ROOT / "css" / "demo-kit.css"
    sprite = ROOT / "assets" / "icons" / "nero-icons.svg"

    if not tokens.is_file():
        fail("missing css/tokens.css", errors)
    else:
        text = tokens.read_text(encoding="utf-8")
        for tok in REQUIRED_TOKENS:
            if tok not in text:
                fail(f"tokens.css missing {tok}", errors)
        if ACCENT not in text:
            fail(f"tokens.css missing accent {ACCENT}", errors)

    if not styles.is_file():
        fail("missing css/styles.css", errors)
    else:
        text = styles.read_text(encoding="utf-8")
        if '@import url("tokens.css")' not in text and "@import url('tokens.css')" not in text:
            fail("styles.css must import tokens.css", errors)
        for ban in BANNED_MAIN:
            # allow in comments only — crude: count outside comments not needed; ban literal
            if ban.lower() in text.lower():
                fail(f"styles.css still contains warm/banned color {ban}", errors)

    if not kit.is_file():
        fail("missing demo-kit.css", errors)
    else:
        text = kit.read_text(encoding="utf-8")
        if "tokens.css" not in text:
            fail("demo-kit.css must import tokens.css", errors)

    if not sprite.is_file():
        fail("missing assets/icons/nero-icons.svg", errors)
    else:
        for sym in ("i-arrow-up-right", "i-menu", "i-check", "i-cart", "i-refresh-ccw"):
            if f'id="{sym}"' not in sprite.read_text(encoding="utf-8"):
                fail(f"sprite missing symbol {sym}", errors)

    kit_js = (ROOT / "js" / "demo-kit.js").read_text(encoding="utf-8")
    if "function icon(" not in kit_js and "icon: icon" not in kit_js:
        fail("demo-kit.js missing icon() helper", errors)
    if "innerHTML" in kit_js and re.search(r"\.innerHTML\s*=", kit_js):
        fail("demo-kit.js assigns innerHTML", errors)

    # Shop themes must not reintroduce light paper backgrounds as page defaults
    shop = (ROOT / "css" / "demo-shop-checkout.css").read_text(encoding="utf-8")
    for ban in ("#f6f3ed", "#fffdf8", "#f5f5f3", "#edf3f0", "#fcfefa"):
        if ban in shop:
            fail(f"demo-shop-checkout.css still has light theme color {ban}", errors)

    # data-flavor on all demos
    for name in (
        "onepager-studio.html",
        "booking-signup.html",
        "shop-checkout.html",
        "sheets-backend.html",
        "order-notify.html",
        "discord-bot.html",
    ):
        html = (ROOT / "demo" / name).read_text(encoding="utf-8")
        if "data-flavor=" not in html:
            fail(f"demo/{name} missing data-flavor", errors)

    if errors:
        print("FAIL design-tokens-v3-check")
        for e in errors:
            print(" -", e)
        return EXIT_FAIL
    print("PASS design-tokens-v3-check")
    return EXIT_OK


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:  # noqa: BLE001
        print("TOOL_ERROR", exc, file=sys.stderr)
        raise SystemExit(EXIT_TOOL)
