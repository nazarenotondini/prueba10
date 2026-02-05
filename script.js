(() => {
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // Year
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  // Mobile nav
  const toggle = $(".nav-toggle");
  const nav = $("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });

    // Close on link click (mobile)
    $$(".nav-link", nav).forEach(a => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menú");
      });
    });

    // Close when clicking outside
    document.addEventListener("click", (e) => {
      if (!nav.classList.contains("open")) return;
      const inNav = nav.contains(e.target);
      const inToggle = toggle.contains(e.target);
      if (!inNav && !inToggle) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Active section highlight
  const sections = ["about","game-audio","sound-design","certs","services","contact"]
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const links = $$(".nav-link").filter(a => a.getAttribute("href")?.startsWith("#"));
  const map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));

  if (sections.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(ent => {
        if (!ent.isIntersecting) return;
        const id = ent.target.id;
        links.forEach(l => l.classList.remove("active"));
        const active = map.get(id);
        if (active) active.classList.add("active");
      });
    }, { rootMargin: "-40% 0px -55% 0px", threshold: 0.01 });

    sections.forEach(s => obs.observe(s));
  }

  // Modal
  const modal = $("#modal");
  const modalBody = $("#modal-body");
  const modalTitle = $("#modal-title");

  function openModal({ type, src, title }) {
    if (!modal || !modalBody) return;
    modalBody.innerHTML = "";
    if (modalTitle) modalTitle.textContent = title || "Contenido";

    if (type === "iframe") {
      const iframe = document.createElement("iframe");
      iframe.src = src;
      iframe.loading = "lazy";
      iframe.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      modalBody.appendChild(iframe);
    } else if (type === "image") {
      const img = document.createElement("img");
      img.src = src;
      img.alt = title || "Imagen";
      modalBody.appendChild(img);
    } else {
      const p = document.createElement("p");
      p.textContent = "No se pudo cargar el contenido.";
      modalBody.appendChild(p);
    }

    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => $("#modal [data-close]")?.focus?.(), 0);
  }

  function closeModal() {
    if (!modal) return;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (modalBody) modalBody.innerHTML = "";
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modal]");
    if (btn) {
      const type = btn.getAttribute("data-modal");
      const src = btn.getAttribute("data-src");
      const title = btn.getAttribute("data-title") || "Contenido";
      if (src) openModal({ type, src, title });
      return;
    }

    if (e.target.closest("#modal") && e.target.matches("[data-close], .modal-backdrop")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.getAttribute("aria-hidden") === "false") closeModal();
  });

  // Copy to clipboard
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copiado al portapapeles");
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      toast("Copiado al portapapeles");
    }
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const text = btn.getAttribute("data-copy");
    if (text) copyText(text);
  });

  // Share
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-share]");
    if (!btn) return;

    const title = btn.getAttribute("data-share-title") || document.title;
    const url = btn.getAttribute("data-share-url") || location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {}
    } else {
      await copyText(url);
    }
  });

  // Tiny toast
  let toastTimer = null;
  function toast(msg) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.style.position = "fixed";
      el.style.left = "50%";
      el.style.bottom = "18px";
      el.style.transform = "translateX(-50%)";
      el.style.padding = "10px 12px";
      el.style.borderRadius = "12px";
      el.style.background = "rgba(255,255,255,.92)";
      el.style.border = "1px solid rgba(14,20,34,.12)";
      el.style.boxShadow = "0 12px 26px rgba(11,11,18,.12)";
      el.style.fontFamily = "Inter, system-ui, sans-serif";
      el.style.fontSize = "13px";
      el.style.fontWeight = "700";
      el.style.zIndex = "3000";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.opacity = "0";
    }, 1800);
  }
})();
