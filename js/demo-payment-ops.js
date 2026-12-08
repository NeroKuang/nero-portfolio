(function (global) {
  "use strict";

  function factory() {
    return {
      channels: [
        { id: "alpha", name: "渠道 Alpha", weight: 45, success: 0.97, state: "up" },
        { id: "beta", name: "渠道 Beta", weight: 35, success: 0.93, state: "up" },
        { id: "gamma", name: "渠道 Gamma", weight: 20, success: 0.88, state: "up" },
      ],
      log: [],
      routed: 0,
      failedOver: 0,
    };
  }

  function nowLabel() {
    var d = new Date();
    return (
      String(d.getHours()).padStart(2, "0") +
      ":" +
      String(d.getMinutes()).padStart(2, "0") +
      ":" +
      String(d.getSeconds()).padStart(2, "0")
    );
  }

  function pushLog(state, kind, text) {
    state.log.unshift({ t: nowLabel(), kind: kind || "info", text: text });
    if (state.log.length > 40) state.log.length = 40;
  }

  function liveChannels(state) {
    return state.channels.filter(function (c) {
      return c.state !== "down";
    });
  }

  function pickChannel(state) {
    var live = liveChannels(state);
    if (!live.length) return null;
    var total = live.reduce(function (sum, c) {
      return sum + Math.max(1, c.weight);
    }, 0);
    var r = Math.random() * total;
    var acc = 0;
    for (var i = 0; i < live.length; i++) {
      acc += Math.max(1, live[i].weight);
      if (r <= acc) return live[i];
    }
    return live[live.length - 1];
  }

  function simulatePay(ctx, afterFail) {
    var state = ctx.state;
    var primary = pickChannel(state);
    if (!primary) {
      pushLog(state, "fail", "沒有可用渠道，請款失敗（mock）。");
      ctx.markTour("failover");
      return;
    }
    var ok = Math.random() < primary.success;
    if (ok && !afterFail) {
      state.routed += 1;
      pushLog(
        state,
        "info",
        "路由至 " + primary.name + "（權重 " + primary.weight + "）· 成功"
      );
      ctx.markTour("route");
      return;
    }
    if (!ok) {
      pushLog(state, "fail", primary.name + " 失敗，嘗試 failover…");
    }
    var others = liveChannels(state).filter(function (c) {
      return c.id !== primary.id;
    });
    if (!others.length) {
      pushLog(state, "fail", "Failover 無備援渠道。");
      ctx.markTour("failover");
      return;
    }
    var fb = others.sort(function (a, b) {
      return b.weight - a.weight;
    })[0];
    state.failedOver += 1;
    state.routed += 1;
    pushLog(state, "info", "Failover → " + fb.name + " · 成功（mock）");
    ctx.markTour("route");
    ctx.markTour("failover");
  }

  function forceDown(ctx) {
    var state = ctx.state;
    var primary = state.channels.slice().sort(function (a, b) {
      return b.weight - a.weight;
    })[0];
    primary.state = "down";
    pushLog(state, "alert", primary.name + " 標記為 DOWN（人工故障注入）。");
    simulatePay(ctx, true);
  }

  function restoreAll(ctx) {
    ctx.state.channels.forEach(function (c) {
      c.state = "up";
    });
    pushLog(ctx.state, "info", "全部渠道恢復 UP。");
  }

  function btn(ctx, label, onClick) {
    var node = ctx.el("button", { type: "button", className: "dk-btn" }, [label]);
    node.addEventListener("click", onClick);
    return node;
  }

  function renderApp(ctx, root) {
    var state = ctx.state;
    var channels = ctx.el(
      "ul",
      { className: "pay-channels" },
      state.channels.map(function (c) {
        var status =
          c.state === "up" ? "UP" : c.state === "degraded" ? "DEGRADED" : "DOWN";
        return ctx.el("li", { className: "pay-channel", "data-state": c.state }, [
          ctx.el("strong", {}, [c.name]),
          ctx.el("span", { className: "dk-bar-muted" }, [status]),
          ctx.el("div", { className: "pay-meta" }, [
            "weight " + c.weight + " · mock success " + Math.round(c.success * 100) + "% · " + c.id,
          ]),
        ]);
      })
    );

    var left = ctx.el("section", { className: "pay-panel" }, [
      ctx.el("h2", {}, ["Channels · weighted"]),
      channels,
      ctx.el("div", { className: "pay-actions" }, [
        btn(ctx, "模擬一筆請款", function () {
          simulatePay(ctx, false);
          ctx.save();
          ctx.render();
        }),
        btn(ctx, "打掉主渠道", function () {
          forceDown(ctx);
          ctx.save();
          ctx.render();
        }),
        btn(ctx, "恢復全部", function () {
          restoreAll(ctx);
          ctx.save();
          ctx.render();
        }),
      ]),
      ctx.el("p", { className: "pay-route" }, [
        "已路由 " +
          state.routed +
          " 筆 · failover " +
          state.failedOver +
          " 次（合成計數，非真實交易）",
      ]),
    ]);

    var logItems = state.log.length
      ? state.log.map(function (row) {
          return ctx.el("li", { "data-kind": row.kind }, [
            ctx.el("time", {}, [row.t]),
            row.text,
          ]);
        })
      : [ctx.el("li", {}, ["尚無事件。先模擬請款或打掉主渠道。"])];

    var right = ctx.el("section", { className: "pay-panel" }, [
      ctx.el("h2", {}, ["Ops log · alerts"]),
      ctx.el("ul", { className: "pay-log", "aria-live": "polite" }, logItems),
      ctx.el("div", { className: "pay-actions" }, [
        btn(ctx, "送出 mock 告警", function () {
          pushLog(state, "alert", "Telegram 告警示意：主渠道成功率低於門檻（mock）。");
          ctx.markTour("alert");
          ctx.save();
          ctx.render();
          ctx.toast("已寫入 mock 告警（不會真的發訊息）");
        }),
      ]),
    ]);

    root.appendChild(ctx.el("div", { className: "pay-grid" }, [left, right]));
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    if (!Kit || !document.querySelector("[data-demo-root]")) return;

    Kit.boot({
      slug: "payment-ops",
      brand: "Payment Ops Lab",
      stateVersion: 1,
      views: [{ id: "ops", label: "營運面" }],
      routes: [{ name: "home", path: "/" }],
      factory: factory,
      tourRequired: ["route", "failover", "alert"],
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
