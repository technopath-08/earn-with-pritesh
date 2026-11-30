// ==========================================================================
// Earn With Pritesh — Public Application Logic (Supabase-Backed)
// ==========================================================================

import { supabase, isSupabaseConfigured } from "./supabase-client.js?v=2";

const PENDING_STORIES_KEY = "ewp_pending_stories";

const FALLBACK_STORIES = [
  {
    name: "Ananya Das",
    comment:
      "Pritesh's mentorship gave me a clear daily routine and helped me build consistent side income alongside my college studies.",
    role: "B.Sc. Student",
  },
  {
    name: "Smita Patra",
    comment:
      "Starting from home felt intimidating, but the 1-on-1 intro call and patient follow-ups made every daily task simple to follow.",
    role: "Homemaker",
  },
  {
    name: "Ramesh Kulkarni",
    comment:
      "Zero fluff and honest guidance. The evening routine fit right around my full-time job without any stress.",
    role: "IT Analyst",
  },
];

let cachedApprovedStories = [];
let hasLiveStoriesLoaded = false;

/**
 * Validate that a URL uses http: or https: before assigning to image src or links.
 */
export function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim(), window.location.href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Validate and normalize the mentorship application form fields.
 * Enforces 18+ age gate, email regex, and +91 Indian mobile normalization.
 */
export function validateLeadForm(form) {
  const status = document.getElementById("status");
  const ageEl = form.querySelector("#age");
  const ageTrigger = document.getElementById("ageGroupTrigger");
  const emailEl = form.querySelector("#email");
  const phoneEl = form.querySelector("#phone");

  const showError = (fieldEl, message) => {
    if (status) {
      status.textContent = message;
      status.className = "form-status form-status--error";
      status.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const visualTarget =
      fieldEl && fieldEl.id === "age" && ageTrigger ? ageTrigger : fieldEl;
    if (visualTarget) {
      if (visualTarget.classList.contains("custom-select-trigger")) {
        visualTarget.classList.add("is-invalid");
      } else {
        visualTarget.style.borderColor = "#DC2626";
      }
      visualTarget.focus();
    }
    return false;
  };

  if (status) {
    status.textContent = "";
    status.className = "form-status";
  }
  ageTrigger?.classList.remove("is-invalid");
  [ageEl, emailEl, phoneEl].forEach((el) => {
    if (el) el.style.borderColor = "";
  });

  // Age Group Validation
  const allowedAgeGroups = new Set([
    "18–24",
    "25–34",
    "35–44",
    "45+",
    "18-24",
    "25-34",
    "35-44",
  ]);
  const selectedAgeGroup = String(ageEl?.value || "").trim();
  if (!selectedAgeGroup || !allowedAgeGroups.has(selectedAgeGroup)) {
    return showError(ageEl, "Please select your age group.");
  }

  // Email Validation
  const email = emailEl.value.trim();
  const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  if (!emailPattern.test(email)) {
    return showError(emailEl, "Please enter a valid email address.");
  }
  emailEl.value = email;

  // Phone Validation & Normalization
  let phoneInput = phoneEl.value.trim();
  if (!phoneInput.startsWith("+")) {
    phoneInput = "+91" + phoneInput;
  }
  phoneInput = phoneInput.replace(/[\s\-()]/g, "");

  const match = phoneInput.match(/^(\+\d{1,4})(\d{10,15})$/);
  if (!match) {
    return showError(
      phoneEl,
      "Please enter a valid phone number with country code."
    );
  }

  const countryCode = match[1];
  const numberPart = match[2];

  if (countryCode === "+91") {
    if (numberPart.length !== 10 || !/^[6-9]\d{9}$/.test(numberPart)) {
      return showError(
        phoneEl,
        "For India (+91), phone number must be 10 digits starting with 6-9."
      );
    }
  }

  phoneEl.value = `${countryCode}${numberPart}`;
  return true;
}

/**
 * Initialize responsive navbar drawer toggle.
 */
function initNavbar() {
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (!navToggle || !mobileDrawer) return;

  const closeDrawer = () => {
    mobileDrawer.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = mobileDrawer.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mobileDrawer.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", closeDrawer);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });
}

/**
 * Initialize "Pre-fill this profile" buttons to populate #profession and scroll to #apply.
 */
function initProfileSelection() {
  const buttons = document.querySelectorAll("[data-track-profession]");
  if (!buttons.length) return;

  const professionInput = document.getElementById("profession");
  const applySection = document.getElementById("apply");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const trackName = btn.dataset.trackProfession;
      if (professionInput) {
        professionInput.value = trackName;
      }
      if (applySection) {
        applySection.scrollIntoView({ behavior: "smooth" });
      }
      setTimeout(() => {
        document.getElementById("name")?.focus();
      }, 350);
    });
  });
}

