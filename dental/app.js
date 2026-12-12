document.addEventListener("DOMContentLoaded", () => {
  // Interactive Before / After comparison sliders (RTL-safe physical left coordinates + mouse/touch/pointer drag)
  document.querySelectorAll(".ba-slider").forEach((slider) => {
    const range = slider.querySelector(".ba-range");
    const setPos = (pct) => {
      const clamped = Math.min(96, Math.max(4, pct));
      slider.style.setProperty("--pos", `${clamped}%`);
      if (range) range.value = String(Math.round(clamped));
    };

    const updateFromClientX = (clientX) => {
      const rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPos(pct);
    };

    let dragging = false;
    const startDrag = (clientX, e) => {
      if (e && e.cancelable) e.preventDefault();
      dragging = true;
      updateFromClientX(clientX);
    };

    slider.addEventListener("pointerdown", (e) => {
      startDrag(e.clientX, e);
      try {
        slider.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    slider.addEventListener("mousedown", (e) => startDrag(e.clientX, e));
    slider.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches[0]) startDrag(e.touches[0].clientX, e);
      },
      { passive: false }
    );

    window.addEventListener("pointermove", (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });
    window.addEventListener("mousemove", (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });
    window.addEventListener(
      "touchmove",
      (e) => {
        if (dragging && e.touches[0]) {
          if (e.cancelable) e.preventDefault();
          updateFromClientX(e.touches[0].clientX);
        }
      },
      { passive: false }
    );

    const stopDrag = () => {
      dragging = false;
    };
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchend", stopDrag);

    if (range) {
      range.addEventListener("input", () => setPos(Number(range.value)));
      setPos(Number(range.value) || 50);
    } else {
      setPos(50);
    }
  });

  // FAQ accordion
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach((openItem) => {
        openItem.classList.remove("open");
        const openBtn = openItem.querySelector(".faq-q");
        if (openBtn) openBtn.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Prefill treatment select when jumping to booking
  document.querySelectorAll("[data-select-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const select = document.getElementById("booking-service");
      if (select) select.value = trigger.getAttribute("data-select-service");
    });
  });

  // Booking form feedback
  const form = document.getElementById("booking-form");
  const feedback = document.getElementById("form-feedback");
  if (form && feedback) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("booking-name")?.value || "").trim();
      const service = document.getElementById("booking-service")?.value || "مشاوره تخصصی";
      feedback.textContent = `${name || "مراجع گرامی"}، درخواست نوبت شما برای «${service}» در کلینیک سپهر ثبت شد. پذیرش کلینیک تا ۳۰ دقیقه آینده برای هماهنگی ساعت دقیق با شما تماس می‌گیرد.`;
      feedback.classList.add("show");
      form.reset();
    });
  }
});
