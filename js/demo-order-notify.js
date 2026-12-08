(function (global) {
  "use strict";

  function factory() {
    return {
      source: "order",
      channel: "telegram",
      submissions: [],
      pendingRetryId: "",
      draft: {
        name: "林小姐",
        phone: "0912-345-678",
        detail: "招牌便當 2 份，其中 1 份飯少。",
      },
    };
  }

  function sourceLabel(source) {
    return source === "contact" ? "聯絡我們" : "訂便當";
  }

  function channelLabel(channel) {
    return channel === "discord" ? "Discord" : "Telegram";
  }

  function makeSubmission(state, values, fail) {
    var item = {
      id: "NT" + String(Date.now()).slice(-6),
      source: state.source,
      channel: state.channel,
      name: values.name.trim(),
      phone: values.phone.trim(),
      detail: values.detail.trim(),
      status: fail ? "failed" : "delivered",
      time: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }),
    };
    state.submissions.unshift(item);
    state.pendingRetryId = fail ? item.id : "";
    return item;
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    if (!Kit || !global.document || !document.querySelector("[data-demo-root]")) return;

    var routes = [
      { name: "home", path: "/" },
      { name: "phone", path: "/phone" },
    ];

    Kit.boot({
      slug: "order-notify",
      brand: "午刻便當",
      stateVersion: 1,
      views: [
        { id: "customer", label: "顧客面" },
        { id: "phone", label: "手機面" },
      ],
      badgeViewId: "phone",
      scenarios: [
        { id: "default", label: "情境：有電話欄位" },
        { id: "no_phone", label: "情境：不收電話" },
        { id: "delivery_fail", label: "情境：通道失敗後重試" },
      ],
      routes: routes,
      factory: factory,
      tourRequired: ["order", "fields", "retry", "contact"],
      render: function (ctx) {
        var root = document.querySelector("[data-demo-root]");
        while (root.firstChild) root.removeChild(root.firstChild);
        renderApp(ctx, root);
      },
    });

    function button(ctx, label, active) {
      return ctx.el("button", {
        type: "button",
        className: "notify-btn" + (active ? " is-active" : ""),
        "aria-pressed": active ? "true" : "false",
      }, [label]);
    }

    function notifyPhone(ctx, message) {
      ctx.state.merchantBadge = (ctx.state.merchantBadge || 0) + 1;
      ctx.save();
      ctx.toast(message, "開啟手機面", function () {
        ctx.state.merchantBadge = 0;
        ctx.state.view = "phone";
        ctx.save();
        ctx.go("phone");
      });
    }

    function renderApp(ctx, root) {
      var app = ctx.el("div", { className: "notify-app" });
      var wrap = ctx.el("div", { className: "notify-wrap" });
      var head = ctx.el("header", { className: "notify-head" });
      var copy = ctx.el("div");
      copy.appendChild(ctx.el("p", { className: "notify-kicker" }, ["InstantPush・單一即時通道"]));
      copy.appendChild(ctx.el("h1", { "data-view-title": "" }, [
        ctx.view === "phone" ? "手機收到新需求" : "表單送出後，摘要立刻到手機",
      ]));
      copy.appendChild(ctx.el("p", { className: "notify-muted" }, [
        "Telegram／Discord 擇一使用。切換僅比較手機外觀；LINE Notify 已停止服務。",
      ]));
      head.appendChild(copy);
      head.appendChild(renderChannelSwitch(ctx));
      wrap.appendChild(head);

      var grid = ctx.el("div", { className: "notify-grid" + (ctx.view === "phone" ? " is-phone" : "") });
      if (ctx.view !== "phone") grid.appendChild(renderForm(ctx));
      grid.appendChild(renderPhone(ctx));
      grid.appendChild(renderLog(ctx));
      wrap.appendChild(grid);
      app.appendChild(wrap);
      root.appendChild(app);
    }

    function renderChannelSwitch(ctx) {
      var group = ctx.el("div", { className: "notify-channel", role: "group", "aria-label": "手機通道外觀" });
      ["telegram", "discord"].forEach(function (channel) {
        var control = button(ctx, channelLabel(channel), ctx.state.channel === channel);
        control.addEventListener("click", function () {
          ctx.state.channel = channel;
          ctx.save();
          ctx.render();
        });
        group.appendChild(control);
      });
      return group;
    }

    function renderForm(ctx) {
      var panel = ctx.el("section", { className: "notify-panel" });
      panel.appendChild(ctx.el("h2", {}, ["顧客表單"]));
      panel.appendChild(ctx.el("p", { className: "notify-muted" }, [
        ctx.scenario === "no_phone" ? "這組欄位不收電話，只留下姓名與需求。" : "這組欄位會附上電話，方便店家必要時回覆。",
      ]));
      var sources = ctx.el("div", { className: "notify-source", role: "group", "aria-label": "表單來源" });
      [
        { id: "order", label: "訂便當" },
        { id: "contact", label: "聯絡我們" },
      ].forEach(function (source) {
        var control = button(ctx, source.label, ctx.state.source === source.id);
        control.addEventListener("click", function () {
          ctx.state.source = source.id;
          ctx.state.draft.detail = source.id === "order"
            ? "招牌便當 2 份，其中 1 份飯少。"
            : "想詢問下週五 18 人會議餐盒。";
          ctx.save();
          ctx.render();
        });
        sources.appendChild(control);
      });
      panel.appendChild(sources);

      var form = ctx.el("form");
      var name = field(ctx, form, "name", "姓名", "text", ctx.state.draft.name);
      var phone = null;
      if (ctx.scenario !== "no_phone") {
        phone = field(ctx, form, "phone", "電話", "tel", ctx.state.draft.phone);
      }
      var detail = textArea(ctx, form, "detail", ctx.state.source === "order" ? "餐點與備註" : "詢問內容", ctx.state.draft.detail);
      var submit = ctx.el("button", { type: "submit", className: "notify-btn notify-btn-primary" }, ["送出並模擬推播"]);
      form.appendChild(submit);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var values = {
          name: name.value,
          phone: phone ? phone.value : "",
          detail: detail.value,
        };
        var rules = { name: { required: true }, detail: { required: true } };
        if (phone) rules.phone = { required: true, phone: true };
        var validation = ctx.validate(values, rules);
        form.querySelectorAll(".notify-error").forEach(function (slot) { slot.textContent = ""; });
        if (!validation.ok) {
          validation.errors.forEach(function (error) {
            var slot = form.querySelector('[data-error="' + error.name + '"]');
            if (slot) slot.textContent = error.message;
          });
          form.elements[validation.errors[0].name].focus();
          return;
        }
        ctx.state.draft = values;
        var failed = ctx.scenario === "delivery_fail";
        var item = makeSubmission(ctx.state, values, failed);
        ctx.markTour("fields");
        ctx.markTour(ctx.state.source === "contact" ? "contact" : "order");
        ctx.save();
        if (failed) {
          ctx.toast("模擬通道暫時失敗，請到配送紀錄重試。");
        } else {
          notifyPhone(ctx, channelLabel(item.channel) + " 收到 1 則新需求");
          ctx.toast("已產生手機通知示意。");
        }
        ctx.render();
      });
      panel.appendChild(form);
      return panel;
    }

    function field(ctx, form, name, label, type, value) {
      var wrap = ctx.el("div", { className: "notify-field" });
      wrap.appendChild(ctx.el("label", { for: "notify-" + name }, [label]));
      var input = ctx.el("input", {
        id: "notify-" + name,
        name: name,
        type: type,
        value: value || "",
        autocomplete: name === "phone" ? "tel" : "name",
      });
      wrap.appendChild(input);
      wrap.appendChild(ctx.el("div", { className: "notify-error", "data-error": name }));
      form.appendChild(wrap);
      return input;
    }

    function textArea(ctx, form, name, label, value) {
      var wrap = ctx.el("div", { className: "notify-field" });
      wrap.appendChild(ctx.el("label", { for: "notify-" + name }, [label]));
      var input = ctx.el("textarea", { id: "notify-" + name, name: name, rows: "4" }, [value || ""]);
      wrap.appendChild(input);
      wrap.appendChild(ctx.el("div", { className: "notify-error", "data-error": name }));
      form.appendChild(wrap);
      return input;
    }

    function latestDelivered(state) {
      for (var i = 0; i < state.submissions.length; i++) {
        if (state.submissions[i].status === "delivered") return state.submissions[i];
      }
      return null;
    }

    function renderPhone(ctx) {
      var panel = ctx.el("section", { className: "notify-panel" });
      panel.appendChild(ctx.el("h2", {}, [channelLabel(ctx.state.channel) + " 手機預覽"]));
      var phone = ctx.el("div", {
        className: "notify-phone" + (ctx.state.channel === "discord" ? " is-discord" : ""),
      });
      var latest = latestDelivered(ctx.state);
      var lock = ctx.el("div", { className: "notify-lock" });
      lock.appendChild(ctx.el("span", { className: "notify-time" }, ["12:08"]));
      var banner = ctx.el("div", {
        className: "notify-banner" + (latest ? " nb-stage" : ""),
      });
      if (latest && document.body && document.body.getAttribute("data-brand") === "noon-bento") {
        banner.appendChild(ctx.el("div", { className: "nb-ripple", "aria-hidden": "true" }));
      }
      banner.appendChild(ctx.el("small", {}, [channelLabel(ctx.state.channel) + "・午刻即時通知"]));
      banner.appendChild(ctx.el("strong", {}, [latest ? sourceLabel(latest.source) + "有新需求" : "等待新的表單"]));
      banner.appendChild(ctx.el("span", {}, [latest ? latest.name + "・" + latest.detail : "送出左側表單後，這裡會出現摘要。"]));
      lock.appendChild(banner);
      phone.appendChild(lock);
      var chat = ctx.el("div", { className: "notify-chat" });
      chat.appendChild(ctx.el("div", { className: "notify-chat-head" }, ["午刻便當・通知串"]));
      if (!latest) {
        chat.appendChild(ctx.el("p", { className: "notify-muted" }, ["目前沒有成功送達的訊息。"]));
      } else {
        var message = ctx.el("article", { className: "notify-message" });
        message.appendChild(ctx.el("strong", {}, [sourceLabel(latest.source) + "｜" + latest.name]));
        message.appendChild(ctx.el("p", {}, [latest.detail]));
        message.appendChild(ctx.el("small", {}, [
          latest.phone ? "電話：" + latest.phone + "・" + latest.time : "未收電話・" + latest.time,
        ]));
        chat.appendChild(message);
      }
      phone.appendChild(chat);
      panel.appendChild(phone);
      return panel;
    }

    function renderLog(ctx) {
      var panel = ctx.el("section", { className: "notify-panel" });
      panel.appendChild(ctx.el("h2", {}, ["配送紀錄"]));
      if (!ctx.state.submissions.length) {
        panel.appendChild(ctx.el("p", { className: "notify-muted" }, ["尚無紀錄。送出表單即可建立本機假資料。"]));
        return panel;
      }
      var list = ctx.el("ol", { className: "notify-log" });
      ctx.state.submissions.forEach(function (item) {
        var row = ctx.el("li");
        row.appendChild(ctx.el("span", {
          className: "notify-status" + (item.status === "failed" ? " is-fail" : ""),
        }, [item.status === "failed" ? "失敗" : "已送達"]));
        var body = ctx.el("div");
        body.appendChild(ctx.el("strong", {}, [sourceLabel(item.source) + "・" + item.name]));
        body.appendChild(ctx.el("div", { className: "notify-muted" }, [
          channelLabel(item.channel) + "・" + item.time + (item.phone ? "・有電話" : "・無電話"),
        ]));
        if (item.status === "failed") {
          var retry = ctx.el("button", { type: "button", className: "notify-btn" }, ["重試配送"]);
          retry.addEventListener("click", function () {
            item.status = "delivered";
            item.channel = ctx.state.channel;
            ctx.state.pendingRetryId = "";
            ctx.markTour("retry");
            ctx.save();
            notifyPhone(ctx, channelLabel(item.channel) + " 重試成功");
            ctx.toast("重試成功，手機預覽已更新。");
            ctx.render();
          });
          body.appendChild(retry);
        }
        row.appendChild(body);
        list.appendChild(row);
      });
      panel.appendChild(list);
      return panel;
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
