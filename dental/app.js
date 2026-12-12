document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile navigation drawer
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      menuBtn.setAttribute("aria-expanded", "false");
    };
    menuBtn.addEventListener("click", () => {
      const willOpen = !drawer.classList.contains("open");
      drawer.classList.toggle("open", willOpen);
      drawer.setAttribute("aria-hidden", String(!willOpen));
      menuBtn.setAttribute("aria-expanded", String(willOpen));
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  // 2. Interactive Before / After comparison sliders (RTL-safe physical left coordinates + mouse/touch/pointer drag)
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

  // 3. FAQ accordion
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

  // 4. Prefill treatment select when jumping to booking
  document.querySelectorAll("[data-select-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const select = document.getElementById("booking-service");
      if (select) select.value = trigger.getAttribute("data-select-service");
    });
  });

  // 5. Interactive Persian Shamsi (Jalali) Appointment Calendar
  const calGrid = document.getElementById("cal-grid");
  const calMonthLabel = document.getElementById("cal-month-label");
  const calPrev = document.getElementById("cal-prev");
  const calNext = document.getElementById("cal-next");
  const slotsGrid = document.getElementById("slots-grid");
  const selectedDateLabel = document.getElementById("selected-date-label");
  const summaryDate = document.getElementById("summary-date");
  const summaryTime = document.getElementById("summary-time");
  const form = document.getElementById("booking-form");
  const feedback = document.getElementById("form-feedback");

  if (calGrid && calMonthLabel && slotsGrid && form && feedback) {
    const JALALI_MONTHS = [
      "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
      "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ];
    const PERSIAN_WEEKDAYS = [
      "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه", "شنبه"
    ];
    const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
    const toFa = (num) => String(num).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);

    // Accurate Gregorian <-> Jalali conversion (no external dependencies)
    function div(a, b) { return Math.trunc(a / b); }
    function mod(a, b) { return a - Math.trunc(a / b) * b; }

    function jalCal(jy) {
      const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
      let gy = jy + 621;
      let leapJ = -14;
      let jp = breaks[0];
      let jump = 0;
      for (let i = 1; i < breaks.length; i++) {
        const jm = breaks[i];
        jump = jm - jp;
        if (jy < jm) break;
        leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
        jp = jm;
      }
      let n = jy - jp;
      leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
      if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
      const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
      const march = 20 + leapJ - leapG;
      if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
      let leap = mod(mod(n + 1, 33) - 1, 4);
      if (leap === -1) leap = 4;
      return { leap, gy, march };
    }

    function g2d(gy, gm, gd) {
      let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4)
        + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
      d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
      return d;
    }

    function d2g(jdn) {
      let j = 4 * jdn + 139361631;
      j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
      const i = div(mod(j, 1461), 4) * 5 + 308;
      const gd = div(mod(i, 153), 5) + 1;
      const gm = mod(div(i, 153), 12) + 1;
      const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
      return { gy, gm, gd };
    }

    function j2d(jy, jm, jd) {
      const r = jalCal(jy);
      return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
    }

    function d2j(jdn) {
      const g = d2g(jdn);
      let jy = g.gy - 621;
      const r = jalCal(jy);
      const jdn1f = g2d(g.gy, 3, r.march);
      let k = jdn - jdn1f;
      if (k >= 0) {
        if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
        k -= 186;
      } else {
        jy -= 1;
        k += 179;
        if (r.leap === 1) k += 1;
      }
      return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
    }

    function toJalaali(date) {
      return d2j(g2d(date.getFullYear(), date.getMonth() + 1, date.getDate()));
    }

    function toGregorianDate(jy, jm, jd) {
      const g = d2g(j2d(jy, jm, jd));
      return new Date(g.gy, g.gm - 1, g.gd, 12, 0, 0);
    }

    function isLeapJalaaliYear(jy) {
      return jalCal(jy).leap === 0;
    }

    function jalaaliMonthLength(jy, jm) {
      if (jm <= 6) return 31;
      if (jm <= 11) return 30;
      return isLeapJalaaliYear(jy) ? 30 : 29;
    }

    function compareJ(a, b) {
      if (a.jy !== b.jy) return a.jy - b.jy;
      if (a.jm !== b.jm) return a.jm - b.jm;
      return a.jd - b.jd;
    }

    const now = new Date();
    const todayJ = toJalaali(now);
    let viewYear = todayJ.jy;
    let viewMonth = todayJ.jm;

    // Max 3 months ahead for booking
    const maxOffset = 3;
    const monthIndex = (jy, jm) => jy * 12 + (jm - 1);
    const minMonthIdx = monthIndex(todayJ.jy, todayJ.jm);
    const maxMonthIdx = minMonthIdx + maxOffset;

    // Default to first open day (today if not Friday, otherwise next day)
    let selectedDate = { ...todayJ };
    if (toGregorianDate(selectedDate.jy, selectedDate.jm, selectedDate.jd).getDay() === 5) {
      const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      selectedDate = toJalaali(nextDay);
      viewYear = selectedDate.jy;
      viewMonth = selectedDate.jm;
    }
    let selectedSlot = "";

    const WEEKDAY_SLOTS = [
      "09:30", "10:30", "11:30", "12:30",
      "15:30", "16:30", "17:30", "18:30", "19:30", "20:00"
    ];
    const THURSDAY_SLOTS = ["09:30", "10:30", "11:30", "12:30", "13:30"];

    function getFormattedDate(jDate) {
      const g = toGregorianDate(jDate.jy, jDate.jm, jDate.jd);
      const wd = PERSIAN_WEEKDAYS[g.getDay()];
      return `${wd}، ${toFa(jDate.jd)} ${JALALI_MONTHS[jDate.jm - 1]} ${toFa(jDate.jy)}`;
    }

    function isSlotBooked(jDate, slotIdx) {
      const seed = (jDate.jy * 31 + jDate.jm * 17 + jDate.jd * 13) % 7;
      return slotIdx === seed % 5 || (jDate.jd % 3 === 0 && slotIdx === 6);
    }

    function updateSummary() {
      const formatted = getFormattedDate(selectedDate);
      if (selectedDateLabel) selectedDateLabel.textContent = formatted;
      if (summaryDate) summaryDate.textContent = formatted;
      if (summaryTime) summaryTime.textContent = selectedSlot ? `ساعت ${toFa(selectedSlot)}` : "انتخاب نشده";
    }

    function renderSlots() {
      const g = toGregorianDate(selectedDate.jy, selectedDate.jm, selectedDate.jd);
      const dow = g.getDay(); // 4=Thu, 5=Fri
      const slots = dow === 4 ? THURSDAY_SLOTS : WEEKDAY_SLOTS;
      slotsGrid.innerHTML = "";

      let firstAvailable = "";
      slots.forEach((time, idx) => {
        const busy = isSlotBooked(selectedDate, idx);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-btn";
        btn.textContent = toFa(time);
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-label", busy ? `ساعت ${toFa(time)} تکمیل شده` : `ساعت ${toFa(time)}`);

        if (busy) {
          btn.disabled = true;
          btn.setAttribute("aria-checked", "false");
        } else {
          if (!firstAvailable) firstAvailable = time;
          btn.addEventListener("click", () => {
            selectedSlot = time;
            slotsGrid.querySelectorAll(".slot-btn").forEach((el) => {
              const active = el === btn;
              el.classList.toggle("selected", active);
              el.setAttribute("aria-checked", String(active));
            });
            updateSummary();
          });
        }
        slotsGrid.appendChild(btn);
      });

      selectedSlot = firstAvailable;
      if (firstAvailable) {
        const firstBtn = Array.from(slotsGrid.querySelectorAll(".slot-btn")).find((b) => !b.disabled);
        if (firstBtn) {
          firstBtn.classList.add("selected");
          firstBtn.setAttribute("aria-checked", "true");
        }
      }
      updateSummary();
    }

    function renderCalendar() {
      calMonthLabel.textContent = `${JALALI_MONTHS[viewMonth - 1]} ${toFa(viewYear)}`;
      const currentIdx = monthIndex(viewYear, viewMonth);
      if (calPrev) calPrev.disabled = currentIdx <= minMonthIdx;
      if (calNext) calNext.disabled = currentIdx >= maxMonthIdx;

      calGrid.innerHTML = "";

      // Offset so week starts on Saturday (JS getDay(): Sat=6 -> 0, Sun=0 -> 1, ..., Fri=5 -> 6)
      const firstG = toGregorianDate(viewYear, viewMonth, 1);
      const startOffset = (firstG.getDay() + 1) % 7;

      for (let i = 0; i < startOffset; i++) {
        const empty = document.createElement("div");
        empty.className = "cal-day empty";
        calGrid.appendChild(empty);
      }

      const daysInMonth = jalaaliMonthLength(viewYear, viewMonth);
      for (let d = 1; d <= daysInMonth; d++) {
        const jDate = { jy: viewYear, jm: viewMonth, jd: d };
        const g = toGregorianDate(viewYear, viewMonth, d);
        const isFriday = g.getDay() === 5;
        const isPast = compareJ(jDate, todayJ) < 0;
        const isToday = compareJ(jDate, todayJ) === 0;
        const isSelected = compareJ(jDate, selectedDate) === 0;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cal-day";
        btn.textContent = toFa(d);

        if (isToday) {
          btn.classList.add("today");
          const dot = document.createElement("span");
          dot.className = "cal-dot";
          btn.appendChild(dot);
        }
        if (isFriday) {
          btn.classList.add("friday");
          btn.title = "جمعه - تعطیل";
        }
        if (isPast || isFriday) {
          btn.disabled = true;
        }
        if (isSelected) {
          btn.classList.add("selected");
          btn.setAttribute("aria-pressed", "true");
        } else {
          btn.setAttribute("aria-pressed", "false");
        }

        btn.addEventListener("click", () => {
          selectedDate = jDate;
          renderCalendar();
          renderSlots();
          feedback.classList.remove("show");
        });

        calGrid.appendChild(btn);
      }
    }

    if (calPrev) {
      calPrev.addEventListener("click", () => {
        if (monthIndex(viewYear, viewMonth) <= minMonthIdx) return;
        viewMonth -= 1;
        if (viewMonth < 1) {
          viewMonth = 12;
          viewYear -= 1;
        }
        renderCalendar();
      });
    }

    if (calNext) {
      calNext.addEventListener("click", () => {
        if (monthIndex(viewYear, viewMonth) >= maxMonthIdx) return;
        viewMonth += 1;
        if (viewMonth > 12) {
          viewMonth = 1;
          viewYear += 1;
        }
        renderCalendar();
      });
    }

    renderCalendar();
    renderSlots();

    // Booking form submit with receipt
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("booking-name")?.value || "").trim();
      const phone = (document.getElementById("booking-phone")?.value || "").trim();
      const service = document.getElementById("booking-service")?.value || "مشاوره تخصصی";
      if (!selectedSlot) {
        feedback.textContent = "لطفاً ابتدا یکی از ساعت‌های خالی را از تقویم انتخاب کنید.";
        feedback.classList.add("show");
        return;
      }
      const code = `SPR-${toFa(Math.floor(1000 + Math.random() * 9000))}`;
      const dateStr = getFormattedDate(selectedDate);
      feedback.innerHTML =
        `<strong>نوبت شما ثبت شد (کد پیگیری: ${code})</strong><br>` +
        `${name || "مراجع گرامی"} عزیز، نوبت «${service}» برای <strong>${dateStr} ساعت ${toFa(selectedSlot)}</strong> با شماره <bdi dir="ltr">${phone}</bdi> رزرو شد. پذیرش کلینیک سپهر پیش از مراجعه برای تایید نهایی تماس می‌گیرد.`;
      feedback.classList.add("show");
      form.reset();
    });
  }
});