/**
 * Highlight active section link in navbar on scroll and click via IntersectionObserver.
 */
function initScrollSpy() {
  const sectionIds = ["curriculum", "who-its-for", "stories", "faq", "apply"];
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (!navLinks.length) return;

  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (!sections.length) return;

  const setActiveLink = (activeId) => {
    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href").slice(1);
      link.classList.toggle("active", targetId === activeId);
    });
  };

  const syncActiveSection = () => {
    if (window.scrollY < 140) {
      setActiveLink("");
      return;
    }
    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 24
    ) {
      setActiveLink(sections[sections.length - 1].id);
      return;
    }
    let currentId = "";
    const thresholdY = 140;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= thresholdY) {
        currentId = section.id;
      }
    }
    setActiveLink(currentId);
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href").slice(1);
      setActiveLink(targetId);
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      () => {
        syncActiveSection();
      },
      {
        rootMargin: "-140px 0px -45% 0px",
        threshold: [0, 0.1, 0.5],
      }
    );
    sections.forEach((section) => observer.observe(section));
  }

  window.addEventListener("scroll", syncActiveSection, { passive: true });
  window.addEventListener("hashchange", syncActiveSection);
  syncActiveSection();
}

/**
 * LocalStorage helpers for optimistic pending stories submitted by this browser.
 */
function readPendingStories() {
  try {
    const raw = localStorage.getItem(PENDING_STORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.name === "string" &&
        typeof item.comment === "string" &&
        item.comment.trim().length > 0
    );
  } catch {
    return [];
  }
}

