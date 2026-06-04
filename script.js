/**
 * PathoConnect – script.js
 * Handles: navbar, dark mode, smooth animations, form validation,
 *          counter, accordion FAQ, scroll-to-top, file upload UI,
 *          success modal, email template generation, localStorage.
 */

/* =====================================================
   1. DOM REFERENCES
   ===================================================== */
const navbar       = document.getElementById('navbar');
const hamburger    = document.getElementById('hamburger');
const navLinks     = document.getElementById('navLinks');
const darkToggle   = document.getElementById('darkToggle');
const darkIcon     = document.getElementById('darkIcon');
const scrollTopBtn = document.getElementById('scrollTopBtn');
const bookingForm  = document.getElementById('bookingForm');
const submitBtn    = document.getElementById('submitBtn');
const btnText      = document.getElementById('btnText');
const btnLoader    = document.getElementById('btnLoader');
const successModal = document.getElementById('successModal');
const adminPanel   = document.getElementById('adminPanel');
const emailTpl     = document.getElementById('emailTemplate');
const fileDrop     = document.getElementById('fileDrop');
const fileInput    = document.getElementById('prescription');
const fileNameDisp = document.getElementById('fileNameDisplay');

/* =====================================================
   2. NAVBAR – SCROLL & HAMBURGER
   ===================================================== */
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  scrollTopBtn.classList.toggle('show', window.scrollY > 400);
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

// Close mobile menu on nav link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/* =====================================================
   3. DARK MODE TOGGLE (with localStorage persistence)
   ===================================================== */
const DARK_KEY = 'pathoconnect_dark';

function applyDarkMode(isDark) {
  document.body.classList.toggle('dark', isDark);
  darkIcon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

// Restore preference
const savedDark = localStorage.getItem(DARK_KEY) === 'true';
applyDarkMode(savedDark);

darkToggle.addEventListener('click', () => {
  const isDark = !document.body.classList.contains('dark');
  applyDarkMode(isDark);
  localStorage.setItem(DARK_KEY, isDark);
});

/* =====================================================
   4. SCROLL TO TOP
   ===================================================== */
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* =====================================================
   5. ANIMATED STATISTICS COUNTER
   ===================================================== */
const statNums = document.querySelectorAll('.stat-num');
let statsStarted = false;

function animateCounter(el, target, duration = 2000) {
  const start    = performance.now();
  const startVal = 0;

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(startVal + (target - startVal) * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function startCounters() {
  if (statsStarted) return;
  statsStarted = true;
  statNums.forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    animateCounter(el, target);
  });
}

// Trigger when hero stats section enters viewport
const statsObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) startCounters();
}, { threshold: 0.4 });
const heroStats = document.getElementById('heroStats');
if (heroStats) statsObserver.observe(heroStats);

/* =====================================================
   6. SCROLL-TRIGGERED ANIMATIONS
   ===================================================== */
const animElements = document.querySelectorAll('.animate-on-scroll');

const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger each visible element slightly
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, 60 * (Array.from(animElements).indexOf(entry.target) % 4));
      scrollObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

animElements.forEach(el => scrollObserver.observe(el));

/* =====================================================
   7. FAQ ACCORDION
   ===================================================== */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item     = btn.parentElement;
    const isOpen   = item.classList.contains('open');

    // Close all others
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    document.querySelectorAll('.faq-question').forEach(b => b.setAttribute('aria-expanded', 'false'));

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* =====================================================
   8. FILE UPLOAD UI
   ===================================================== */
if (fileDrop && fileInput) {
  fileDrop.addEventListener('click', (e) => {
    // Don't trigger if label inside was clicked
    if (e.target.classList.contains('file-link') || e.target === fileInput) return;
    fileInput.click();
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
      fileNameDisp.textContent = '✓ ' + fileInput.files[0].name;
      fileDrop.classList.add('dragging');
    }
  });

  // Drag & drop
  fileDrop.addEventListener('dragover', (e) => {
    e.preventDefault();
    fileDrop.classList.add('dragging');
  });
  fileDrop.addEventListener('dragleave', () => fileDrop.classList.remove('dragging'));
  fileDrop.addEventListener('drop', (e) => {
    e.preventDefault();
    fileDrop.classList.remove('dragging');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      // Transfer to input (as much as the browser allows without a real backend)
      fileNameDisp.textContent = '✓ ' + files[0].name;
    }
  });
}

