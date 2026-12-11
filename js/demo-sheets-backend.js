(function (global) {
  "use strict";

  var ITEM_IMG = {
    cup: "../assets/visuals/kiln-cup.jpg",
    plate: "../assets/visuals/kiln-plate.jpg",
    vase: "../assets/visuals/kiln-vase.jpg",
    bowl: "../assets/visuals/kiln-bowl.jpg",
  };
  var INITIAL_MENU = [
    { id: "cup", name: "晨光手捏杯", price: 680, stock: 5, available: true },
    { id: "plate", name: "白釉小盤", price: 520, stock: 8, available: true },
    { id: "vase", name: "海砂花器", price: 1280, stock: 2, available: true },
    { id: "bowl", name: "深茶碗", price: 760, stock: 0, available: false },
  ];

  function cloneMenu() {
    return INITIAL_MENU.map(function (item) {
      return {
        id: item.id,
        name: item.name,
        price: item.price,
        stock: item.stock,
        available: item.available,
      };
    });
  }

  function menuItem(state, id) {
    for (var i = 0; i < state.menu.length; i++) {
      if (state.menu[i].id === id) return state.menu[i];
    }
    return null;
  }

  function orderByCode(state, code) {
    var target = String(code || "").trim().toUpperCase();
    for (var i = 0; i < state.orders.length; i++) {
      if (state.orders[i].code === target) return state.orders[i];
    }
    return null;
  }

  function cartTotal(state) {
    return Object.keys(state.cart).reduce(function (sum, id) {
      var item = menuItem(state, id);
      return sum + (item ? item.price * state.cart[id] : 0);
    }, 0);
  }

  function addToCart(state, id) {
    var item = menuItem(state, id);
    if (!item || !item.available || item.stock <= 0) return { ok: false, error: "商品目前不可點。" };
    var qty = state.cart[id] || 0;
    if (qty >= item.stock) return { ok: false, error: "已達目前庫存。" };
    state.cart[id] = qty + 1;
    return { ok: true };
  }

  function createOrder(state, customer) {
    var ids = Object.keys(state.cart);
    if (!ids.length) return { ok: false, error: "請先加入商品。" };
    var lines = [];
    for (var i = 0; i < ids.length; i++) {
      var item = menuItem(state, ids[i]);
      var qty = state.cart[ids[i]];
      if (!item || !item.available || item.stock < qty) {
        return { ok: false, error: "商品狀態或庫存已更新，請重新確認。" };
      }
      lines.push({ id: item.id, name: item.name, price: item.price, qty: qty });
    }
    lines.forEach(function (line) {
      var item = menuItem(state, line.id);
      item.stock -= line.qty;
      if (item.stock <= 0) item.available = false;
    });
    var order = {
      code: "KILN-" + String(Date.now()).slice(-5),
      customer: String(customer || "").trim(),
      lines: lines,
      total: lines.reduce(function (sum, line) { return sum + line.price * line.qty; }, 0),
      status: "新訂單",
      createdAt: new Date().toISOString(),
    };
    state.orders.unshift(order);
    state.cart = {};
    state.lookupCode = order.code;
    return { ok: true, order: order };
  }

  function updateMenu(state, id, field, value) {
    var item = menuItem(state, id);
    if (!item) return { ok: false, error: "找不到品項。" };
    if (field === "price" || field === "stock") {
      var number = Number(value);
      if (!Number.isInteger(number) || number < 0) return { ok: false, error: "請輸入 0 以上的整數。" };
      item[field] = number;
      if (field === "stock" && number === 0) item.available = false;
    } else if (field === "available") {
      item.available = !!value;
    } else {
      return { ok: false, error: "不支援的欄位。" };
    }
    return { ok: true, item: item };
  }

  function setOrderStatus(state, code, status) {
    var order = orderByCode(state, code);
    if (!order) return { ok: false, error: "找不到訂單。" };
    order.status = status;
    order.updatedAt = new Date().toISOString();
    return { ok: true, order: order };
  }

  global.NeroDemos = global.NeroDemos || {};
  global.NeroDemos["sheets-backend"] = {
    INITIAL_MENU: INITIAL_MENU,
    menuItem: menuItem,
    orderByCode: orderByCode,
    cartTotal: cartTotal,
    addToCart: addToCart,
    createOrder: createOrder,
    updateMenu: updateMenu,
    setOrderStatus: setOrderStatus,
  };

  function factory() {
    return {
      menu: cloneMenu(),
      orders: [],
      cart: {},
      phoneTab: "menu",
      sheetTab: "menu",
      lookupCode: "",
      flashCell: "",
    };
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    var Logic = global.NeroDemos["sheets-backend"];
    if (!Kit || !global.document || !document.querySelector("[data-demo-root]")) return;

    var routes = [
      { name: "home", path: "/" },
      { name: "sheet", path: "/sheet" },
    ];

    Kit.boot({
      slug: "sheets-backend",
      brand: "日安小窯",
      stateVersion: 1,
      views: [
        { id: "phone", label: "點單面" },
        { id: "sheet", label: "試算表面" },
      ],
      badgeViewId: "sheet",
      routes: routes,
      factory: factory,
      tourRequired: ["ordered", "price", "ready", "soldout"],
      render: function (ctx) {
        var root = document.querySelector("[data-demo-root]");
        while (root.firstChild) root.removeChild(root.firstChild);
        var app = ctx.el("div", {
          className: "sheets-app",
          "data-active-view": ctx.view === "sheet" ? "sheet" : "phone",
        });
        var stage = ctx.el("div", { className: "sheets-stage rak-stage" });
        if (document.body && document.body.getAttribute("data-brand") === "ri-an-kiln") {
          stage.appendChild(ctx.el("div", { className: "rak-glow", "aria-hidden": "true" }));
        }
        renderPhone(ctx, stage);
        renderSheet(ctx, stage);
        app.appendChild(stage);
        root.appendChild(app);
      },
    });

    function phoneTab(ctx, label, id) {
      var button = ctx.el("button", {
        type: "button",
        className: "phone-tab",
        "aria-pressed": ctx.state.phoneTab === id ? "true" : "false",
      }, [label]);
      button.addEventListener("click", function () {
        ctx.state.phoneTab = id;
        ctx.save();
        ctx.render();
      });
      return button;
    }

    function notifySheet(ctx, message) {
      ctx.state.merchantBadge = (ctx.state.merchantBadge || 0) + 1;
      ctx.save();
      ctx.toast(message, "開啟試算表", function () {
        ctx.state.merchantBadge = 0;
        ctx.state.view = "sheet";
        ctx.save();
        ctx.go("sheet");
      });
    }

    function renderPhone(ctx, stage) {
      var pane = ctx.el("section", { className: "phone-pane", "aria-label": "手機點單面" });
      var frame = ctx.el("div", { className: "phone-frame" });
      var top = ctx.el("header", { className: "phone-top" });
      top.appendChild(ctx.el("p", {}, ["今日取貨・瀏覽器示意"]));
      top.appendChild(ctx.el("h1", { "data-view-title": ctx.view === "phone" ? "" : null }, ["日安小窯"]));
      frame.appendChild(top);
      var content = ctx.el("div", { className: "phone-content" });
      var tabs = ctx.el("nav", { className: "phone-tabs", "aria-label": "點單功能" });
      tabs.appendChild(phoneTab(ctx, "點單", "menu"));
      tabs.appendChild(phoneTab(ctx, "購物袋 " + cartCount(ctx.state.cart), "cart"));
      tabs.appendChild(phoneTab(ctx, "查訂單", "lookup"));
      content.appendChild(tabs);
      if (ctx.state.phoneTab === "cart") renderCart(ctx, content);
      else if (ctx.state.phoneTab === "lookup") renderLookup(ctx, content);
      else renderMenu(ctx, content);
      frame.appendChild(content);
      pane.appendChild(frame);
      stage.appendChild(pane);
    }

    function cartCount(cart) {
      return Object.keys(cart).reduce(function (sum, id) { return sum + cart[id]; }, 0);
    }

    function renderMenu(ctx, content) {
      var list = ctx.el("div", { className: "menu-list" });
      ctx.state.menu.forEach(function (item) {
      var card = ctx.el("article", { className: "menu-card" });
      var mark = ctx.el("div", { className: "menu-mark" });
      mark.appendChild(ctx.el("img", {
        src: ITEM_IMG[item.id] || "../assets/visuals/demo-kiln-pastry.jpg",
        alt: item.name,
        loading: "lazy",
        decoding: "async",
      }));
      card.appendChild(mark);
        var copy = ctx.el("div");
        copy.appendChild(ctx.el("h2", {}, [item.name]));
        copy.appendChild(ctx.el("p", {}, [
          "NT$" + item.price + "・" + (item.available && item.stock > 0 ? "剩 " + item.stock + " 件" : "今日售完"),
        ]));
        card.appendChild(copy);
        var add = ctx.el("button", {
          type: "button",
          className: "phone-btn phone-btn-primary",
          disabled: !item.available || item.stock <= 0,
        }, [item.available && item.stock > 0 ? "加入" : "售完"]);
        add.addEventListener("click", function () {
          var result = Logic.addToCart(ctx.state, item.id);
          if (!result.ok) {
            ctx.toast(result.error);
            return;
          }
          ctx.save();
          ctx.toast("已加入「" + item.name + "」");
          ctx.render();
        });
        card.appendChild(add);
        list.appendChild(card);
      });
      content.appendChild(list);
    }

    function renderCart(ctx, content) {
      var ids = Object.keys(ctx.state.cart);
      content.appendChild(ctx.el("h2", {}, ["購物袋"]));
      if (!ids.length) {
        content.appendChild(ctx.el("p", { className: "phone-note" }, ["還沒有商品，先回點單頁挑選。"]));
        return;
      }
      ids.forEach(function (id) {
        var item = Logic.menuItem(ctx.state, id);
        var qty = ctx.state.cart[id];
        var line = ctx.el("div", { className: "cart-line" });
        line.appendChild(ctx.el("strong", {}, [item.name]));
        line.appendChild(ctx.el("p", {}, [qty + " 件・NT$" + item.price * qty]));
        content.appendChild(line);
      });
      content.appendChild(ctx.el("p", {}, ["合計 NT$" + Logic.cartTotal(ctx.state)]));
      var form = ctx.el("form");
      var field = ctx.el("div", { className: "phone-field" });
      field.appendChild(ctx.el("label", { for: "order-name" }, ["取貨姓名"]));
      var name = ctx.el("input", { id: "order-name", name: "name", required: true, autocomplete: "name" });
      field.appendChild(name);
      form.appendChild(field);
      form.appendChild(ctx.el("p", { className: "phone-note" }, [
        "送出只會新增到右側示意試算表，不會傳送到真實 Google 試算表或 Notion。",
      ]));
      var submit = ctx.el("button", { type: "submit", className: "phone-btn phone-btn-primary" }, ["送出示意訂單"]);
      form.appendChild(submit);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!name.value.trim()) {
          ctx.toast("請填寫取貨姓名。");
          name.focus();
          return;
        }
        var result = Logic.createOrder(ctx.state, name.value);
        if (!result.ok) {
          ctx.toast(result.error);
          return;
        }
        ctx.state.phoneTab = "lookup";
        ctx.markTour("ordered");
        ctx.save();
        notifySheet(ctx, "試算表新增 1 筆訂單・去看看");
        ctx.toast("訂單已建立，代碼 " + result.order.code);
        ctx.render();
      });
      content.appendChild(form);
    }

    function renderLookup(ctx, content) {
      content.appendChild(ctx.el("h2", {}, ["訂單進度"]));
      var form = ctx.el("form", { className: "phone-actions" });
      var input = ctx.el("input", {
        type: "text",
        value: ctx.state.lookupCode || "",
        placeholder: "KILN-12345",
        "aria-label": "訂單代碼",
      });
      input.className = "phone-btn";
      var submit = ctx.el("button", { type: "submit", className: "phone-btn phone-btn-primary" }, ["查詢"]);
      form.appendChild(input);
      form.appendChild(submit);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        ctx.state.lookupCode = input.value.trim().toUpperCase();
        ctx.save();
        ctx.render();
      });
      content.appendChild(form);
      var order = Logic.orderByCode(ctx.state, ctx.state.lookupCode);
      if (ctx.state.lookupCode && !order) content.appendChild(ctx.el("p", {}, ["找不到這個訂單代碼。"]));
      if (order) {
        var card = ctx.el("div", { className: "lookup-card" });
        card.appendChild(ctx.el("strong", {}, [order.code]));
        card.appendChild(ctx.el("p", {
          className: order.status === "可取貨" ? "status-ready" : "status-new",
        }, [order.status]));
        card.appendChild(ctx.el("p", {}, [order.customer + "・NT$" + order.total]));
        card.appendChild(ctx.el("p", { className: "phone-note" }, [
          order.status === "可取貨" ? "後台已標記完成，可前往取貨。" : "店家正在確認與製作中。",
        ]));
        content.appendChild(card);
      }
    }

    function sheetTab(ctx, label, id) {
      var button = ctx.el("button", {
        type: "button",
        className: "sheet-tab",
        "aria-pressed": ctx.state.sheetTab === id ? "true" : "false",
      }, [label]);
      button.addEventListener("click", function () {
        ctx.state.sheetTab = id;
        ctx.save();
        ctx.render();
      });
      return button;
    }

    function renderSheet(ctx, stage) {
      var pane = ctx.el("section", { className: "sheet-pane", "aria-label": "試算表後台" });
      var windowBox = ctx.el("div", { className: "sheet-window" });
      var toolbar = ctx.el("header", { className: "sheet-toolbar" });
      toolbar.appendChild(ctx.el("h1", { "data-view-title": ctx.view === "sheet" ? "" : null }, ["日安小窯・營運表"]));
      toolbar.appendChild(ctx.el("p", {}, ["本機示意資料・不是 Google 試算表或 Notion 連線"]));
      windowBox.appendChild(toolbar);
      var tabs = ctx.el("nav", { className: "sheet-tabs", "aria-label": "試算表分頁" });
      tabs.appendChild(sheetTab(ctx, "menu 菜單", "menu"));
      tabs.appendChild(sheetTab(ctx, "orders 訂單", "orders"));
      tabs.appendChild(sheetTab(ctx, "stats 統計", "stats"));
      windowBox.appendChild(tabs);
      if (ctx.state.sheetTab === "orders") renderOrdersSheet(ctx, windowBox);
      else if (ctx.state.sheetTab === "stats") renderStats(ctx, windowBox);
      else renderMenuSheet(ctx, windowBox);
      windowBox.appendChild(ctx.el("p", { className: "sheet-disclaimer" }, [
        "通用外觀示意；真案是你自己的 Google 試算表或 Notion。欄位、權限與自動化規則會依實際需求設定。",
      ]));
      pane.appendChild(windowBox);
      stage.appendChild(pane);
    }

    function flash(ctx, key) {
      ctx.state.flashCell = key;
      ctx.save();
      setTimeout(function () {
        if (ctx.state.flashCell === key) {
          ctx.state.flashCell = "";
          ctx.save();
          ctx.render();
        }
      }, 1250);
    }

    function cell(ctx, key) {
      return "sheet-cell" + (ctx.state.flashCell === key ? " sheet-cell-changed" : "");
    }

    function renderMenuSheet(ctx, windowBox) {
      var scroll = ctx.el("div", { className: "sheet-scroll" });
      var table = ctx.el("table", { className: "sheet-grid" });
      var head = ctx.el("thead");
      var hr = ctx.el("tr");
      ["ID", "品項", "價格", "庫存", "上架"].forEach(function (label) {
        hr.appendChild(ctx.el("th", {}, [label]));
      });
      head.appendChild(hr);
      table.appendChild(head);
      var body = ctx.el("tbody");
      ctx.state.menu.forEach(function (item) {
        var row = ctx.el("tr");
        row.appendChild(ctx.el("td", {}, [item.id]));
        row.appendChild(ctx.el("td", {}, [item.name]));
        row.appendChild(editNumber(ctx, item, "price", "price:" + item.id));
        row.appendChild(editNumber(ctx, item, "stock", "stock:" + item.id));
        var availableCell = ctx.el("td", { className: cell(ctx, "available:" + item.id) });
        var available = ctx.el("select", { "aria-label": item.name + "上架狀態" });
        ["上架", "售完"].forEach(function (label) {
          var option = ctx.el("option", { value: label === "上架" ? "1" : "0" }, [label]);
          if ((item.available ? "1" : "0") === option.value) option.selected = true;
          available.appendChild(option);
        });
        available.addEventListener("change", function () {
          Logic.updateMenu(ctx.state, item.id, "available", available.value === "1");
          if (available.value === "0") ctx.markTour("soldout");
          flash(ctx, "available:" + item.id);
          ctx.save();
          ctx.render();
        });
        availableCell.appendChild(available);
        row.appendChild(availableCell);
        body.appendChild(row);
      });
      table.appendChild(body);
      scroll.appendChild(table);
      windowBox.appendChild(scroll);
    }

    function editNumber(ctx, item, field, key) {
      var td = ctx.el("td", { className: cell(ctx, key) });
      var input = ctx.el("input", {
        type: "number",
        min: "0",
        step: "1",
        value: String(item[field]),
        "aria-label": item.name + (field === "price" ? "價格" : "庫存"),
      });
      input.addEventListener("change", function () {
        var result = Logic.updateMenu(ctx.state, item.id, field, input.value);
        if (!result.ok) {
          ctx.toast(result.error);
          ctx.render();
          return;
        }
        if (field === "price") ctx.markTour("price");
        if (field === "stock" && Number(input.value) === 0) ctx.markTour("soldout");
        flash(ctx, key);
        ctx.save();
        ctx.render();
      });
      td.appendChild(input);
      return td;
    }

    function renderOrdersSheet(ctx, windowBox) {
      var scroll = ctx.el("div", { className: "sheet-scroll" });
      if (!ctx.state.orders.length) {
        scroll.appendChild(ctx.el("p", {}, ["尚無訂單。請先從左側手機點單。"]));
        windowBox.appendChild(scroll);
        return;
      }
      var table = ctx.el("table", { className: "sheet-grid" });
      var head = ctx.el("thead");
      var hr = ctx.el("tr");
      ["訂單代碼", "姓名", "內容", "金額", "狀態"].forEach(function (label) {
        hr.appendChild(ctx.el("th", {}, [label]));
      });
      head.appendChild(hr);
      table.appendChild(head);
      var body = ctx.el("tbody");
      ctx.state.orders.forEach(function (order) {
        var row = ctx.el("tr");
        row.appendChild(ctx.el("td", {}, [order.code]));
        row.appendChild(ctx.el("td", {}, [order.customer]));
        row.appendChild(ctx.el("td", {}, [order.lines.map(function (line) { return line.name + "×" + line.qty; }).join("、")]));
        row.appendChild(ctx.el("td", {}, ["NT$" + order.total]));
        var statusCell = ctx.el("td", { className: cell(ctx, "status:" + order.code) });
        var select = ctx.el("select", { "aria-label": order.code + "狀態" });
        ["新訂單", "製作中", "可取貨", "已取貨"].forEach(function (status) {
          var option = ctx.el("option", { value: status }, [status]);
          if (order.status === status) option.selected = true;
          select.appendChild(option);
        });
        select.addEventListener("change", function () {
          Logic.setOrderStatus(ctx.state, order.code, select.value);
          if (select.value === "可取貨") ctx.markTour("ready");
          flash(ctx, "status:" + order.code);
          ctx.save();
          ctx.render();
        });
        statusCell.appendChild(select);
        row.appendChild(statusCell);
        body.appendChild(row);
      });
      table.appendChild(body);
      scroll.appendChild(table);
      windowBox.appendChild(scroll);
    }

    function renderStats(ctx, windowBox) {
      var revenue = ctx.state.orders.reduce(function (sum, order) { return sum + order.total; }, 0);
      var ready = ctx.state.orders.filter(function (order) { return order.status === "可取貨"; }).length;
      var available = ctx.state.menu.filter(function (item) { return item.available && item.stock > 0; }).length;
      var stats = ctx.el("div", { className: "sheet-stats" });
      [
        ["訂單數", String(ctx.state.orders.length)],
        ["示意營業額", "NT$" + revenue],
        ["可取貨／上架品項", ready + "／" + available],
      ].forEach(function (item) {
        var card = ctx.el("div", { className: "sheet-stat" });
        card.appendChild(ctx.el("span", {}, [item[0]]));
        card.appendChild(ctx.el("strong", {}, [item[1]]));
        stats.appendChild(card);
      });
      windowBox.appendChild(stats);
    }
  }

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", mount);
    } else {
      mount();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