function writePendingStories(items) {
  try {
    localStorage.setItem(PENDING_STORIES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

function buildStoryCard({ name, comment, role, pending }) {
  const card = document.createElement("article");
  card.className = "testimonial-card";

  const top = document.createElement("div");

  if (pending) {
    const pendingBadge = document.createElement("span");
    pendingBadge.className = "pending-story-badge";
    pendingBadge.textContent = "Pending Review • Visible only to you";
    top.appendChild(pendingBadge);
  }

  const quoteMark = document.createElement("div");
  quoteMark.className = "testimonial-quote-mark";
  quoteMark.setAttribute("aria-hidden", "true");
  quoteMark.textContent = "“";

  const quote = document.createElement("p");
  quote.className = "testimonial-quote";
  quote.textContent = String(comment || "").trim();

  top.appendChild(quoteMark);
  top.appendChild(quote);

  const footer = document.createElement("div");
  footer.className = "testimonial-footer";

  const author = document.createElement("span");
  author.className = "testimonial-author";
  author.textContent =
    name && String(name).trim() ? String(name).trim() : "Cohort Member";

  const meta = document.createElement("span");
  meta.className = "testimonial-meta";
  meta.textContent =
    role && String(role).trim()
      ? String(role).trim()
      : "Cohort Member";

  footer.appendChild(author);
  footer.appendChild(meta);
  card.appendChild(top);
  card.appendChild(footer);

  return card;
}

/**
 * Render approved (or fallback) stories followed by this user's pending stories on the rightmost end.
 */
function renderStoriesList(approvedItems, scrollToRightmost = false) {
  const list = document.getElementById("testimonialsList");
  if (!list) return;

  const baseStories =
    approvedItems && approvedItems.length ? approvedItems : FALLBACK_STORIES;

  let pendingStories = readPendingStories();
  if (hasLiveStoriesLoaded && approvedItems.length && pendingStories.length) {
    const approvedSet = new Set(
      approvedItems.map(
        (s) =>
          `${String(s.name).trim().toLowerCase()}||${String(s.comment).trim().toLowerCase()}`
      )
    );
    const pruned = pendingStories.filter(
      (p) =>
        !approvedSet.has(
          `${String(p.name).trim().toLowerCase()}||${String(p.comment).trim().toLowerCase()}`
        )
    );
    if (pruned.length !== pendingStories.length) {
      pendingStories = pruned;
      writePendingStories(pruned);
    }
  }

  list.textContent = "";
  baseStories.forEach((story) => {
    list.appendChild(buildStoryCard({ ...story, pending: false }));
  });
  pendingStories.forEach((story) => {
    list.appendChild(buildStoryCard({ ...story, pending: true }));
  });

  if (scrollToRightmost) {
    requestAnimationFrame(() => {
      list.scrollTo({ left: list.scrollWidth, behavior: "smooth" });
    });
  }
}

/**
 * Load live approved stories from Supabase and append optimistic pending items.
 */
async function loadDynamicStories() {
  const list = document.getElementById("testimonialsList");
  if (!list) return;

  if (!isSupabaseConfigured() || !supabase) {
    hasLiveStoriesLoaded = false;
    cachedApprovedStories = [];
    renderStoriesList([], false);
    return;
  }

  try {
    const { data, error } = await supabase
      .from("testimonials")
      .select("id, name, role, comment, created_at")
      .eq("status", "Approved")
      .order("created_at", { ascending: true });

    if (error) throw error;

    const approved = Array.isArray(data)
      ? data
          .filter((row) => row && String(row.comment || "").trim().length > 0)
          .map((row) => ({
            name: String(row.name || "").trim() || "Cohort Member",
            comment: String(row.comment || "").trim(),
            role: String(row.role || "").trim() || "Cohort Member",
          }))
      : [];

    hasLiveStoriesLoaded = true;
    cachedApprovedStories = approved;
    renderStoriesList(approved, false);
  } catch (err) {
    console.warn("Using fallback testimonials:", err);
    hasLiveStoriesLoaded = false;
    cachedApprovedStories = [];
    renderStoriesList([], false);
  }
}

/**
 * Initialize horizontal snap-scrolling stories carousel with 4.5s auto-advance and arrow controls.
 */
function initStoriesCarousel() {
  const list = document.getElementById("testimonialsList");
  const prevBtn = document.getElementById("storiesPrevBtn");
  const nextBtn = document.getElementById("storiesNextBtn");
  if (!list) return;

  const getStepWidth = () => {
    const firstCard = list.querySelector(".testimonial-card");
    if (!firstCard) return 320;
    const style = getComputedStyle(list);
    const gap = parseFloat(style.columnGap || style.gap) || 20;
    return firstCard.getBoundingClientRect().width + gap;
  };

  const scrollStep = (direction) => {
    const step = getStepWidth();
    if (direction > 0) {
      if (list.scrollLeft + list.clientWidth >= list.scrollWidth - 8) {
        list.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        list.scrollBy({ left: step, behavior: "smooth" });
      }
    } else {
      if (list.scrollLeft <= 8) {
        list.scrollTo({ left: list.scrollWidth, behavior: "smooth" });
      } else {
        list.scrollBy({ left: -step, behavior: "smooth" });
      }
    }
  };

  let timerId = null;
  let isPaused = false;

  const stopAutoScroll = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const startAutoScroll = () => {
    stopAutoScroll();
    timerId = setInterval(() => {
      if (!isPaused) {
        scrollStep(1);
      }
    }, 4500);
  };

  const pause = () => {
    isPaused = true;
  };
  const resume = () => {
    isPaused = false;
  };

  list.addEventListener("mouseenter", pause);
  list.addEventListener("mouseleave", resume);
  list.addEventListener("focusin", pause);
  list.addEventListener("focusout", (e) => {
    if (!list.contains(e.relatedTarget)) resume();
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      scrollStep(-1);
      startAutoScroll();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      scrollStep(1);
      startAutoScroll();
    });
  }

  startAutoScroll();
}

/**
 * Initialize "Share Your Experience" modal and Supabase + optimistic localStorage persistence.
 */
function initReviewModal() {
  const modal = document.getElementById("reviewModal");
  const openBtn = document.getElementById("openReviewModalBtn");
  const closeBtn = document.getElementById("closeReviewModalBtn");
  const form = document.getElementById("experienceForm");
  if (!modal || !form) return;

  const submitBtn = document.getElementById("reviewSubmitBtn");
  const statusEl = document.getElementById("reviewModalStatus");

  const openModal = (e) => {
    if (e) e.preventDefault();
    statusEl.textContent = "";
    statusEl.className = "form-status";
    modal.classList.add("open");
    document.getElementById("reviewName")?.focus();
  };

  const closeModal = () => {
    modal.classList.remove("open");
  };

  openBtn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("reviewName");
    const roleInput = document.getElementById("reviewRole");
    const commentInput = document.getElementById("reviewComment");

    const name = nameInput.value.trim();
    const role = roleInput?.value.trim() || "Cohort Member";
    const comment = commentInput.value.trim();

    if (!name || !comment) {
      statusEl.textContent = "Please enter your name and story.";
      statusEl.className = "form-status form-status--error";
      return;
    }

    if (!isSupabaseConfigured() || !supabase) {
      statusEl.textContent =
        "Database is not configured yet. Please add your Supabase credentials in supabase-client.js.";
      statusEl.className = "form-status form-status--error";
      return;
    }

    statusEl.textContent = "Submitting your story...";
    statusEl.className = "form-status";
    submitBtn.disabled = true;

    try {
      const { error } = await supabase
        .from("testimonials")
        .insert([{ name, role, comment }]);
      if (error) throw error;

      const pendingItems = readPendingStories();
      pendingItems.push({
        name,
        role,
        comment,
        pending: true,
        submittedAt: Date.now(),
      });
      writePendingStories(pendingItems);

      form.reset();
      statusEl.textContent =
        "Thank you! Your story has been added to the carousel while awaiting review.";
      statusEl.className = "form-status form-status--success";

      renderStoriesList(cachedApprovedStories, true);
      setTimeout(() => {
        closeModal();
        renderStoriesList(cachedApprovedStories, true);
      }, 1100);
    } catch (err) {
      console.error("Review submission error:", err);
      statusEl.textContent = err?.message
        ? `Submission failed: ${err.message}`
        : "Could not submit right now. Please try again later.";
      statusEl.className = "form-status form-status--error";
    } finally {
      submitBtn.disabled = false;
    }
  });
}

