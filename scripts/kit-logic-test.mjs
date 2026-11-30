#!/usr/bin/env node
/**
 * Wave1 kit / shop logic gate.
 * exit 0 = pass, 10 = assertion fail, 90 = tool/env error
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error("FAIL:", msg);
  } else {
    console.log("PASS:", msg);
  }
}

function loadIife(rel) {
  const code = fs.readFileSync(path.join(root, rel), "utf8");
  const sandbox = {
    window: {},
    document: {
      readyState: "complete",
      querySelector: () => null,
      createTextNode: (t) => ({ nodeType: 3, text: String(t) }),
      addEventListener: () => {},
    },
    location: { hash: "", reload: () => {} },
    localStorage: {
      _m: {},
      getItem(k) {
        return Object.prototype.hasOwnProperty.call(this._m, k) ? this._m[k] : null;
      },
      setItem(k, v) {
        this._m[k] = String(v);
      },
      removeItem(k) {
        delete this._m[k];
      },
    },
    confirm: () => false,
    setTimeout: () => 0,
    console,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox, { filename: rel });
  return sandbox;
}

try {
  const kitSrc = fs.readFileSync(path.join(root, "js/demo-kit.js"), "utf8");
  assert(!/title\.focus\(/.test(kitSrc), "kit no longer steals focus each render");
  assert(/render:\s*render/.test(kitSrc), "kit passes ctx.render");

  const kitBox = loadIife("js/demo-kit.js");
  const Kit = kitBox.NeroDemoKit;
  assert(!!Kit, "NeroDemoKit exported");
  assert(Kit.validate({ email: "a@b.c" }, { email: { required: true, email: true } }).ok, "email ok");
  assert(
    !Kit.validate({ email: "bad" }, { email: { required: true, email: true } }).ok,
    "email reject"
  );
  const route = Kit.router.parse("#/pay/SL123", [{ name: "pay", path: "/pay/:id" }], "home");
  assert(route.name === "pay" && route.params.id === "SL123", "hash route parse");

  const tourState = { tour: {} };
  Kit.tour.mark(tourState, "cart2");
  Kit.tour.mark(tourState, "paid");
  let mid = Kit.tour.mark(tourState, "merchant");
  assert(!mid.allDone, "tour incomplete at 3/4");
  let done = Kit.tour.mark(tourState, "fail_retry");
  assert(done.allDone && done.count === 4, "tour complete at required 4");

  const shared = loadIife("js/demo-kit.js");
  vm.runInNewContext(fs.readFileSync(path.join(root, "js/demo-shop-checkout.js"), "utf8"), shared, {
    filename: "demo-shop-checkout.js",
  });
  const Logic = shared.NeroDemos["shop-checkout"];
  assert(!!Logic, "shop logic exported");
  assert(Logic.THEMES.length >= 4, "themes >= 4");
  assert(Logic.LAYOUTS.length >= 3, "layouts >= 3");
  assert(Logic.CATALOG.length >= 10, "catalog expanded");

  let cart = {};
  assert(Logic.cartAdd(cart, "oil", 1).ok === false, "sold-out blocked");
  cart = {};
  assert(Logic.cartAdd(cart, "soap", 1).ok, "add soap");
  assert(Logic.cartAdd(cart, "jar", 1).ok, "add jar");
  assert(Logic.cartCount(cart) === 2, "cart count 2");
  assert(Logic.cartSetQty(cart, "soap", 3).ok, "set qty");
  assert(cart.soap.qty === 3, "qty 3");
  assert(Logic.cartSetQty(cart, "soap", 0).ok, "remove line");
  assert(!cart.soap, "soap removed");
  assert(Logic.cartTotal(cart).shipping === 80, "shipping 80");

  const filtered = Logic.filterCatalog({
    filter: "飲品",
    tag: "",
    search: "",
    sort: "price-asc",
    inStockOnly: true,
    priceMin: null,
    priceMax: null,
  });
  assert(filtered.length >= 1 && filtered.every((i) => i.cat === "飲品" && i.stock > 0), "filter cat+stock");

  const order = Logic.createOrder(cart, { name: "A", email: "a@b.c", phone: "0912345678", addr: "x" });
  assert(order.status === "pending_payment", "order pending");
  Logic.transition(order, "PAY_FAIL", "bank");
  assert(order.status === "payment_failed", "pay fail");
  Logic.transition(order, "RETRY");
  assert(order.status === "pending_payment", "retry → pending");
  Logic.transition(order, "PAY_SUCCESS");
  assert(order.status === "paid", "pay success");
  assert(Logic.transition(order, "PAY_SUCCESS").rejected === "already_paid", "idempotent paid");

  const css = fs.readFileSync(path.join(root, "css/demo-shop-checkout.css"), "utf8");
  assert(css.includes('data-theme="coastal"'), "css coastal theme");
  assert(css.includes('data-layout="list"'), "css list layout");

  const must = [
    "demo/shop-checkout.html",
    "js/demo-kit.js",
    "js/demo-shop-checkout.js",
    "css/demo-kit.css",
    "css/demo-shop-checkout.css",
    "work/shop-checkout.html",
  ];
  for (const f of must) {
    assert(fs.existsSync(path.join(root, f)), "exists " + f);
  }
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert(index.includes('href="demo/shop-checkout.html"'), "index 直接試玩");

  if (failed) process.exit(10);
  console.log("ALL PASS");
  process.exit(0);
} catch (e) {
  console.error("ENV/TOOL:", e && e.stack ? e.stack : e);
  process.exit(90);
}