/* =====================================================
   9. FORM VALIDATION
   ===================================================== */
function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById('err-' + fieldId);
  if (field)  field.classList.add('error');
  if (error)  error.textContent = message;
}

function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById('err-' + fieldId);
  if (field)  field.classList.remove('error');
  if (error)  error.textContent = '';
}

function clearAllErrors() {
  ['fullName','mobile','email','city','testRequired'].forEach(clearError);
}

function validateForm() {
  clearAllErrors();
  let valid = true;

  const fullName    = document.getElementById('fullName').value.trim();
  const mobile      = document.getElementById('mobile').value.trim();
  const email       = document.getElementById('email').value.trim();
  const city        = document.getElementById('city').value.trim();
  const testRequired= document.getElementById('testRequired').value.trim();

  if (!fullName) {
    showError('fullName', 'Full name is required.');
    valid = false;
  } else if (fullName.length < 2) {
    showError('fullName', 'Name must be at least 2 characters.');
    valid = false;
  }

  if (!mobile) {
    showError('mobile', 'Mobile number is required.');
    valid = false;
  } else if (!/^\d{10}$/.test(mobile)) {
    showError('mobile', 'Enter a valid 10-digit mobile number.');
    valid = false;
  }

  if (!email) {
    showError('email', 'Email address is required.');
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('email', 'Enter a valid email address.');
    valid = false;
  }

  if (!city) {
    showError('city', 'City is required.');
    valid = false;
  }

  if (!testRequired) {
    showError('testRequired', 'Please mention the test(s) you need.');
    valid = false;
  }

  return valid;
}

// Live clear errors on input
['fullName','mobile','email','city','testRequired'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => clearError(id));
});

/* =====================================================
   10. EMAIL TEMPLATE GENERATOR
   ===================================================== */
function generateEmailTemplate(data) {
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true });
  return `
TO: support@pathoconnect.in
SUBJECT: New Test Request – ${data.testRequired} (${data.city})

─────────────────────────────────────────
  PATHOCONNECT – NEW TEST REQUEST
  Received: ${now} IST
─────────────────────────────────────────

PATIENT DETAILS
───────────────
Name         : ${data.fullName}
Mobile       : +91 ${data.mobile}
Email        : ${data.email}
City         : ${data.city}

TEST DETAILS
────────────
Test Required: ${data.testRequired}
Prescription : ${data.prescription || 'Not uploaded'}
Notes        : ${data.notes || '—'}

─────────────────────────────────────────
ACTION REQUIRED:
  → Contact patient within 2 business hours
  → Compare prices from partner labs in ${data.city}
  → Share best available option via call / WhatsApp
─────────────────────────────────────────

This is an auto-generated email template.
For EmailJS integration, configure the
service in script.js → sendEmailViaEmailJS().
`.trim();
}

/**
 * EmailJS Integration Stub
 * ─────────────────────────────────────────────────────
 * To enable real email sending:
 *  1. Sign up at https://www.emailjs.com
 *  2. Create a Service, Template, and get your Public Key
 *  3. Uncomment and fill in the values below
 *  4. Add <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
 *     in index.html before </body>
 */
function sendEmailViaEmailJS(data) {
  // emailjs.init('YOUR_PUBLIC_KEY');
  // return emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
  //   from_name  : data.fullName,
  //   mobile     : data.mobile,
  //   email      : data.email,
  //   city       : data.city,
  //   test       : data.testRequired,
  //   notes      : data.notes,
  //   to_email   : 'admin@pathoconnect.in',
  // });
  return Promise.resolve(); // stub — remove when EmailJS is configured
}

/* =====================================================
   11. LOCALSTORAGE – SAVE & RESTORE DRAFT
   ===================================================== */