/**
 * Load optional verified proof screenshots from Supabase (hidden when empty/unconfigured).
 */
async function loadProofGallery() {
  const block = document.getElementById("proofBlock");
  const grid = document.getElementById("proofGrid");
  if (!block || !grid) return;

  if (!isSupabaseConfigured() || !supabase) {
    block.style.display = "none";
    return;
  }

  try {
    const { data, error } = await supabase
      .from("proof_screenshots")
      .select("id, image_url, caption, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const validItems = Array.isArray(data)
      ? data.filter((item) => item && isSafeHttpUrl(item.image_url))
      : [];

    if (!validItems.length) {
      block.style.display = "none";
      return;
    }

    grid.textContent = "";
    validItems.forEach(({ image_url, caption }) => {
      const card = document.createElement("article");
      card.className = "proof-card";

      const frame = document.createElement("div");
      frame.className = "proof-frame";

      const media = document.createElement("div");
      media.className = "proof-media";
      const img = document.createElement("img");
      img.src = image_url;
      img.alt = caption ? String(caption) : "Mentee progress snapshot";
      img.loading = "lazy";
      media.appendChild(img);
      frame.appendChild(media);

      const capWrap = document.createElement("div");
      capWrap.className = "proof-caption-wrap";
      const cap = document.createElement("p");
      cap.className = "proof-caption";
      cap.textContent =
        caption && String(caption).trim()
          ? String(caption).trim()
          : "Mentee progress milestone";
      capWrap.appendChild(cap);

      card.appendChild(frame);
      card.appendChild(capWrap);
      grid.appendChild(card);
    });

    block.style.display = "block";
  } catch (err) {
    console.warn("Proof gallery hidden (offline or empty):", err);
    block.style.display = "none";
  }
}

function initProofLightbox() {
  const grid = document.getElementById("proofGrid");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  if (!grid || !lightbox || !lightboxImg) return;

  const close = () => {
    lightbox.classList.remove("open");
    lightboxImg.src = "";
  };

  grid.addEventListener("click", (e) => {
    if (e.target.tagName === "IMG" && isSafeHttpUrl(e.target.src)) {
      lightboxImg.src = e.target.src;
      lightbox.classList.add("open");
    }
  });

  lightbox.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) close();
  });
}

