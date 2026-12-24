// Cut from oasis.js on 2026-12-24: the footer's second line under "Take care.", by the visitor's clock.
  // 2. A line for the time of day
  const hour = new Date().getHours();
  const care = document.querySelector(".footer .take-care");
  const note = hour < 5 ? "It’s late. Be gentle with yourself."
    : hour < 12 ? "Have a good morning."
    : hour >= 18 ? "Rest well tonight." : "";
  if (care && note) {
    const p = document.createElement("p");
    p.className = "late-note";
    p.textContent = note;
    care.after(p);
  }

