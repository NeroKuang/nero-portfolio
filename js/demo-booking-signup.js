(function (global) {
  "use strict";

  var TIMES = ["11:30", "17:30"];

  function addDays(day, offset) {
    var d = new Date(day + "T12:00:00");
    d.setDate(d.getDate() + offset);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function seedSessions(today) {
    var sessions = [];
    for (var i = 1; i <= 14; i++) {
      for (var j = 0; j < TIMES.length; j++) {
        var capacity = j === 0 ? 6 : 8;
        var booked = (i + j) % 4;
        if (i === 1 && j === 0) booked = 4;
        if (i === 2 && j === 1) {
          capacity = 4;
          booked = 4;
        }
        sessions.push({
          id: "S" + i + "-" + j,
          date: addDays(today, i),
          time: TIMES[j],
          capacity: capacity,
          booked: booked,
        });
      }
    }
    return sessions;
  }

  function sessionById(state, id) {
    for (var i = 0; i < state.sessions.length; i++) {
      if (state.sessions[i].id === id) return state.sessions[i];
    }
    return null;
  }

  function bookingByCode(state, code) {
    var target = String(code || "").trim().toUpperCase();
    for (var i = 0; i < state.bookings.length; i++) {
      if (state.bookings[i].code === target) return state.bookings[i];
    }
    return null;
  }

  function seatsLeft(session) {
    return Math.max(0, session.capacity - session.booked);
  }

  function createBooking(state, input) {
    var session = sessionById(state, input.sessionId);
    var party = Number(input.party);
    if (!session) return { ok: false, error: "找不到場次。" };
    if (!Number.isInteger(party) || party < 1 || party > 6) {
      return { ok: false, error: "人數需為 1 到 6 位。" };
    }
    if (party > seatsLeft(session)) return { ok: false, error: "剩餘席次不足。" };
    var code = "COAST-" + String(Date.now()).slice(-6);
    var booking = {
      code: code,
      sessionId: session.id,
      date: session.date,
      time: session.time,
      party: party,
      name: String(input.name || "").trim(),
      email: String(input.email || "").trim(),
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    session.booked += party;
    state.bookings.unshift(booking);
    return { ok: true, booking: booking, filled: seatsLeft(session) === 0 };
  }

  function cancelBooking(state, code) {
    var booking = bookingByCode(state, code);
    if (!booking) return { ok: false, error: "找不到預約。" };
    if (booking.status === "cancelled") return { ok: false, error: "這筆預約已取消。" };
    var session = sessionById(state, booking.sessionId);
    if (session) session.booked = Math.max(0, session.booked - booking.party);
    booking.status = "cancelled";
    booking.cancelledAt = new Date().toISOString();
    return { ok: true, booking: booking };
  }

  function calendarText(booking) {
    var start = booking.date.replace(/-/g, "") + "T" + booking.time.replace(":", "") + "00";
    var endHour = String(Number(booking.time.slice(0, 2)) + 2).padStart(2, "0");
    var end = booking.date.replace(/-/g, "") + "T" + endHour + booking.time.slice(3, 5) + "00";
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Nero Demo//沿岸小聚//ZH-TW",
      "BEGIN:VEVENT",
      "UID:" + booking.code + "@local.demo",
      "DTSTART:" + start,
      "DTEND:" + end,
      "SUMMARY:沿岸小聚・季節餐桌",
      "DESCRIPTION:預約代碼 " + booking.code + "（瀏覽器示意）",
      "LOCATION:海邊小屋（虛構地點）",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
  }

  global.NeroDemos = global.NeroDemos || {};
  global.NeroDemos["booking-signup"] = {
    seedSessions: seedSessions,
    sessionById: sessionById,
    bookingByCode: bookingByCode,
    seatsLeft: seatsLeft,
    createBooking: createBooking,
    cancelBooking: cancelBooking,
    calendarText: calendarText,
  };

  function factory(today) {
    return {
      sessions: seedSessions(today),
      bookings: [],
      draft: { date: addDays(today, 1), sessionId: "S1-0", party: 2, name: "", email: "" },
      lookupCode: "",
    };
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    var Logic = global.NeroDemos["booking-signup"];
    if (!Kit || !global.document || !document.querySelector("[data-demo-root]")) return;

    var routes = [
      { name: "home", path: "/" },
      { name: "book", path: "/book" },
      { name: "confirm", path: "/confirm" },
      { name: "success", path: "/success/:code" },
      { name: "lookup", path: "/lookup" },
      { name: "host", path: "/host" },
      { name: "hostRoster", path: "/host/roster/:sessionId" },
    ];

    Kit.boot({
      slug: "booking-signup",
      brand: "沿岸小聚",
      stateVersion: 1,
      views: [
        { id: "customer", label: "訪客面" },
        { id: "host", label: "主辦面" },
      ],
      badgeViewId: "host",
      routes: routes,
      factory: factory,
      tourRequired: ["booked", "fill2", "host", "cancel"],
      render: function (ctx) {
        var root = document.querySelector("[data-demo-root]");
        while (root.firstChild) root.removeChild(root.firstChild);
        if (ctx.view === "host" || ctx.route.name === "host" || ctx.route.name === "hostRoster") {
          renderHost(ctx, root);
        } else {
          renderCustomer(ctx, root);
        }
      },
    });

    function button(ctx, label, primary) {
      return ctx.el("button", {
        type: "button",
        className: "booking-btn" + (primary ? " booking-btn-primary" : ""),
      }, [label]);
    }

    function notifyHost(ctx, message) {
      ctx.notifyMerchant(message);
      var buttons = document.querySelectorAll(".dk-toast-host .dk-toast button");
      var action = buttons.length ? buttons[buttons.length - 1] : null;
      if (!action) return;
      var replacement = document.createElement("button");
      replacement.type = "button";
      replacement.textContent = "開啟主辦面";
      replacement.addEventListener("click", function () {
        var toast = replacement.parentNode;
        if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
        ctx.state.merchantBadge = 0;
        ctx.state.view = "host";
        ctx.save();
        ctx.go("host");
      });
      action.parentNode.replaceChild(replacement, action);
    }

    function shell(ctx, root, host) {
      var app = ctx.el("div", { className: "booking-app" + (host ? " booking-host" : "") });
      var wrap = ctx.el("div", { className: "booking-wrap" });
      app.appendChild(wrap);
      root.appendChild(app);
      return wrap;
    }

    function renderCustomer(ctx, root) {
      var wrap = shell(ctx, root, false);
      if (ctx.route.name === "book") renderBook(ctx, wrap);
      else if (ctx.route.name === "confirm") renderConfirm(ctx, wrap);
      else if (ctx.route.name === "success") renderSuccess(ctx, wrap);
      else if (ctx.route.name === "lookup") renderLookup(ctx, wrap);
      else renderHome(ctx, wrap);
    }

    function renderHome(ctx, wrap) {
      var hero = ctx.el("section", { className: "booking-hero" });
      var copy = ctx.el("div", { className: "booking-hero-copy" });
      copy.appendChild(ctx.el("p", { className: "booking-kicker" }, ["沿岸小聚・夏末場"]));
      copy.appendChild(ctx.el("h1", { "data-view-title": "" }, ["把一個傍晚，留給海風與餐桌"]));
      copy.appendChild(ctx.el("p", { className: "booking-lead" }, [
        "兩小時的季節餐桌，六到八人一席。選日期、場次與人數，就能完成瀏覽器內的預約示意。",
      ]));
      var actions = ctx.el("div", { className: "booking-actions" });
      var book = button(ctx, "選擇場次", true);
      book.addEventListener("click", function () { ctx.go("book"); });
      var lookup = button(ctx, "查詢或取消預約", false);
      lookup.addEventListener("click", function () { ctx.go("lookup"); });
      actions.appendChild(book);
      actions.appendChild(lookup);
      copy.appendChild(actions);
      hero.appendChild(copy);
      var art = ctx.el("div", { className: "booking-hero-art", "aria-label": "海岸夕陽的抽象色塊插畫" });
      art.appendChild(ctx.el("span", {}, ["本頁是互動示意，不會寄出 Email，也不會連到真實訂位系統。"]));
      hero.appendChild(art);
      wrap.appendChild(hero);
      var info = ctx.el("section", { className: "booking-panel" });
      info.appendChild(ctx.el("h2", {}, ["一桌只留少量席次"]));
      info.appendChild(ctx.el("p", { className: "booking-lead" }, [
        "日期會依今天往後排 14 天；滿席場次會直接停用。取消後，席次會立即回到場次中。",
      ]));
      wrap.appendChild(info);
    }

    function distinctDates(sessions) {
      var out = [];
      sessions.forEach(function (session) {
        if (out.indexOf(session.date) < 0) out.push(session.date);
      });
      return out;
    }

    function renderBook(ctx, wrap) {
      wrap.appendChild(ctx.el("p", { className: "booking-step" }, ["步驟 1／2"]));
      wrap.appendChild(ctx.el("h1", { className: "booking-title", "data-view-title": "" }, ["選擇日期與場次"]));
      var panel = ctx.el("section", { className: "booking-panel" });
      panel.appendChild(ctx.el("h2", {}, ["日期"]));
      var dates = ctx.el("div", { className: "booking-dates" });
      distinctDates(ctx.state.sessions).forEach(function (date) {
        var b = ctx.el("button", {
          type: "button",
          className: "booking-choice" + (ctx.state.draft.date === date ? " is-selected" : ""),
          "aria-pressed": ctx.state.draft.date === date ? "true" : "false",
        }, [date]);
        b.addEventListener("click", function () {
          ctx.state.draft.date = date;
          var available = ctx.state.sessions.filter(function (s) {
            return s.date === date && Logic.seatsLeft(s) > 0;
          });
          ctx.state.draft.sessionId = available.length ? available[0].id : "";
          ctx.save();
          ctx.render();
        });
        dates.appendChild(b);
      });
      panel.appendChild(dates);
      panel.appendChild(ctx.el("h2", {}, ["場次"]));
      var sessions = ctx.el("div", { className: "booking-sessions" });
      ctx.state.sessions.filter(function (s) {
        return s.date === ctx.state.draft.date;
      }).forEach(function (session) {
        var left = Logic.seatsLeft(session);
        var selected = ctx.state.draft.sessionId === session.id;
        var b = ctx.el("button", {
          type: "button",
          className: "booking-choice" + (selected ? " is-selected" : ""),
          "aria-pressed": selected ? "true" : "false",
          disabled: left === 0,
        }, [session.time + "・" + (left ? "剩 " + left + " 位" : "已滿席")]);
        b.addEventListener("click", function () {
          ctx.state.draft.sessionId = session.id;
          ctx.save();
          ctx.render();
        });
        sessions.appendChild(b);
      });
      panel.appendChild(sessions);

      var form = ctx.el("form");
      var selectedSession = Logic.sessionById(ctx.state, ctx.state.draft.sessionId);
      var max = selectedSession ? Math.min(6, Logic.seatsLeft(selectedSession)) : 1;
      addField("party", "參加人數", "number", String(ctx.state.draft.party || 2), { min: "1", max: String(max) });
      addField("name", "預約姓名", "text", ctx.state.draft.name, { autocomplete: "name" });
      addField("email", "Email（僅示意，不會寄信）", "email", ctx.state.draft.email, { autocomplete: "email" });
      function addField(name, label, type, value, attrs) {
        var field = ctx.el("div", { className: "booking-field" });
        field.appendChild(ctx.el("label", { for: "booking-" + name }, [label]));
        var base = { id: "booking-" + name, name: name, type: type, value: value, required: true };
        Object.keys(attrs || {}).forEach(function (key) { base[key] = attrs[key]; });
        var input = ctx.el("input", base);
        form[name] = input;
        field.appendChild(input);
        field.appendChild(ctx.el("div", { className: "booking-error", "data-error": name }));
        form.appendChild(field);
      }
      var submit = ctx.el("button", { type: "submit", className: "booking-btn booking-btn-primary" }, ["檢查預約內容"]);
      form.appendChild(submit);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var values = { party: form.party.value, name: form.name.value, email: form.email.value };
        var validation = ctx.validate(values, {
          party: { required: true, intRange: [1, max] },
          name: { required: true },
          email: { required: true, email: true },
        });
        ["party", "name", "email"].forEach(function (name) {
          var slot = form.querySelector('[data-error="' + name + '"]');
          slot.textContent = "";
        });
        if (!selectedSession) {
          ctx.toast("請先選擇仍有席次的場次。");
          return;
        }
        if (!validation.ok) {
          validation.errors.forEach(function (error) {
            form.querySelector('[data-error="' + error.name + '"]').textContent = error.message;
          });
          form[validation.errors[0].name].focus();
          return;
        }
        ctx.state.draft.party = Number(values.party);
        ctx.state.draft.name = values.name.trim();
        ctx.state.draft.email = values.email.trim();
        ctx.save();
        ctx.go("confirm");
      });
      panel.appendChild(form);
      wrap.appendChild(panel);
    }

    function renderConfirm(ctx, wrap) {
      var session = Logic.sessionById(ctx.state, ctx.state.draft.sessionId);
      wrap.appendChild(ctx.el("p", { className: "booking-step" }, ["步驟 2／2"]));
      wrap.appendChild(ctx.el("h1", { className: "booking-title", "data-view-title": "" }, ["確認預約"]));
      var panel = ctx.el("section", { className: "booking-panel" });
      if (!session || !ctx.state.draft.name) {
        panel.appendChild(ctx.el("p", {}, ["預約資料不完整，請重新選擇。"]));
        var restart = button(ctx, "重新選擇", true);
        restart.addEventListener("click", function () { ctx.go("book"); });
        panel.appendChild(restart);
        wrap.appendChild(panel);
        return;
      }
      var summary = ctx.el("div", { className: "booking-summary" });
      [
        ["日期", session.date],
        ["場次", session.time],
        ["人數", ctx.state.draft.party + " 位"],
        ["姓名", ctx.state.draft.name],
      ].forEach(function (row) {
        var box = ctx.el("div");
        box.appendChild(ctx.el("strong", {}, [row[0]]));
        box.appendChild(ctx.el("p", {}, [row[1]]));
        summary.appendChild(box);
      });
      panel.appendChild(summary);
      panel.appendChild(ctx.el("p", { className: "booking-muted" }, [
        "送出只會建立本機示意預約，不會寄 Email、收款或通知真實主辦人。",
      ]));
      var actions = ctx.el("div", { className: "booking-actions" });
      var back = button(ctx, "返回修改", false);
      back.addEventListener("click", function () { ctx.go("book"); });
      var confirm = button(ctx, "送出示意預約", true);
      confirm.addEventListener("click", function () {
        var result = Logic.createBooking(ctx.state, ctx.state.draft);
        if (!result.ok) {
          ctx.toast(result.error);
          ctx.go("book");
          return;
        }
        ctx.markTour("booked");
        if (result.filled && result.booking.party === 2) ctx.markTour("fill2");
        ctx.save();
        notifyHost(ctx, "主辦面收到 1 筆新預約・去看看");
        ctx.go("success", { code: result.booking.code });
      });
      actions.appendChild(back);
      actions.appendChild(confirm);
      panel.appendChild(actions);
      wrap.appendChild(panel);
    }

    function downloadCalendar(booking) {
      var blob = new Blob([Logic.calendarText(booking)], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "coast-gathering-" + booking.code + ".ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 0);
    }

    function renderSuccess(ctx, wrap) {
      var booking = Logic.bookingByCode(ctx.state, ctx.route.params.code);
      var panel = ctx.el("section", { className: "booking-panel" });
      panel.appendChild(ctx.el("h1", { className: "booking-title", "data-view-title": "" }, ["預約完成"]));
      if (!booking) {
        panel.appendChild(ctx.el("p", {}, ["找不到這筆預約。"]));
        wrap.appendChild(panel);
        return;
      }
      panel.appendChild(ctx.el("p", {}, ["請記下預約代碼："]));
      panel.appendChild(ctx.el("strong", { className: "booking-code" }, [booking.code]));
      panel.appendChild(ctx.el("p", { className: "booking-lead" }, [
        booking.date + " " + booking.time + "・" + booking.party + " 位・" + booking.name,
      ]));
      var actions = ctx.el("div", { className: "booking-actions" });
      var calendar = button(ctx, "下載行事曆 .ics", true);
      calendar.addEventListener("click", function () { downloadCalendar(booking); });
      var lookup = button(ctx, "查詢或取消", false);
      lookup.addEventListener("click", function () {
        ctx.state.lookupCode = booking.code;
        ctx.save();
        ctx.go("lookup");
      });
      actions.appendChild(calendar);
      actions.appendChild(lookup);
      panel.appendChild(actions);
      wrap.appendChild(panel);
    }

    function renderLookup(ctx, wrap) {
      wrap.appendChild(ctx.el("h1", { className: "booking-title", "data-view-title": "" }, ["查詢預約"]));
      var panel = ctx.el("section", { className: "booking-panel" });
      var form = ctx.el("form", { className: "booking-inline" });
      var input = ctx.el("input", {
        type: "text",
        value: ctx.state.lookupCode || "",
        placeholder: "例如 COAST-123456",
        "aria-label": "預約代碼",
      });
      var find = ctx.el("button", { type: "submit", className: "booking-btn booking-btn-primary" }, ["查詢"]);
      form.appendChild(input);
      form.appendChild(find);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        ctx.state.lookupCode = input.value.trim().toUpperCase();
        ctx.save();
        ctx.render();
      });
      panel.appendChild(form);
      var booking = Logic.bookingByCode(ctx.state, ctx.state.lookupCode);
      if (ctx.state.lookupCode && !booking) panel.appendChild(ctx.el("p", {}, ["找不到這個預約代碼。"]));
      if (booking) {
        panel.appendChild(ctx.el("h2", {}, [booking.code]));
        panel.appendChild(ctx.el("p", {}, [
          booking.date + " " + booking.time + "・" + booking.party + " 位・" +
          (booking.status === "cancelled" ? "已取消" : "預約成立"),
        ]));
        if (booking.status !== "cancelled") {
          var cancel = ctx.el("button", { type: "button", className: "booking-btn booking-btn-danger" }, ["取消預約並釋出席次"]);
          cancel.addEventListener("click", function () {
            var result = Logic.cancelBooking(ctx.state, booking.code);
            if (!result.ok) {
              ctx.toast(result.error);
              return;
            }
            ctx.markTour("cancel");
            ctx.save();
            ctx.toast("預約已取消，席次已恢復。");
            ctx.render();
          });
          panel.appendChild(cancel);
        }
      }
      wrap.appendChild(panel);
    }

    function renderHost(ctx, root) {
      var wrap = shell(ctx, root, true);
      ctx.markTour("host");
      wrap.appendChild(ctx.el("p", { className: "booking-kicker" }, ["沿岸小聚・主辦面"]));
      wrap.appendChild(ctx.el("h1", { className: "booking-title", "data-view-title": "" }, ["場次與名單"]));
      if (ctx.route.name === "hostRoster") {
        renderRoster(ctx, wrap);
        return;
      }
      var panel = ctx.el("section", { className: "booking-panel" });
      var roster = ctx.el("div", { className: "booking-roster" });
      ctx.state.sessions.forEach(function (session) {
        var row = ctx.el("div", { className: "booking-roster-row" });
        row.appendChild(ctx.el("strong", {}, [session.date + "・" + session.time]));
        var meter = ctx.el("div");
        meter.appendChild(ctx.el("div", { className: "booking-capacity" }, [
          ctx.el("span", { style: "width:" + Math.round(session.booked / session.capacity * 100) + "%" }),
        ]));
        meter.appendChild(ctx.el("small", { className: "booking-muted" }, [
          session.booked + "／" + session.capacity + " 位",
        ]));
        row.appendChild(meter);
        var open = button(ctx, "看名單", false);
        open.addEventListener("click", function () {
          ctx.go("hostRoster", { sessionId: session.id });
        });
        row.appendChild(open);
        roster.appendChild(row);
      });
      panel.appendChild(roster);
      wrap.appendChild(panel);
    }

    function renderRoster(ctx, wrap) {
      var session = Logic.sessionById(ctx.state, ctx.route.params.sessionId);
      var panel = ctx.el("section", { className: "booking-panel" });
      if (!session) {
        panel.appendChild(ctx.el("p", {}, ["找不到場次。"]));
      } else {
        panel.appendChild(ctx.el("h2", {}, [session.date + "・" + session.time]));
        panel.appendChild(ctx.el("p", {}, [session.booked + "／" + session.capacity + " 位"]));
        var active = ctx.state.bookings.filter(function (booking) {
          return booking.sessionId === session.id && booking.status === "confirmed";
        });
        var seeded = Math.max(0, session.booked - active.reduce(function (sum, booking) {
          return sum + booking.party;
        }, 0));
        if (seeded) panel.appendChild(ctx.el("p", { className: "booking-muted" }, ["既有示意名單 " + seeded + " 位（資料隱藏）"]));
        if (!active.length) panel.appendChild(ctx.el("p", {}, ["本輪尚無新增預約。"]));
        active.forEach(function (booking) {
          panel.appendChild(ctx.el("p", {}, [
            booking.name + "・" + booking.party + " 位・" + booking.code + "・Email 僅本機示意",
          ]));
        });
      }
      var back = button(ctx, "回所有場次", false);
      back.addEventListener("click", function () { ctx.go("host"); });
      panel.appendChild(back);
      wrap.appendChild(panel);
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