/**
 * Initialize FAQ accordion toggles.
 */
function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    const icon = item.querySelector(".faq-icon");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      items.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
        const otherIcon = other.querySelector(".faq-icon");
        if (otherIcon) otherIcon.textContent = "+";
      });

      if (willOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        if (icon) icon.textContent = "−";
      }
    });
  });
}

/**
 * Custom accessible Age Group dropdown backed by hidden input #age.
 */
let resetAgeGroupDropdownFn = () => {};

function initAgeGroupDropdown() {
  const container = document.getElementById("ageDropdown");
  const hiddenInput = document.getElementById("age");
  const trigger = document.getElementById("ageGroupTrigger");
  const displayEl = document.getElementById("ageGroupDisplay");
  const menu = document.getElementById("ageGroupMenu");
  if (!container || !hiddenInput || !trigger || !displayEl || !menu) return;

  const options = Array.from(menu.querySelectorAll(".custom-select-option"));
  let focusedIndex = -1;

  const setFocusedIndex = (idx) => {
    options.forEach((opt, i) => {
      opt.classList.toggle("is-focused", i === idx);
    });
    focusedIndex = idx;
    if (idx >= 0 && options[idx]) {
      options[idx].focus();
    }
  };

  const openMenu = (startIdx) => {
    container.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");
    const selectedIdx = options.findIndex(
      (opt) => opt.getAttribute("aria-selected") === "true"
    );
    const initialIdx =
      typeof startIdx === "number" ? startIdx : selectedIdx >= 0 ? selectedIdx : 0;
    setFocusedIndex(initialIdx);
  };

  const closeMenu = (restoreFocus = false) => {
    if (!container.classList.contains("open")) return;
    container.classList.remove("open");
    trigger.setAttribute("aria-expanded", "false");
    options.forEach((opt) => opt.classList.remove("is-focused"));
    focusedIndex = -1;
    if (restoreFocus) trigger.focus();
  };

  const selectOption = (opt) => {
    const value = opt.dataset.value || "";
    hiddenInput.value = value;
    displayEl.textContent = value || "Select your age group";
    trigger.classList.toggle("is-placeholder", !value);
    trigger.classList.remove("is-invalid");
    options.forEach((item) => {
      item.setAttribute("aria-selected", String(item === opt));
    });
    closeMenu(true);
  };

  resetAgeGroupDropdownFn = () => {
    hiddenInput.value = "";
    displayEl.textContent = "Select your age group";
    trigger.classList.add("is-placeholder");
    trigger.classList.remove("is-invalid");
    options.forEach((item) => item.setAttribute("aria-selected", "false"));
    closeMenu(false);
  };

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    if (container.classList.contains("open")) {
      closeMenu(false);
    } else {
      openMenu();
    }
  });

  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openMenu();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openMenu(options.length - 1);
    }
  });

  options.forEach((opt, idx) => {
    opt.addEventListener("click", (e) => {
      e.stopPropagation();
      selectOption(opt);
    });
    opt.addEventListener("mouseenter", () => {
      focusedIndex = idx;
      options.forEach((item, i) => item.classList.toggle("is-focused", i === idx));
    });
  });

  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((focusedIndex + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((focusedIndex - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusedIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocusedIndex(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (focusedIndex >= 0 && options[focusedIndex]) {
        selectOption(options[focusedIndex]);
      }
    } else if (e.key === "Tab") {
      closeMenu(false);
    }
  });

  document.addEventListener("click", (e) => {
    if (!container.contains(e.target)) {
      closeMenu(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && container.classList.contains("open")) {
      closeMenu(true);
    }
  });
}

/**
 * Initialize embedded mentorship application form submission via Supabase.
 */
function initEmbeddedApplyForm() {
  const form = document.getElementById("mentorship-form");
  if (!form) return;

  const submitBtn = document.getElementById("submit-btn");
  const statusEl = document.getElementById("status");
  const confirmationCard = document.getElementById("applyConfirmation");
  const confirmFirstName = document.getElementById("confirmFirstName");
  const resetBtn = document.getElementById("resetApplyBtn");
  const ageTrigger = document.getElementById("ageGroupTrigger");
  const originalSubmitLabel = submitBtn ? submitBtn.textContent : "Apply for Free Mentorship";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const requiredInputs = form.querySelectorAll("[required]");
    for (const field of requiredInputs) {
      if (!field.value.trim()) {
        statusEl.textContent = "Please complete all required fields.";
        statusEl.className = "form-status form-status--error";
        if (field.id === "age" && ageTrigger) {
          ageTrigger.classList.add("is-invalid");
          ageTrigger.focus();
        } else {
          field.style.borderColor = "#DC2626";
          field.focus();
        }
        return;
      }
      if (field.id === "age" && ageTrigger) {
        ageTrigger.classList.remove("is-invalid");
      } else {
        field.style.borderColor = "";
      }
    }

    if (!validateLeadForm(form)) {
      return;
    }

    if (!isSupabaseConfigured() || !supabase) {
      statusEl.textContent =
        "Database is not configured yet. Please add your Supabase keys in supabase-client.js.";
      statusEl.className = "form-status form-status--error";
      return;
    }

    const payload = {
      name: form.querySelector("#name").value.trim(),
      age: form.querySelector("#age").value.trim(),
      city: form.querySelector("#city").value.trim(),
      phone: form.querySelector("#phone").value.trim(),
      email: form.querySelector("#email").value.trim(),
      profession: form.querySelector("#profession").value.trim(),
      reason: (form.querySelector("#reason")?.value || "").trim() || "",
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting Application...";
    statusEl.textContent = "";
    statusEl.className = "form-status";

    try {
      const { error } = await supabase.from("leads").insert([payload]);
      if (error) throw error;

      const firstName = payload.name.split(/\s+/)[0] || "Friend";
      if (confirmFirstName) {
        confirmFirstName.textContent = firstName;
      }

      form.style.display = "none";
      confirmationCard?.classList.add("visible");
      form.reset();
      resetAgeGroupDropdownFn();
      statusEl.textContent = "";
    } catch (err) {
      console.error("Lead submission error:", err);
      statusEl.textContent = err?.message
        ? `Submission failed: ${err.message}`
        : "Could not submit your application right now. Please try again shortly.";
      statusEl.className = "form-status form-status--error";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalSubmitLabel;
    }
  });

  resetBtn?.addEventListener("click", () => {
    confirmationCard?.classList.remove("visible");
    form.reset();
    resetAgeGroupDropdownFn();
    statusEl.textContent = "";
    statusEl.className = "form-status";
    form.style.display = "block";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initProfileSelection();
  initScrollSpy();
  initFaqAccordion();
  initAgeGroupDropdown();
  initEmbeddedApplyForm();
  initReviewModal();
  initStoriesCarousel();
  initProofLightbox();
  loadDynamicStories();
  loadProofGallery();
});

window.EWP = {
  isSafeHttpUrl,
  validateLeadForm,
};