const DRAFT_KEY = 'pathoconnect_draft';

function saveDraft() {
  const draft = {
    fullName    : document.getElementById('fullName').value,
    mobile      : document.getElementById('mobile').value,
    email       : document.getElementById('email').value,
    city        : document.getElementById('city').value,
    testRequired: document.getElementById('testRequired').value,
    notes       : document.getElementById('notes').value,
  };
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

function restoreDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (!draft) return;
    if (draft.fullName)     document.getElementById('fullName').value     = draft.fullName;
    if (draft.mobile)       document.getElementById('mobile').value       = draft.mobile;
    if (draft.email)        document.getElementById('email').value        = draft.email;
    if (draft.city)         document.getElementById('city').value         = draft.city;
    if (draft.testRequired) document.getElementById('testRequired').value = draft.testRequired;
    if (draft.notes)        document.getElementById('notes').value        = draft.notes;
  } catch (_) { /* ignore */ }
}

function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

// Restore any saved draft on load
restoreDraft();

// Auto-save draft as user types
['fullName','mobile','email','city','testRequired','notes'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', saveDraft);
});

/* =====================================================
   12. FORM SUBMISSION
   ===================================================== */
bookingForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  // Gather data
  const formData = {
    fullName    : document.getElementById('fullName').value.trim(),
    mobile      : document.getElementById('mobile').value.trim(),
    email       : document.getElementById('email').value.trim(),
    city        : document.getElementById('city').value.trim(),
    testRequired: document.getElementById('testRequired').value.trim(),
    notes       : document.getElementById('notes').value.trim(),
    prescription: fileInput.files.length > 0 ? fileInput.files[0].name : null,
  };

  // Show loading state
  btnText.classList.add('hidden');
  btnLoader.classList.remove('hidden');
  submitBtn.disabled = true;

  // Simulate network delay (replace with real EmailJS call)
  await new Promise(res => setTimeout(res, 1800));
  await sendEmailViaEmailJS(formData); // stub

  // Generate & show email template in admin panel
  const emailContent = generateEmailTemplate(formData);
  emailTpl.textContent = emailContent;
  adminPanel.classList.remove('hidden');

  // Populate modal
  document.getElementById('modalName').textContent  = formData.fullName;
  document.getElementById('modalPhone').textContent = '+91 ' + formData.mobile;
  document.getElementById('modalTest').textContent  = formData.testRequired;
  document.getElementById('modalCity').textContent  = formData.city;

  // Reset button state
  btnText.classList.remove('hidden');
  btnLoader.classList.add('hidden');
  submitBtn.disabled = false;

  // Show success modal
  successModal.classList.remove('hidden');

  // Clear form & draft
  bookingForm.reset();
  fileNameDisp.textContent = '';
  fileDrop.classList.remove('dragging');
  clearDraft();
});

/* =====================================================
   13. MODAL CLOSE
   ===================================================== */
window.closeModal = function () {
  successModal.classList.add('hidden');
};

// Close modal on overlay click
successModal.addEventListener('click', (e) => {
  if (e.target === successModal) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !successModal.classList.contains('hidden')) closeModal();
});

/* =====================================================
   14. COPY EMAIL TEMPLATE
   ===================================================== */
window.copyEmail = function () {
  navigator.clipboard.writeText(emailTpl.textContent).then(() => {
    const btn = document.querySelector('.btn-copy');
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
    setTimeout(() => {
      btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy Email';
    }, 2000);
  }).catch(() => {
    // Fallback for older browsers
    const range = document.createRange();
    range.selectNode(emailTpl);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    document.execCommand('copy');
    window.getSelection().removeAllRanges();
  });
};

/* =====================================================
   15. SET FOOTER YEAR
   ===================================================== */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* =====================================================
   16. ACTIVE NAV LINK ON SCROLL
   ===================================================== */
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - var_navH() - 20;
    if (window.scrollY >= top) current = sec.getAttribute('id');
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active-link', a.getAttribute('href') === '#' + current);
  });
}, { passive: true });

function var_navH() { return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70; }
