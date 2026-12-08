(function (global) {
  "use strict";

  function factory() {
    return {
      role: "ops",
      rows: [
        { sku: "SKU-1001", name: "深色杯墊組", stock: 120, listed: 118, sold: 42, promo: "滿千折百" },
        { sku: "SKU-2044", name: "陶瓷淺盤", stock: 36, listed: 40, sold: 18, promo: "第二件 9 折" },
        { sku: "SKU-3310", name: "亞麻餐巾", stock: 8, listed: 8, sold: 51, promo: "—" },
        { sku: "SKU-4412", name: "木柄餐具組", stock: 64, listed: 60, sold: 27, promo: "會員加購" },
      ],
      soldBump: 0,
    };
  }

  function marginHint(row) {
    var gap = row.stock - row.listed;
    if (gap < 0) return { cls: "erp-diff-neg", text: "上架多於庫存 " + Math.abs(gap) };
    if (gap > 0) return { cls: "erp-diff-pos", text: "可再上架 " + gap };
    return { cls: "", text: "庫存／上架一致" };
  }

  function canSeeMargin(role) {
    return role === "finance" || role === "admin";
  }

  function canAdjust(role) {
    return role === "ops" || role === "admin";
  }

  function btn(ctx, label, onClick, disabled) {
    var node = ctx.el(
      "button",
      { type: "button", className: "dk-btn", disabled: disabled ? "true" : null },
      [label]
    );
    if (!disabled) node.addEventListener("click", onClick);
    return node;
  }

  function renderApp(ctx, root) {
    var state = ctx.state;
    var role = state.role;

    var roleSelect = ctx.el(
      "select",
      { id: "erp-role", "aria-label": "角色" },
      [
        ctx.el("option", { value: "ops" }, ["營運（可調庫存）"]),
        ctx.el("option", { value: "finance" }, ["財務（看毛利）"]),
        ctx.el("option", { value: "sales" }, ["業務（只讀對照）"]),
        ctx.el("option", { value: "admin" }, ["管理員（全開）"]),
      ]
    );
    roleSelect.value = role;
    roleSelect.addEventListener("change", function () {
      state.role = roleSelect.value;
      ctx.markTour("rbac");
      ctx.save();
      ctx.render();
    });

    var toolbar = ctx.el("div", { className: "erp-toolbar" }, [
      ctx.el("label", {}, ["RBAC 角色", roleSelect]),
      btn(
        ctx,
        "模擬一筆銷貨",
        function () {
          if (!canAdjust(state.role)) {
            ctx.toast("目前角色不能改庫存（RBAC mock）");
            return;
          }
          var row = state.rows[0];
          row.sold += 1;
          row.stock = Math.max(0, row.stock - 1);
          row.listed = Math.min(row.listed, row.stock);
          state.soldBump += 1;
          ctx.markTour("sale");
          ctx.save();
          ctx.render();
          ctx.toast("已扣庫存並更新銷貨對照（mock）");
        },
        !canAdjust(role)
      ),
      btn(ctx, "套用複合優惠對照", function () {
        ctx.markTour("promo");
        ctx.save();
        ctx.render();
        ctx.toast("優惠規則已對到 SKU（示意，無真實訂單）");
      }),
    ]);

    var bodyRows = state.rows.map(function (row) {
      var hint = marginHint(row);
      var cells = [
        ctx.el("td", { className: "num" }, [row.sku]),
        ctx.el("td", {}, [row.name]),
        ctx.el("td", { className: "num" }, [String(row.stock)]),
        ctx.el("td", { className: "num" }, [String(row.listed)]),
        ctx.el("td", { className: "num" }, [String(row.sold)]),
        ctx.el("td", {}, [row.promo]),
        ctx.el("td", { className: hint.cls }, [hint.text]),
      ];
      if (canSeeMargin(role)) {
        cells.push(
          ctx.el("td", { className: "num" }, [
            row.sku === "SKU-1001" ? "示意 38%" : row.sku === "SKU-2044" ? "示意 41%" : "示意 —",
          ])
        );
      }
      return ctx.el("tr", {}, cells);
    });

    var headCells = ["SKU", "品名", "庫存", "上架", "銷貨", "優惠", "對照"];
    if (canSeeMargin(role)) headCells.push("毛利示意");
    var thead = ctx.el(
      "thead",
      {},
      [
        ctx.el(
          "tr",
          {},
          headCells.map(function (h) {
            return ctx.el("th", {}, [h]);
          })
        ),
      ]
    );

    var tablePanel = ctx.el("section", { className: "erp-panel" }, [
      ctx.el("h2", {}, ["Inventory · listing · sales"]),
      canAdjust(role)
        ? ctx.el("table", { className: "erp-table" }, [thead, ctx.el("tbody", {}, bodyRows)])
        : role === "sales"
          ? ctx.el("table", { className: "erp-table" }, [thead, ctx.el("tbody", {}, bodyRows)])
          : ctx.el("table", { className: "erp-table" }, [thead, ctx.el("tbody", {}, bodyRows)]),
      !canSeeMargin(role)
        ? ctx.el("p", { className: "erp-locked" }, [
            "毛利欄對目前角色隱藏（RBAC）。切到財務或管理員可看示意％——非真實財務數字。",
          ])
        : ctx.el("p", { className: "erp-locked" }, [
            "毛利為合成示意百分比，未對應真實成本。銷貨模擬次數：" + state.soldBump,
          ]),
    ]);

    var promos = ctx.el("ul", { className: "erp-promo" }, [
      ctx.el("li", {}, [
        "滿千折百",
        ctx.el("small", {}, ["複合：訂單滿額後再套 SKU 加購"]),
      ]),
      ctx.el("li", {}, [
        "第二件 9 折",
        ctx.el("small", {}, ["同 SKU 數量規則；與會員加購互斥示意"]),
      ]),
      ctx.el("li", {}, [
        "會員加購",
        ctx.el("small", {}, ["跨部門：營運可改庫存，財務只讀毛利"]),
      ]),
    ]);

    var side = ctx.el("section", { className: "erp-panel" }, [
      ctx.el("h2", {}, ["Promo · RBAC notes"]),
      promos,
      ctx.el("div", { className: "erp-actions" }, [
        btn(ctx, "標記試玩完成檢查", function () {
          ctx.markTour("rbac");
          ctx.markTour("promo");
          if (state.soldBump > 0) ctx.markTour("sale");
          ctx.save();
          ctx.render();
        }),
      ]),
    ]);

    root.appendChild(toolbar);
    root.appendChild(ctx.el("div", { className: "erp-grid" }, [tablePanel, side]));
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    if (!Kit || !document.querySelector("[data-demo-root]")) return;

    Kit.boot({
      slug: "erp-inventory",
      brand: "Ledger Bay ERP Lab",
      stateVersion: 1,
      views: [{ id: "ops", label: "對帳面" }],
      routes: [{ name: "home", path: "/" }],
      factory: factory,
      tourRequired: ["sale", "promo", "rbac"],
      render: function (ctx) {
        var root = document.querySelector("[data-demo-root]");
        while (root.firstChild) root.removeChild(root.firstChild);
        renderApp(ctx, root);
      },
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})(window);
