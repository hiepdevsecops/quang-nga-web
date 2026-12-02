/* Quang Nga — JS thuan, khong thu vien. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- Toast ----------
  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add("hidden"); }, 3500);
  }

  // ---------- Do luong (GA4 + Google Ads), chi chay khi da cau hinh ----------
  function track(ev, params, adsLabel) {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", ev, params || {});
    var T = window.QN_TRACK || {};
    if (T.adsId && adsLabel && T[adsLabel]) window.gtag("event", "conversion", { send_to: T.adsId + "/" + T[adsLabel] });
  }
  window.qnTrack = track;
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-call],[data-zalo]");
    if (!a) return;
    var vt = a.getAttribute("data-track") || a.id || "";
    if (a.hasAttribute("data-call")) track("click_call", { link_url: a.getAttribute("href"), vi_tri: vt }, "adsLabelGoi");
    else track("click_zalo", { vi_tri: vt }, "adsLabelZalo");
  });
  if (location.pathname === "/cam-on/") track("generate_lead", { form: "dangky" }, "adsLabelForm");

  // ---------- Hop thoai (menu dien thoai, chon so goi) ----------
  function dialog(id, openSel, closeSel) {
    var el = document.getElementById(id);
    if (!el) return;
    var opener = null;
    function open(e) {
      opener = e && e.currentTarget;
      el.classList.remove("hidden");
      document.body.style.overflow = "hidden";
      if (opener) opener.setAttribute("aria-expanded", "true");
      var f = el.querySelector("a,button");
      if (f) f.focus();
    }
    function close() {
      el.classList.add("hidden");
      document.body.style.overflow = "";
      if (opener) { opener.setAttribute("aria-expanded", "false"); opener.focus(); }
    }
    $$(openSel).forEach(function (b) { b.addEventListener("click", open); });
    $$(closeSel, el).forEach(function (b) { b.addEventListener("click", close); });
    $$("a", el).forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !el.classList.contains("hidden")) close(); });
  }
  dialog("mobile-menu", "[data-menu-open]", "[data-menu-close]");
  dialog("callsheet", "[data-callsheet-open]", "[data-callsheet-close]");

  // ---------- Ban do: chi tai iframe khi bam ----------
  $$("[data-map]").forEach(function (box) {
    var btn = $("[data-map-load]", box);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = box.getAttribute("data-map");
      f.title = "Bản đồ Quang Nga";
      f.className = "absolute inset-0 w-full h-full border-0";
      f.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
      f.setAttribute("allowfullscreen", "");
      box.replaceChildren(f);
    });
  });

  // ---------- Chep noi dung vao clipboard ----------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? ok() : fail(); } catch (e) { fail(e); }
      document.body.removeChild(ta);
    });
  }

  // ---------- Cong cu tra loi & du toan ----------
  var tool = $("[data-tool]");
  var dataEl = $("#tracuu-data");
  if (!tool || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var T = D.tracuu, G = D.banggia;
  var giaById = {};
  G.hangMuc.forEach(function (m) { giaById[m.id] = m; });

  var URGENCY = {
    "dung-ngay": { text: "Ngừng dùng ngay — ngắt aptomat", cls: "bg-red-100 text-red-800" },
    "som": { text: "Nên gọi thợ sớm", cls: "bg-amber-100 text-amber-900" },
    "tu-kiem-tra": { text: "Có thể tự xử lý trước", cls: "bg-green-100 text-green-800" }
  };
  var state = { hang: null, pick: null, summary: "" };
  var result = $("[data-result]", tool);
  var codesBox = $("[data-codes]", tool);
  var codesNote = $("[data-codes-note]", tool);

  function brand() {
    var sel = $("[data-hang]", tool);
    return T.hang.filter(function (h) { return h.id === (sel && sel.value); })[0] || T.hang[0];
  }

  function renderCodes() {
    var h = brand();
    var list = T.bangMa[h.bangMa] || [];
    codesBox.replaceChildren();
    list.forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-pick", "ma:" + h.bangMa + ":" + i);
      b.setAttribute("aria-pressed", "false");
      b.className = "rounded-lg border-2 border-gray-200 px-3.5 py-2 font-bold text-gray-800 hover:border-brand-600 aria-pressed:border-brand-600 aria-pressed:bg-brand-50";
      b.textContent = c.ma;
      codesBox.appendChild(b);
    });
    var other = document.createElement("button");
    other.type = "button";
    other.setAttribute("data-pick", "ma:khac");
    other.setAttribute("aria-pressed", "false");
    other.className = "rounded-lg border-2 border-dashed border-gray-300 px-3.5 py-2 font-semibold text-gray-600 hover:border-brand-600 aria-pressed:border-brand-600 aria-pressed:bg-brand-50";
    other.textContent = "Mã khác";
    codesBox.appendChild(other);
    codesNote.textContent = T.ghiChuBangMa[h.bangMa] || "";
  }

  function li(text) { var e = document.createElement("li"); e.textContent = text; return e; }

  function show(item) {
    var h = brand();
    var u = URGENCY[item.khanCap] || URGENCY.som;
    var urg = $("[data-r-urgency]", result);
    urg.textContent = u.text;
    urg.className = "rounded-full px-3 py-1 text-sm font-bold " + u.cls;
    $("[data-r-title]", result).textContent = "Bếp " + h.ten + " · " + item.title;
    var meaning = $("[data-r-meaning]", result);
    meaning.textContent = item.meaning || "";
    meaning.classList.toggle("hidden", !item.meaning);
    var causes = $("[data-r-causes]", result);
    causes.replaceChildren();
    (item.causes || []).forEach(function (c) { causes.appendChild(li(c)); });
    causes.parentElement.classList.toggle("hidden", !(item.causes && item.causes.length));
    $("[data-r-tip]", result).textContent = item.tip;
    var prices = $("[data-r-prices]", result);
    prices.replaceChildren();
    (item.hangMuc || []).forEach(function (id) {
      var m = giaById[id];
      if (!m || !m.gia) return;
      var e = document.createElement("li");
      e.className = "flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 py-1 border-b border-gray-100 last:border-0";
      var a = document.createElement("span"); a.textContent = m.ten;
      var b = document.createElement("b"); b.className = "text-accent-600 sm:text-right sm:shrink-0"; b.textContent = m.gia;
      e.appendChild(a); e.appendChild(b);
      prices.appendChild(e);
    });
    $("[data-r-price-box]", result).classList.toggle("hidden", !prices.children.length);
    var src = $("[data-r-source]", result);
    src.replaceChildren();
    if (item.source) {
      src.appendChild(document.createTextNode("Nguồn tham khảo: "));
      var a2 = document.createElement("a");
      a2.href = item.source; a2.target = "_blank"; a2.rel = "noopener nofollow"; a2.className = "underline";
      a2.textContent = new URL(item.source).hostname.replace(/^www\./, "");
      src.appendChild(a2);
    }
    state.summary = "Bếp từ " + h.ten + ": " + item.title + (item.meaning ? " (" + item.meaning + ")" : "");
    result.classList.remove("hidden");
    if (window.matchMedia("(max-width: 767px)").matches) result.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function pick(key) {
    state.pick = key;
    track("use_error_tool", { hang: brand().id, chon: key });
    $$("[data-pick]", tool).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-pick") === key)); });
    var p = key.split(":");
    if (p[0] === "ht") {
      var ht = T.hienTuong.filter(function (x) { return x.id === p[1]; })[0];
      if (ht) show({ title: ht.ten, khanCap: ht.khanCap, causes: ht.nguyenNhan, tip: ht.tuKiemTra, hangMuc: ht.hangMuc });
    } else if (p[1] === "khac") {
      show({ title: "Mã lỗi khác", khanCap: "som", meaning: "Cùng một mã có thể khác nghĩa tùy hãng và đời bo mạch.", tip: "Chụp ảnh màn hình mã lỗi và tem thông số dưới đáy bếp, gửi qua Zalo — thợ xem và báo sơ bộ miễn phí.", hangMuc: ["kiemtra"] });
    } else {
      var c = (T.bangMa[p[1]] || [])[+p[2]];
      if (c) show({ title: "Mã " + c.ma, khanCap: c.khanCap, meaning: c.nghia, tip: c.tuKiemTra, hangMuc: c.hangMuc, source: c.nguon });
    }
  }

  tool.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pick]");
    if (b) pick(b.getAttribute("data-pick"));
    var tab = e.target.closest("[data-tab]");
    if (tab) {
      var name = tab.getAttribute("data-tab");
      $$("[data-tab]", tool).forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      $$("[data-panel]", tool).forEach(function (pn) { pn.classList.toggle("hidden", pn.getAttribute("data-panel") !== name); });
    }
  });
  var hangSel = $("[data-hang]", tool);
  if (hangSel) hangSel.addEventListener("change", function () {
    renderCodes();
    if (state.pick && state.pick.indexOf("ht:") === 0) pick(state.pick);
    else { state.pick = null; result.classList.add("hidden"); }
  });
  renderCodes();
  // Chip hang o hero: chon san hang trong cong cu
  $$("[data-brand]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var v = chip.getAttribute("data-brand");
      if (hangSel && hangSel.value !== v && hangSel.querySelector("option[value='" + v + "']")) { hangSel.value = v; hangSel.dispatchEvent(new Event("change")); }
    });
  });

  // Zalo: chep san tinh trang de khach dan vao chat
  var zc = $("[data-zalo-copy]", tool);
  if (zc) zc.addEventListener("click", function () {
    if (!state.summary) return;
    copyText(state.summary).then(function () { toast("Đã chép nội dung lỗi — dán vào khung chat Zalo"); }, function () {});
  });
  // Dat lich: dien san mo ta loi vao form
  var bk = $("[data-book]", tool);
  if (bk) bk.addEventListener("click", function () {
    var mota = $("[data-form-mota]"), hidden = $("[data-form-tracuu]");
    if (mota && state.summary && !mota.value) mota.value = state.summary;
    if (hidden) hidden.value = state.summary;
  });
})();
