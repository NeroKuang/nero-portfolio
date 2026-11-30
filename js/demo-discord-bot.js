(function (global) {
  "use strict";

  var MEMBER_COMMANDS = [
    { name: "/hours", help: "查看工作室營業時間" },
    { name: "/status", help: "查看目前服務狀態" },
    { name: "/faq", help: "查看常見問題" },
    { name: "/help", help: "列出可用指令" },
  ];
  var ADMIN_COMMANDS = [
    { name: "/sethours", help: "更新營業時間，例如 /sethours 週二至週六 10:00–18:00" },
    { name: "/announce", help: "發布公告，例如 /announce 明日提早打烊" },
    { name: "/maintenance", help: "切換維護模式" },
  ];

  function factory() {
    return {
      channel: "bot-指令",
      hours: "週二至週六 10:00–18:00",
      maintenance: false,
      messages: [
        {
          id: "welcome",
          author: "北窗小幫手",
          bot: true,
          text: "我只處理工作室時間、狀態與 FAQ。輸入 / 可開啟指令選單。",
          time: "09:30",
        },
      ],
    };
  }

  function timeNow() {
    return new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" });
  }

  function pushMessage(state, author, text, bot) {
    state.messages.push({
      id: "M" + Date.now() + "-" + state.messages.length,
      author: author,
      bot: bot,
      text: text,
      time: timeNow(),
    });
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    if (!Kit || !global.document || !document.querySelector("[data-demo-root]")) return;

    var routes = [
      { name: "home", path: "/" },
      { name: "admin", path: "/admin" },
    ];

    Kit.boot({
      slug: "discord-bot",
      brand: "北窗工作室",
      stateVersion: 1,
      views: [
        { id: "member", label: "成員" },
        { id: "admin", label: "管理員" },
      ],
      scenarios: [
        { id: "default", label: "情境：正常回覆" },
        { id: "cooldown", label: "情境：冷卻限制" },
        { id: "maintenance", label: "情境：維護模式" },
      ],
      routes: routes,
      factory: factory,
      tourRequired: ["hours", "faq", "adminset", "ignore"],
      render: function (ctx) {
        var root = document.querySelector("[data-demo-root]");
        while (root.firstChild) root.removeChild(root.firstChild);
        renderChat(ctx, root);
      },
    });

    function isAdmin(ctx) {
      return ctx.view === "admin" || ctx.route.name === "admin";
    }

    function commandsFor(ctx) {
      return isAdmin(ctx) ? MEMBER_COMMANDS.concat(ADMIN_COMMANDS) : MEMBER_COMMANDS;
    }

    function renderChat(ctx, root) {
      var app = ctx.el("div", { className: "bot-app" });
      var shell = ctx.el("div", { className: "bot-shell" });
      var windowBox = ctx.el("div", { className: "bot-window" });
      windowBox.appendChild(renderChannels(ctx));
      windowBox.appendChild(renderMain(ctx));
      windowBox.appendChild(renderMembers(ctx));
      shell.appendChild(windowBox);
      app.appendChild(shell);
      root.appendChild(app);
    }

    function renderChannels(ctx) {
      var side = ctx.el("aside", { className: "bot-channels", "aria-label": "頻道與快捷指令" });
      side.appendChild(ctx.el("h1", { className: "bot-brand", "data-view-title": "" }, ["北窗工作室"]));
      side.appendChild(ctx.el("p", { className: "bot-section-label" }, ["文字頻道"]));
      ["公告", "聊天", "bot-指令"].forEach(function (channel) {
        var control = ctx.el("button", {
          type: "button",
          className: "bot-channel" + (ctx.state.channel === channel ? " is-active" : ""),
          "aria-pressed": ctx.state.channel === channel ? "true" : "false",
        }, [channel]);
        control.addEventListener("click", function () {
          ctx.state.channel = channel;
          ctx.save();
          ctx.render();
        });
        side.appendChild(control);
      });
      side.appendChild(ctx.el("p", { className: "bot-section-label" }, [isAdmin(ctx) ? "管理快捷" : "常用指令"]));
      var commandList = ctx.el("div", { className: "bot-command-list" });
      commandsFor(ctx).forEach(function (command) {
        var control = ctx.el("button", { type: "button", className: "bot-command" }, [command.name]);
        control.addEventListener("click", function () {
          var input = document.querySelector(".bot-input");
          if (input) {
            input.value = command.name + (command.name === "/sethours" ? " 週二至週六 10:00–18:00" : "");
            input.focus();
          }
        });
        commandList.appendChild(control);
      });
      side.appendChild(commandList);
      side.appendChild(ctx.el("p", { className: "bot-note" }, [
        "Bot 只在 #bot-指令 回覆。未知指令、錯誤頻道、冷卻與維護模式都有固定處理。",
      ]));
      return side;
    }

    function renderMain(ctx) {
      var main = ctx.el("section", { className: "bot-main" });
      var topic = ctx.el("header", { className: "bot-topic" });
      topic.appendChild(ctx.el("strong", {}, [ctx.state.channel]));
      topic.appendChild(ctx.el("span", {}, [
        ctx.state.channel === "bot-指令" ? "查詢北窗工作室資訊" : "一般成員交流區",
      ]));
      main.appendChild(topic);
      var messages = ctx.el("div", { className: "bot-messages", "aria-live": "polite" });
      ctx.state.messages.forEach(function (message) {
        var article = ctx.el("article", { className: "bot-message" });
        article.appendChild(ctx.el("span", {
          className: "bot-avatar" + (message.bot ? "" : " is-user"),
          "aria-hidden": "true",
        }, [message.bot ? "北" : "你"]));
        var body = ctx.el("div");
        var head = ctx.el("div", { className: "bot-message-head" });
        head.appendChild(ctx.el("strong", {}, [message.author]));
        if (message.bot) head.appendChild(ctx.el("span", { className: "bot-tag" }, ["APP"]));
        head.appendChild(ctx.el("time", {}, [message.time]));
        body.appendChild(head);
        body.appendChild(ctx.el("p", {}, [message.text]));
        article.appendChild(body);
        messages.appendChild(article);
      });
      main.appendChild(messages);
      main.appendChild(renderComposer(ctx));
      return main;
    }

    function renderComposer(ctx) {
      var composer = ctx.el("form", { className: "bot-composer" });
      var slash = ctx.el("div", { className: "bot-slash", role: "listbox", hidden: true });
      var row = ctx.el("div", { className: "bot-input-row" });
      var input = ctx.el("input", {
        className: "bot-input",
        name: "message",
        autocomplete: "off",
        placeholder: "傳訊息到 #" + ctx.state.channel + "，輸入 / 開啟選單",
        "aria-label": "訊息或指令",
        "aria-expanded": "false",
      });
      var send = ctx.el("button", { type: "submit", className: "bot-send" }, ["送出"]);
      row.appendChild(input);
      row.appendChild(send);
      composer.appendChild(slash);
      composer.appendChild(row);

      function updateSlashMenu() {
        while (slash.firstChild) slash.removeChild(slash.firstChild);
        var query = input.value.trim().toLowerCase();
        var matches = query.charAt(0) === "/" ? commandsFor(ctx).filter(function (command) {
          return command.name.indexOf(query.split(" ")[0]) === 0;
        }) : [];
        matches.forEach(function (command) {
          var option = ctx.el("button", { type: "button", className: "bot-slash-option", role: "option" });
          option.appendChild(ctx.el("strong", {}, [command.name]));
          option.appendChild(ctx.el("small", {}, [command.help]));
          option.addEventListener("click", function () {
            input.value = command.name + (command.name === "/sethours" ? " " : "");
            slash.hidden = true;
            input.setAttribute("aria-expanded", "false");
            input.focus();
          });
          slash.appendChild(option);
        });
        slash.hidden = matches.length === 0;
        input.setAttribute("aria-expanded", matches.length ? "true" : "false");
      }

      input.addEventListener("input", updateSlashMenu);
      input.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          slash.hidden = true;
          input.setAttribute("aria-expanded", "false");
        }
      });
      composer.addEventListener("submit", function (event) {
        event.preventDefault();
        var value = input.value.trim();
        if (!value) return;
        handleCommand(ctx, value);
      });
      return composer;
    }

    function handleCommand(ctx, value) {
      pushMessage(ctx.state, isAdmin(ctx) ? "北窗管理員" : "工作室成員", value, false);
      var pieces = value.split(/\s+/);
      var command = pieces[0].toLowerCase();
      var args = value.slice(pieces[0].length).trim();

      if (ctx.state.channel !== "bot-指令") {
        pushMessage(ctx.state, "北窗小幫手", "這裡不執行指令。請到 #bot-指令 再試一次。", true);
        ctx.markTour("ignore");
        finishCommand(ctx);
        return;
      }
      if (ctx.scenario === "cooldown" && command !== "/help") {
        pushMessage(ctx.state, "北窗小幫手", "操作太快了，請稍候 10 秒再試。這次指令未執行。", true);
        finishCommand(ctx);
        return;
      }
      var maintenance = ctx.scenario === "maintenance" || ctx.state.maintenance;
      if (maintenance && command !== "/status" && command !== "/help" && command !== "/maintenance") {
        pushMessage(ctx.state, "北窗小幫手", "目前為維護模式，只開放 /status 與 /help。", true);
        finishCommand(ctx);
        return;
      }

      if (command === "/hours") {
        pushMessage(ctx.state, "北窗小幫手", "工作室時間：" + ctx.state.hours + "。國定假日另行公告。", true);
        ctx.markTour("hours");
      } else if (command === "/status") {
        pushMessage(ctx.state, "北窗小幫手", maintenance ? "目前維護中，僅保留狀態查詢。" : "服務正常，工作室可接受新的設計詢問。", true);
      } else if (command === "/faq") {
        pushMessage(ctx.state, "北窗小幫手", "常見問題：初談約 30 分鐘；提案前會先確認範圍；檔期依當月公告。", true);
        ctx.markTour("faq");
      } else if (command === "/help") {
        pushMessage(ctx.state, "北窗小幫手", "可用指令：" + commandsFor(ctx).map(function (item) { return item.name; }).join("、"), true);
      } else if (command === "/sethours" && isAdmin(ctx)) {
        if (!args) {
          pushMessage(ctx.state, "北窗小幫手", "請在 /sethours 後輸入新的營業時間。", true);
        } else {
          ctx.state.hours = args;
          pushMessage(ctx.state, "北窗小幫手", "營業時間已更新為：" + args, true);
          ctx.markTour("adminset");
        }
      } else if (command === "/announce" && isAdmin(ctx)) {
        pushMessage(ctx.state, "北窗小幫手", args ? "公告預覽：" + args : "請在 /announce 後輸入公告內容。", true);
      } else if (command === "/maintenance" && isAdmin(ctx)) {
        ctx.state.maintenance = !ctx.state.maintenance;
        pushMessage(ctx.state, "北窗小幫手", ctx.state.maintenance ? "已開啟維護模式。" : "已關閉維護模式。", true);
      } else {
        pushMessage(ctx.state, "北窗小幫手", "不認得這個指令，輸入 /help 查看可用範圍。", true);
        ctx.markTour("ignore");
      }
      finishCommand(ctx);
    }

    function finishCommand(ctx) {
      ctx.save();
      ctx.render();
      var messages = document.querySelector(".bot-messages");
      if (messages) messages.scrollTop = messages.scrollHeight;
    }

    function renderMembers(ctx) {
      var side = ctx.el("aside", { className: "bot-members", "aria-label": "線上成員" });
      side.appendChild(ctx.el("p", { className: "bot-section-label" }, ["線上・3"]));
      [
        isAdmin(ctx) ? "北窗管理員" : "北窗管理員",
        "北窗小幫手 APP",
        "工作室成員",
      ].forEach(function (name) {
        var row = ctx.el("div", { className: "bot-member" });
        row.appendChild(ctx.el("span", { className: "bot-dot", "aria-hidden": "true" }));
        row.appendChild(ctx.el("span", {}, [name]));
        side.appendChild(row);
      });
      side.appendChild(ctx.el("p", { className: "bot-note" }, [
        isAdmin(ctx) ? "管理員可更新時間、發布公告與切換維護模式。" : "成員只能使用查詢指令。",
      ]));
      return side;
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
