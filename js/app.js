(function () {
  var S = window.SITE, D = window.I18N;

  // ---------- idioma ----------
  function detectLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "pt" || q === "en") { try { localStorage.setItem("lang", q); } catch (e) {} return q; }
    try { var s = localStorage.getItem("lang"); if (s === "pt" || s === "en") return s; } catch (e) {}
    return (navigator.language || "pt").toLowerCase().indexOf("pt") === 0 ? "pt" : "en";
  }
  var lang = detectLang();
  function setLang(l) {
    lang = l;
    try { localStorage.setItem("lang", l); } catch (e) {}
    render();
  }
  function t(k) { return (D[lang] && D[lang][k]) || k; }

  // ---------- util ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function hue(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360; return h; }
  function isReel(w) { return !!w.video && (w.video.type === "instagram" || !!w.video.tall); }
  // capa: a do trabalho ou, no YouTube, a do próprio vídeo
  function cover(w, small) {
    if (w.thumb) return w.thumb;
    if (w.video && w.video.type === "youtube" && w.video.src) return "https://i.ytimg.com/vi/" + w.video.src + (small ? "/hqdefault.jpg" : "/maxresdefault.jpg");
    return "";
  }
  function setCover(node, w, whole) {
    var h = hue(w.id), img = cover(w);
    node.style.backgroundImage = (img ? "url('" + img + "')," : "") + "linear-gradient(135deg,hsl(" + h + " 45% 22%),hsl(" + ((h + 50) % 360) + " 55% 12%))";
    node.style.backgroundPosition = whole ? "center" : (w.focus || "center");
    return node;
  }
  function catName(id) {
    var c = S.categories.filter(function (x) { return x.id === id; })[0];
    return c ? c[lang] : "";
  }
  function meta(w) { return [catName(w.cat), (w.date || "").slice(0, 4)].filter(Boolean).join(" · "); }
  function wTitle(w) { return w.title[lang]; }
  function wUrl(w) { return "project.html?id=" + encodeURIComponent(w.id); }

  // ---------- peças comuns ----------
  function renderHeader() {
    var h = document.getElementById("site-header");
    h.innerHTML = "";
    var home = document.body.getAttribute("data-page") === "home" ? "" : "./"; // na home, as seções abrem sem recarregar a página
    var nav = el("nav", { class: "nav", id: "nav", "aria-label": "main" }, [
      el("a", document.body.getAttribute("data-page") === "work" ? { href: "work.html", "aria-current": "page", text: t("nav.work") } : { href: "work.html", text: t("nav.work") }),
      el("a", { href: home + "#about", text: t("nav.about") }),
      el("a", { href: home + "#contact", text: t("nav.contact") })
    ]);
    var langs = el("div", { class: "lang", role: "group", "aria-label": "language" }, ["pt", "en"].map(function (l) {
      return el("button", { type: "button", class: l === lang ? "on" : "", "aria-pressed": String(l === lang), text: l.toUpperCase(), onclick: function () { setLang(l); } });
    }));
    var menu = el("button", { class: "menu-btn", type: "button", "aria-expanded": "false", "aria-controls": "nav", text: "+ " + t("nav.menu"),
      onclick: function () {
        var open = document.body.classList.toggle("nav-open");
        menu.setAttribute("aria-expanded", String(open));
        menu.textContent = (open ? "× " + t("nav.close") : "+ " + t("nav.menu"));
      } });
    nav.addEventListener("click", function (e) { // no celular, fecha o menu ao escolher uma seção da mesma página
      if (e.target.tagName === "A" && document.body.classList.contains("nav-open")) menu.click();
    });
    h.appendChild(el("a", { class: "logo", href: "./", text: S.name }));
    h.appendChild(nav);
    h.appendChild(langs);
    h.appendChild(menu);
  }

  function renderFooter() {
    var f = document.getElementById("site-footer");
    f.innerHTML = "";
    f.appendChild(setText(el("span", {}), "© " + new Date().getFullYear() + " " + S.name + ". " + t("footer.rights")));
    f.appendChild(el("span", { class: "social" }, [
      S.instagram ? el("a", { href: S.instagram, target: "_blank", rel: "noopener", text: "Instagram" }) : null,
      S.youtube ? el("a", { href: S.youtube, target: "_blank", rel: "noopener", text: "YouTube" }) : null
    ]));
  }

  // escreve um texto com o seu nome na fonte dos títulos
  function setText(n, txt) {
    n.textContent = "";
    txt.split(S.name).forEach(function (part, i) {
      if (i) n.appendChild(el("span", { class: "nome", text: S.name }));
      n.appendChild(document.createTextNode(part));
    });
    return n;
  }

  function applyStatic() {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.querySelectorAll("[data-i18n]").forEach(function (n) { setText(n, t(n.getAttribute("data-i18n"))); });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (n) { n.alt = t(n.getAttribute("data-i18n-alt")); });
  }

  // ---------- vídeo de fundo da home ----------
  function renderReel() {
    var hero = document.getElementById("hero"), r = S.reel;
    if (!r || document.getElementById("reel")) return; // troca de idioma: mantém o vídeo rodando
    var f = window.matchMedia("(max-width: 760px)").matches && r.mobile ? r.mobile : r.desktop;
    var v = el("video", { id: "reel", muted: "", autoplay: "", playsinline: "", loop: "", preload: "auto", poster: f.poster, tabindex: "-1", "aria-hidden": "true" });
    v.muted = true; v.defaultMuted = true; // sem isto o navegador bloqueia o início automático
    v.src = f.src;
    hero.classList.add("has-reel");
    hero.insertBefore(v, hero.firstChild);
    keepPlaying(v);
  }
  // O vídeo roda para todo mundo, até com "Reduzir Movimento" ligado no iPhone (é o trabalho, não um efeito do site).
  // O Safari pode pausar ao trocar de aba, voltar de outra página ou economizar bateria: aqui ele volta a rodar.
  function keepPlaying(v) {
    function go() {
      if (!v.paused || document.hidden || v.getBoundingClientRect().bottom <= 0) return;
      var p = v.play();
      if (p) p.catch(function () {}); // bloqueado: tenta de novo no próximo toque
    }
    v.addEventListener("canplay", go);
    window.addEventListener("pageshow", go);
    document.addEventListener("visibilitychange", go);
    document.addEventListener("touchend", go, { passive: true });
    document.addEventListener("click", go);
    if (window.IntersectionObserver) new IntersectionObserver(go).observe(v); // voltou para o topo da página
    go();
  }

  // ---------- barra de cima escurece conforme a página desce ----------
  function darkenHeader() {
    var h = document.getElementById("site-header"), title = document.querySelector(".works .sec-head"), waiting = false;
    function update() {
      waiting = false;
      var end = title.getBoundingClientRect().top + window.scrollY - h.offsetHeight - 60; // 60 px antes de o título chegar na barra
      h.style.setProperty("--dark", Math.min(1, Math.max(0, window.scrollY / Math.max(1, end))).toFixed(3));
    }
    function ask() { if (!waiting) { waiting = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    update();
  }

  // ---------- home ----------
  function renderHome() {
    renderReel();
    var feat = document.getElementById("featured");
    feat.innerHTML = "";
    S.works.filter(function (w) { return w.featured; }).sort(function (x, y) { return x.featured - y.featured; }).forEach(function (w) {
      feat.appendChild(el("a", { class: "card", href: wUrl(w) }, [
        el("div", { class: "thumb-wrap" }, [setCover(el("div", { class: "thumb" }), w)]),
        el("div", { class: "card-meta" }, [
          el("strong", { text: w.brand }),
          el("span", { text: wTitle(w) }),
          el("small", { text: meta(w) })
        ])
      ]));
    });
    var b = document.getElementById("brands");
    if (!b.children.length) [0, 1, 2].forEach(function (copy) { // três cópias para o carrossel girar sem buraco; só a primeira é lida por leitores de tela
      S.brands.forEach(function (br) {
        var li = el("li", {}, [br.logo ? el("img", { src: br.logo, alt: copy ? "" : br.name, width: br.w, height: br.h }) : el("span", { text: br.name })]);
        if (copy) li.setAttribute("aria-hidden", "true");
        b.appendChild(li);
      });
    });
    var mail = document.getElementById("mail");
    if (S.email) { mail.href = "mailto:" + S.email; mail.textContent = S.email; }
    else { mail.href = S.instagram; mail.target = "_blank"; mail.rel = "noopener"; mail.textContent = "@" + S.instagram.replace(/\/$/, "").split("/").pop(); }
  }

  // ---------- lista de trabalhos ----------
  var activeCat = "all";
  function renderWork() {
    var tabs = document.getElementById("tabs");
    tabs.innerHTML = "";
    [{ id: "all", label: t("work.all") }].concat(S.categories.map(function (c) { return { id: c.id, label: c[lang] }; })).forEach(function (c) {
      tabs.appendChild(el("button", { type: "button", class: c.id === activeCat ? "on" : "", text: c.label,
        onclick: function () { activeCat = c.id; renderWork(); } }));
    });
    var list = S.works.filter(function (w) { return activeCat === "all" || w.cat === activeCat; });
    document.getElementById("count").textContent = "(" + list.length + ") " + t("work.count");
    var ul = document.getElementById("worklist");
    ul.innerHTML = "";
    var preview = document.getElementById("preview");
    list.forEach(function (w, i) {
      var a = el("a", { href: wUrl(w) }, [
        el("span", { class: "brand", text: w.brand }),
        el("span", { class: "ttl", text: wTitle(w) }),
        el("span", { class: "cat", text: meta(w) }),
        cover(w, true) ? el("img", { class: "inline-thumb", src: cover(w, true), alt: "", loading: "lazy", style: "object-position:" + (w.focus || "center") }) : null
      ]);
      function show(y) {
        setCover(preview, w, true);
        preview.classList.toggle("tall", isReel(w));
        preview.style.aspectRatio = w.ratio || "";
        placePreview(preview, i % 2 === 0, y);
        preview.classList.add("show");
      }
      function hide() { preview.classList.remove("show"); }
      a.addEventListener("mouseenter", function (e) { show(e.clientY); });
      a.addEventListener("mousemove", function (e) { placePreview(preview, i % 2 === 0, e.clientY); });
      a.addEventListener("mouseleave", hide);
      a.addEventListener("focus", function () { show(a.getBoundingClientRect().top + 40); });
      a.addEventListener("blur", hide);
      ul.appendChild(el("li", { class: i % 2 ? "right" : "left" }, [a]));
    });
  }
  // a prévia aparece na coluna oposta à do item, para nunca cobrir o texto dele
  function placePreview(p, itemOnLeft, y) {
    var w = p.offsetWidth, h = p.offsetHeight;
    p.style.left = window.innerWidth * (itemOnLeft ? 0.75 : 0.25) - w / 2 + "px";
    p.style.top = Math.max(80, Math.min(y - h / 2, window.innerHeight - h - 16)) + "px";
  }

  // vídeo do próprio site: capa com botão de play; os controles do navegador só aparecem depois do primeiro toque
  function filePlayer(stage, w) {
    var video = el("video", { src: w.video.src, playsinline: "", preload: "metadata", poster: w.video.cover || w.thumb || "", controlslist: "nodownload", "aria-label": w.brand + ", " + wTitle(w) });
    var play = el("button", { type: "button", class: "play", "aria-label": t("project.play") + ": " + w.brand + ", " + wTitle(w), onclick: function () {
      video.controls = true;
      var p = video.play();
      if (p) p.catch(function () {}); // se o navegador recusar, os controles já estão na tela
      video.focus({ preventScroll: true });
      play.remove();
    } });
    stage.appendChild(video);
    stage.appendChild(play);
  }

  // ---------- projeto ----------
  function renderProject() {
    var id = new URLSearchParams(location.search).get("id");
    var idx = -1;
    S.works.forEach(function (w, i) { if (w.id === id) idx = i; });
    var root = document.getElementById("project");
    root.innerHTML = "";
    if (idx < 0) { location.replace("work.html"); return; }
    var w = S.works[idx], next = S.works[(idx + 1) % S.works.length];
    document.title = w.brand + " — " + wTitle(w) + " · " + S.name;

    var stage = el("div", { class: "stage" });
    var v = w.video || {};
    if (v.type === "youtube" && v.src) {
      stage.appendChild(el("iframe", { src: "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.src), title: wTitle(w),
        allow: "accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "", loading: "lazy" }));
    } else if (v.type === "file" && v.src) {
      stage.className += " file" + (v.tall ? " tall" : "");
      filePlayer(stage, w);
    } else if (v.type === "instagram" && v.src && v.embed === false) {
      stage.className += " poster tall"; setCover(stage, w, true);
      if (w.ratio) { stage.className += " sheet"; stage.style.aspectRatio = w.ratio; } // cartaz: botão embaixo, para não cobrir o texto
      stage.appendChild(el("a", { class: "btn", href: v.src, target: "_blank", rel: "noopener", text: t("project.watch.instagram") + " ↗" }));
    } else if (v.type === "instagram" && v.src) {
      stage.className += " ig";
      stage.appendChild(el("iframe", { src: v.src.replace(/\/?$/, "/") + "embed", title: wTitle(w), loading: "lazy", allowfullscreen: "", scrolling: "no" }));
    } else {
      stage.className += " poster"; setCover(stage, w);
      stage.appendChild(el("p", { class: "soon", text: t("project.empty") }));
    }

    root.appendChild(el("a", { class: "back", href: "work.html", text: "← " + t("project.back") }));
    root.appendChild(stage);
    if (v.type === "instagram" && v.src && v.embed !== false) root.appendChild(el("p", { class: "igfallback" }, [el("a", { href: v.src, target: "_blank", rel: "noopener", text: t("project.watch.instagram") + " ↗" })]));
    function fact(k, val) { return val ? el("div", {}, [el("dt", { text: t(k) }), el("dd", { text: val })]) : null; }
    root.appendChild(el("div", { class: "pmeta" }, [
      el("div", {}, [el("p", { class: "brand", text: w.brand }), el("h1", { text: wTitle(w) })]),
      el("dl", {}, [
        fact("project.role", w.role && w.role[lang]),
        fact("project.client", w.client),
        fact("project.cat", catName(w.cat)),
        fact("project.year", (w.date || "").slice(0, 4)),
        w.desc && w.desc[lang] ? el("p", { text: w.desc[lang] }) : null
      ])
    ]));
    root.appendChild(el("a", { class: "next", href: wUrl(next) }, [
      el("small", { text: t("project.next") }), el("strong", { text: next.brand + " — " + wTitle(next) + " →" })
    ]));
  }

  // ---------- boot ----------
  function render() {
    renderHeader(); renderFooter(); applyStatic();
    var page = document.body.getAttribute("data-page");
    if (page === "home") renderHome();
    if (page === "work") renderWork();
    if (page === "project") renderProject();
  }
  document.addEventListener("DOMContentLoaded", function () {
    render();
    if (document.body.getAttribute("data-page") === "home") darkenHeader();
  });
})();
