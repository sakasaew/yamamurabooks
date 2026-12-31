// Keep JS tiny (no build tools needed)
(function () {
  // Hero parallax
  const heroImg = document.getElementById("heroImg");
  if (heroImg) {
    // モバイル（pointerがcoarse＝タッチ端末）では無効化してパフォーマンスを確保
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (!prefersReducedMotion && !isTouch) {
      const speed = 0.3;
      const frame = heroImg.parentElement;
      let ticking = false;
      const update = () => {
        ticking = false;
        // 画像が枠より高い分の余白の範囲内にずらし量を制限（はみ出して黒背景が見えるのを防ぐ）
        const maxShift = (heroImg.offsetHeight - frame.offsetHeight) / 2;
        // 一番上では写真の上端から見せ（看板が切れないように）、スクロールに合わせて下の方へ流す
        const shift = Math.max(-maxShift, Math.min(maxShift, maxShift - window.scrollY * speed));
        heroImg.style.transform = `translateY(${shift}px)`;
      };
      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      update();
    }
  }

  // ヘッダー：PC は読み進めると低くする。スマホ・タブレットは、下へ送ると隠し、上へ戻すと出す
  const header = document.querySelector("header");
  if (header) {
    const narrow = window.matchMedia("(max-width: 1023px)");
    let lastY = window.scrollY;
    const onHeaderScroll = () => {
      const y = Math.max(window.scrollY, 0);
      // 境目で行ったり来たりしないように、縮む位置と戻る位置をずらす
      if (narrow.matches || y < 20) header.classList.remove("header-small");
      else if (y > 80) header.classList.add("header-small");

      header.classList.toggle("header-scrolled", y >= 20);

      const diff = y - lastY;
      if (Math.abs(diff) < 8 && y >= 200) return;
      lastY = y;
      const keep = !narrow.matches || y < 200 || diff < 0 ||
        document.body.classList.contains("menu-open") || header.querySelector(":focus-visible");
      header.classList.toggle("header-hidden", !keep);
    };
    window.addEventListener("scroll", onHeaderScroll, { passive: true });
    narrow.addEventListener("change", onHeaderScroll);
    header.addEventListener("focusin", () => header.classList.remove("header-hidden"));
    onHeaderScroll();
  }

  const btn = document.getElementById("mobileMenuBtn");
  const menu = document.getElementById("mobileMenu");
  const setMenu = (open) => {
    menu?.classList.toggle("hidden", !open);
    document.body.classList.toggle("menu-open", open);
    if (!btn) return;
    btn.textContent = open ? "閉じる" : "メニュー";
    btn.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    btn.setAttribute("aria-expanded", String(open));
  };
  btn?.addEventListener("click", () => {
    setMenu(menu?.classList.contains("hidden") ?? false);
  });
  // 背面（暗くなった部分）をタップ、またはEscキーで閉じる
  document.addEventListener("click", (e) => {
    if (menu && !menu.classList.contains("hidden") && !e.target.closest("header")) setMenu(false);
  });
  // 画面幅の変更でメニューボタンが非表示になったら、開いたままにしない
  window.addEventListener("resize", () => {
    if (btn && btn.offsetParent === null && !menu?.classList.contains("hidden")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu && !menu.classList.contains("hidden")) setMenu(false);
  });

  // 写真のスライダー（指でも、ボタンでも、1枚ずつ動かせる）
  document.querySelectorAll(".slider").forEach((slider) => {
    const track = slider.querySelector(".slider-track");
    const nav = slider.querySelector(".slider-nav");
    const prev = slider.querySelector(".slider-prev");
    const next = slider.querySelector(".slider-next");
    const count = slider.querySelector(".slider-count");
    const slides = track.children;
    if (slides.length < 2) return;
    const step = () => slides[1].offsetLeft - slides[0].offsetLeft;
    const index = () => Math.round(track.scrollLeft / step());
    const show = () => {
      const i = index();
      const text = `${i + 1} / ${slides.length}`;
      if (count.textContent !== text) count.textContent = text;
      prev.disabled = i <= 0;
      next.disabled = i >= slides.length - 1;
    };
    const move = (d) => track.scrollTo({
      left: (index() + d) * step(),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    track.addEventListener("scroll", show, { passive: true });
    window.addEventListener("resize", show);
    nav.hidden = false;
    show();
  });

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // ページ内リンク（#id）：ふわっとスクロール（動きを減らす設定のときは通常の移動）
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); // 固定ヘッダー分は html の scroll-padding-top が効く
    history.pushState(null, "", "#" + id);
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  // アコーディオン（details）：ふわっと開閉（動きを減らす設定のときは通常の開閉）
  document.querySelectorAll("details").forEach((d) => {
    const summary = d.querySelector(":scope > summary");
    if (!summary) return;
    let anim = null;
    let opening = d.open;
    summary.addEventListener("click", (e) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      const border = d.offsetHeight - d.clientHeight; // 上下の枠線ぶん
      const closedH = summary.offsetHeight + border;
      const from = d.offsetHeight;
      opening = anim ? !opening : !d.open; // アニメーション中の再クリックは逆方向へ
      if (anim) { anim.onfinish = null; anim.cancel(); }
      d.style.overflow = "hidden";
      if (opening) d.open = true;
      const to = opening ? d.scrollHeight + border : closedH;
      anim = d.animate({ height: [from + "px", to + "px"] }, { duration: 260, easing: "ease" });
      anim.onfinish = () => {
        if (!opening) d.open = false;
        d.style.overflow = "";
        anim = null;
      };
    });
  });

})();

