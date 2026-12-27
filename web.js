/* Lapisan versi website: membuat fitur HP (simpan/bagikan gambar, WhatsApp, notifikasi, keyboard)
   berjalan di browser Android, iPhone/iPad, dan laptop. Tidak aktif di dalam APK. */
(function () {
  "use strict";
  var W = window, D = document, N = navigator;
  if (W.Capacitor && W.Capacitor.isNativePlatform && W.Capacitor.isNativePlatform()) return;

  var isIOS = /iPad|iPhone|iPod/.test(N.userAgent) || (N.platform === "MacIntel" && N.maxTouchPoints > 1);
  var asliShare = N.__origShare || N.share;
  var asliKlik = HTMLAnchorElement.prototype.click;
  var asliOpen = W.open;

  function toast(m) {
    if (typeof W.toast === "function") return W.toast(m);
    if (W.Native && W.Native.toast) return W.Native.toast(m);
  }
  function keBlob(src) { return fetch(src).then(function (r) { return r.blob(); }); }
  function namaBaru() { return "Sahabatku_" + new Date().toISOString().replace(/\D/g, "").slice(0, 14) + ".jpg"; }
  function keFile(src, nama) {
    return keBlob(src).then(function (b) {
      var type = b.type || "image/jpeg";
      nama = nama || namaBaru();
      if (!/\.(jpe?g|png|webp)$/i.test(nama)) nama += type === "image/png" ? ".png" : type === "image/webp" ? ".webp" : ".jpg";
      return new File([b], nama, { type: type });
    });
  }
  function bisaBagi(files) {
    try { return !!(asliShare && N.canShare && N.canShare({ files: files })); } catch (e) { return false; }
  }
  function unduh(href, nama) {
    var a = D.createElement("a");
    a.href = href; a.download = nama; D.body.appendChild(a); asliKlik.call(a); a.remove();
  }
  function unduhFile(f) {
    var u = URL.createObjectURL(f);
    unduh(u, f.name);
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }

  /* Lembar bantu: dipakai hanya bila browser menuntut satu ketukan lagi (umum di iPhone). */
  function lembar(judul, files, tombol) {
    var lama = D.getElementById("web-sheet"); if (lama) lama.remove();
    var o = D.createElement("div");
    o.id = "web-sheet"; o.className = "up-ov";
    o.style.cssText = "position:fixed;inset:0;z-index:1000000;background:rgba(2,6,23,.72);display:flex;align-items:center;justify-content:center;padding:16px";
    var box = D.createElement("div");
    box.style.cssText = "width:100%;max-width:380px;max-height:90vh;overflow:auto;background:#fff;color:#0f172a;border-radius:22px;padding:14px;text-align:center";
    var h = D.createElement("b"); h.textContent = judul; h.style.cssText = "display:block;font-size:14px;margin-bottom:8px"; box.appendChild(h);
    var urls = (files || []).map(function (f) {
      var u = URL.createObjectURL(f), im = D.createElement("img");
      im.src = u; im.alt = f.name;
      im.style.cssText = "display:block;width:100%;max-height:48vh;object-fit:contain;border-radius:12px;margin-bottom:8px;-webkit-touch-callout:default;user-select:auto";
      box.appendChild(im); return u;
    });
    function tutup() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); o.remove(); }
    o.__close = tutup;
    function btn(teks, biru, fn) {
      var b = D.createElement("button"); b.type = "button"; b.textContent = teks;
      b.style.cssText = "display:block;width:100%;padding:13px;margin-top:8px;border:0;border-radius:14px;font-weight:800;font-size:13px;" +
        (biru ? "background:#0066FF;color:#fff" : "background:#f1f5f9;color:#475569");
      b.onclick = function () { fn(); };
      box.appendChild(b);
    }
    tombol.forEach(function (t) { btn(t[0], true, function () { tutup(); t[1](); }); });
    btn("Tutup", false, tutup);
    o.appendChild(box);
    o.addEventListener("click", function (e) { if (e.target === o) tutup(); });
    D.body.appendChild(o);
  }

  function bagiFiles(files, teks, judulLembar) {
    var data = { files: files }; if (teks) data.text = teks;
    return asliShare.call(N, data).catch(function (e) {
      if (e && e.name === "AbortError") return;
      lembar(judulLembar || "Bagikan gambar", files, [[judulLembar ? "Simpan ke Foto" : "Bagikan sekarang", function () {
        asliShare.call(N, data).catch(function (x) { if (!x || x.name !== "AbortError") files.forEach(unduhFile); });
      }]]);
    });
  }

  /* navigator.share: teruskan juga lampiran gambar */
  if (asliShare) {
    try {
      N.share = function (data) {
        data = data || {};
        if (data.files && data.files.length) return bagiFiles(data.files, data.text || data.title || "");
        return asliShare.call(N, data);
      };
    } catch (e) {}
  }

  /* Simpan gambar: iPhone -> menu "Simpan Gambar" (masuk ke Foto); lainnya -> unduhan biasa */
  function simpan(src, nama) {
    return keFile(src, nama).then(function (f) {
      if (isIOS && bisaBagi([f])) return bagiFiles([f], "", "Simpan gambar").then(function () { return { saved: true, web: true }; });
      unduhFile(f);
      toast("Gambar diunduh: " + f.name);
      return { saved: true, web: true };
    }).catch(function (e) {
      asliOpen.call(W, src, "_blank");
      return { saved: false, web: true };
    });
  }

  function bukaWA(teks, hp) {
    var no = hp ? String(hp).replace(/[^0-9]/g, "") : "";
    W.open("https://wa.me/" + no + "?text=" + encodeURIComponent(teks || ""), "_blank");
    return Promise.resolve();
  }

  function bagiGambar(list, teks) {
    list = (list || []).filter(function (x) { return x && x.source; });
    return Promise.all(list.map(function (x) { return keFile(x.source, x.filename); })).then(function (files) {
      if (!files.length) return bukaWA(teks);
      if (bisaBagi(files)) return bagiFiles(files, teks || "");
      files.forEach(unduhFile);
      toast("Gambar diunduh, lampirkan di WhatsApp");
      return bukaWA(teks);
    }).catch(function () { toast("Gagal membagikan gambar"); });
  }

  /* Tautan unduh gambar (data:/blob:) di iPhone */
  if (isIOS) {
    var tangani = function (a) {
      var href = a.getAttribute("href") || "";
      if (!a.hasAttribute("download") || !/^(data:image|blob:)/.test(href)) return false;
      var nama = a.getAttribute("download") || "";
      if (/\.(csv|xlsx?|pdf|json|txt|zip|docx?)$/i.test(nama)) return false;
      simpan(href, nama);
      return true;
    };
    HTMLAnchorElement.prototype.click = function () { if (!tangani(this)) return asliKlik.apply(this, arguments); };
    D.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest("a[download]");
      if (a && tangani(a)) ev.preventDefault();
    }, true);
  }

  /* Jendela baru yang diblokir browser (mis. WhatsApp setelah proses simpan) */
  W.open = function (url, target, fitur) {
    var r = asliOpen.apply(W, arguments);
    if (!r && url && /^https?:/i.test(url) && !/noopener|noreferrer/.test(fitur || "") && D.body) {
      lembar("Ketuk untuk membuka", [], [[/wa\.me|whatsapp/.test(url) ? "Buka WhatsApp" : "Buka tautan", function () { asliOpen.call(W, url, "_blank"); }]]);
    }
    return r;
  };

  var api = W.Native;
  if (api) {
    api.saveImage = api.saveImageToGallery = simpan;
    api.shareImage = function (src, teks, nama) { return bagiGambar([{ source: src, filename: nama }], teks); };
    api.shareImages = bagiGambar;
    api.shareWhatsApp = bukaWA;
    var notifAsli = api.notify;
    api.notify = function (judul, isi, opts) {
      if (W.Notification && Notification.permission === "granted" && N.serviceWorker) {
        return N.serviceWorker.getRegistration().then(function (reg) {
          if (!reg) return notifAsli(judul, isi, opts);
          return reg.showNotification(judul || "Sahabatku Delivery", { body: isi || "", icon: "icon-192.png", badge: "icon-192.png", tag: (opts && opts.stableKey) || undefined });
        }).catch(function () {});
      }
      return notifAsli(judul, isi, opts);
    };
  }

  /* iPhone: cegah layar membesar sendiri saat mengetik, dan jaga kolom tetap terlihat di atas keyboard */
  if (isIOS) {
    var vp = D.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover");
  }
  if (W.visualViewport && "ontouchstart" in W) {
    var aktif = function () {
      var el = D.activeElement;
      if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || /^(checkbox|radio|file|button|submit|range)$/.test(el.type)) return;
      var r = el.getBoundingClientRect(), vv = W.visualViewport;
      if (r.bottom > vv.height + vv.offsetTop - 12 || r.top < vv.offsetTop) el.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    W.visualViewport.addEventListener("resize", function () { setTimeout(aktif, 80); });
  }

  if ("serviceWorker" in N && !D.querySelector('script[src="native.js"]')) N.serviceWorker.register("service-worker.js").catch(function () {});
})();
