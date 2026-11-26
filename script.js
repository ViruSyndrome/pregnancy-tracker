// Cookie Consent — Accept grants analytics/ads storage
function grantPwtConsent() {
  if (typeof gtag === 'function') {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      analytics_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
  }
}

function acceptCookies() {
  try { localStorage.setItem('cookieConsent', 'true'); } catch (e) {}
  var banner = document.getElementById('cookieConsent');
  if (banner) banner.classList.add('hidden');
  grantPwtConsent();
}
window.acceptCookies = acceptCookies;

function initCookieBanner() {
  var consented = false;
  try { consented = localStorage.getItem('cookieConsent') === 'true'; } catch (e) {}
  var banner = document.getElementById('cookieConsent');
  if (consented) {
    if (banner) banner.classList.add('hidden');
    grantPwtConsent();
    return;
  }
  if (!banner && document.body) {
    banner = document.createElement('div');
    banner.id = 'cookieConsent';
    banner.className = 'cookie-banner';
    banner.style.cssText = 'position:relative;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;padding:10px 16px;background:#fdf2f8;border-bottom:1px solid #f3d6e8;font-size:0.82rem;color:#4b5563;z-index:100;';
    var p = document.createElement('p');
    p.style.cssText = 'margin:0;color:#6b7280;font-size:0.8rem;';
    p.innerHTML = 'We use cookies for analytics and advertising. By continuing, you accept our <a href="privacy.html" style="color:#db2777;text-decoration:underline;">Privacy Policy</a>.';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Accept';
    btn.style.cssText = 'background:#db2777;color:#fff;border:none;border-radius:6px;padding:6px 14px;font-weight:600;font-size:0.8rem;cursor:pointer;';
    btn.addEventListener('click', acceptCookies);
    banner.appendChild(p);
    banner.appendChild(btn);
    document.body.insertBefore(banner, document.body.firstChild);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCookieBanner);
} else {
  initCookieBanner();
}

// ── Safe localStorage Wrapper ──────────────────────────────────────────────
// Catches QuotaExceededError and private-browsing SecurityError silently.
// Usage: lsSet('key', value)  lsGet('key', fallback)  lsDel('key')
// ──────────────────────────────────────────────────────────────────────────
const _ls = (() => {
  const _ok = (() => { try { window.localStorage.setItem('__ls_test__', '1'); window.localStorage.removeItem('__ls_test__'); return true; } catch (e) { return false; } })();
  return {
    get(key, fallback = null) {
      if (!_ok) return fallback;
      try { const v = window.localStorage.getItem(key); return v !== null ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
    },
    set(key, val) {
      if (!_ok) return false;
      try { window.localStorage.setItem(key, JSON.stringify(val)); return true; }
      catch (e) {
        if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
          console.warn('[Storage] Quota exceeded — clearing old data to make room.');
          try { window.localStorage.clear(); window.localStorage.setItem(key, JSON.stringify(val)); } catch (err) { return false; }
        }
        return false;
      }
    },
    setRaw(key, val) {
      if (!_ok) return false;
      try { window.localStorage.setItem(key, val); return true; }
      catch (e) {
        if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
          console.warn('[Storage] Quota exceeded — clearing old data to make room.');
          try { window.localStorage.clear(); window.localStorage.setItem(key, val); } catch (err) { return false; }
        }
        return false;
      }
    },
    getRaw(key, fallback = null) {
      if (!_ok) return fallback;
      try { const v = window.localStorage.getItem(key); return v !== null ? v : fallback; } catch (e) { return fallback; }
    },
    del(key)   { if (!_ok) return; try { window.localStorage.removeItem(key); } catch (e) {} },
    clear()    { if (!_ok) return; try { window.localStorage.clear(); } catch (e) {} },
  };
})();
// Convenience aliases
function lsGet(key, fallback = null) { return _ls.get(key, fallback); }
function lsSet(key, val)             { return _ls.set(key, val); }
function lsDel(key)                  { return _ls.del(key); }
// ──────────────────────────────────────────────────────────────────────────

  // ── Local calendar-date helpers (avoid UTC/DST skew from toISOString) ──
  function parseLocalYMD(ymd) {
    if (!ymd || typeof ymd !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    dt.setHours(0, 0, 0, 0);
    return dt;
  }

  function formatLocalYMD(d) {
    if (!d || isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function addDaysLocal(d, days) {
    var r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    r.setDate(r.getDate() + days);
    return r;
  }

  /** Calendar-day difference (b − a), DST-safe via UTC noon of each local date. */
  function calendarDaysBetween(a, b) {
    var utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcB - utcA) / 86400000);
  }

  function getTrimesterFromWeek(w) {
    var n = Math.max(0, Number(w) || 0);
    if (n <= 13) return 1;
    if (n <= 27) return 2;
    return 3;
  }

  function trimesterRangeLabel(t) {
    if (t === 1) return '1–13';
    if (t === 2) return '14–27';
    return '28+';
  }

  function storePregnancySession(lmpYmd, dueYmd, cycle, extra) {
    try {
      if (lmpYmd) sessionStorage.setItem('pwtSavedLMP', lmpYmd);
      if (dueYmd) sessionStorage.setItem('pwtSavedDue', dueYmd);
      if (cycle != null && cycle !== '') sessionStorage.setItem('pwtSavedCycle', String(cycle));
      if (extra && extra.conception) sessionStorage.setItem('pwtSavedConception', extra.conception);
      if (extra && extra.transfer) sessionStorage.setItem('pwtSavedTransfer', extra.transfer);
    } catch (e) {}
  }

  function readStoredConception() {
    try {
      var s = sessionStorage.getItem('pwtSavedConception');
      if (s) return s;
    } catch (e) {}
    return _ls.getRaw('pwtSavedConception') || '';
  }

  function readStoredTransfer() {
    try {
      var s = sessionStorage.getItem('pwtSavedTransfer');
      if (s) return s;
    } catch (e) {}
    return _ls.getRaw('pwtSavedTransfer') || '';
  }

  function readStoredLMP() {
    try {
      var s = sessionStorage.getItem('pwtSavedLMP');
      if (s) return s;
    } catch (e) {}
    return _ls.getRaw('pwtSavedLMP') || '';
  }

  function readStoredCycle() {
    try {
      var s = sessionStorage.getItem('pwtSavedCycle');
      if (s) return s;
    } catch (e) {}
    return _ls.getRaw('pwtSavedCycle') || '28';
  }

  function readStoredDue() {
    try {
      var s = sessionStorage.getItem('pwtSavedDue');
      if (s) return s;
    } catch (e) {}
    return _ls.getRaw('pwtSavedDue') || '';
  }

  /** Gestational age from LMP: completed weeks + days (0w0d on LMP day). */
  function gestationalAgeFromLMP(lmpDate, today) {
    var days = calendarDaysBetween(lmpDate, today);
    if (days < 0) return null;
    return {
      daysSinceLMP: days,
      completedWeeks: Math.floor(days / 7),
      daysIntoWeek: days % 7
    };
  }

  function pageWeekFromCompleted(completedWeeks) {
    return Math.max(1, Math.min(42, completedWeeks));
  }

  function formatGestationalPhrase(completedWeeks, daysIntoWeek) {
    var wLabel = completedWeeks + ' week' + (completedWeeks === 1 ? '' : 's');
    var dLabel = daysIntoWeek + ' day' + (daysIntoWeek === 1 ? '' : 's');
    return wLabel + ' and ' + dLabel;
  }

  // Week images use local assets/week-photos/*.webp with OpenMoji SVG fallback.

  // Photo-based scale view disabled for now
  const AI_SCALE_WEEKS = [];

  // Render a week's image: local week photo → OpenMoji SVG fallback
  const LOCAL_WEEK_PHOTO_MAX = 42;
  function localWeekPhoto(wkNum, type) {
    if (!type || (type !== 'fruit' && type !== 'object')) return null;
    if (wkNum < 1 || wkNum > LOCAL_WEEK_PHOTO_MAX) return null;
    var padded = String(wkNum).padStart(2, '0');
    return 'assets/week-photos/week_' + padded + '_' + type + '.webp?v=4';
  }

  function weekImg(wkNum, emoji, imageType) {
    wkNum = Number(wkNum);
    var points = [];
    for (var i = 0; i < emoji.length; ) {
      var code = emoji.codePointAt(i);
      if (code !== 0xFE0F) points.push(code.toString(16).toUpperCase());
      i += code > 0xFFFF ? 2 : 1;
  }
    var cp = points.join('-');
    var fallback = 'https://cdn.jsdelivr.net/npm/openmoji@14.0.0/color/svg/' + cp + '.svg';
    var local = localWeekPhoto(wkNum, imageType);
    if (local) {
      return '<img class="emoji-img week-photo" src="' + local + '" alt="Week ' + wkNum + ' ' + imageType + ' photo" loading="lazy" draggable="false">';
    }
    return '<img class="emoji-img" src="' + fallback + '" alt="' + emoji + '" loading="lazy" draggable="false" onerror="this.parentNode.innerHTML=\'<span style=font-size:3.5rem>\'+\'' + emoji + '\'+ \'</span>\'">';
}

  // Keep tw() as legacy alias so nothing breaks
  function tw(emoji) { return weekImg(0, emoji); }

  // ─────────────────────────────────────────────────────────
  //  WEEK DATA — 40 weeks of pregnancy
  // ─────────────────────────────────────────────────────────
  const WEEKS = [
    {
        "week": 1,
        "singleMode": true,
        "singleLabel": "Pre-pregnancy",
        "size": "Microscopic",
        "size_mm": 0.1,
        "emoji": "✨",
        "fruitEmoji": "🧂",
        "fruitLabel": "Sperm & Egg",
        "objectEmoji": "🥚",
        "objectLabel": "Sperm & Egg Model",
        "baby": "This is the first week of your cycle. Development hasn't started yet, but your follicles are maturing to release a healthy egg.",
        "mom": "Your menstrual period is underway. Estrogen levels are low, and your uterine lining is shedding to prepare for a new, nutrient-rich lining in the coming weeks.",
        "tip": "Start taking a prenatal vitamin containing 400mcg of folic acid daily. Ensure you consult a doctor or healthcare provider to select the right supplement.",
        "checklist": [
            "Purchase high-quality prenatal vitamins with folic acid",
            "Record the first day of your last menstrual period (LMP)",
            "Consult your doctor about chronic medications and lifestyle habits"
        ],
        "weight_g": 0
    },
    {
        "week": 2,
        "singleMode": true,
        "singleLabel": "Fertilization",
        "size": "Microscopic",
        "size_mm": 0.1,
        "emoji": "🥚",
        "fruitEmoji": "🥚",
        "fruitLabel": "Fertilized Egg",
        "objectEmoji": "🥚",
        "objectLabel": "Fertilized Egg Model",
        "baby": "Ovulation typically occurs around day 14. If a sperm fertilizes the egg, cell division begins immediately to form a blastocyst.",
        "mom": "Estrogen levels peak, making uterine lining thicker. You may notice clear, slippery cervical mucus (similar to raw egg whites) indicating peak fertility.",
        "tip": "Timing intercourse around ovulation maximizes conception chances. Avoid smoking, alcohol, and high-mercury fish starting now.",
        "checklist": [
            "Track ovulation symptoms (cervical mucus, temperature rise)",
            "Time intercourse to align with your peak fertility window",
            "Maintain a balanced, nutrient-dense diet and stay hydrated"
        ],
        "weight_g": 0
    },
    {
        "week": 3,
        "size": "Microscopic",
        "size_mm": 0.1,
        "emoji": "📌",
        "fruitEmoji": "🧂",
        "fruitLabel": "Crystal of Salt",
        "objectEmoji": "📌",
        "objectLabel": "Tip of a Needle",
        "baby": "The fertilized egg (blastocyst) travels down the fallopian tube and implants into the uterine lining, dividing into the embryo and the placenta.",
        "mom": "Implantation might trigger very light spotting or mild cramping (implantation cramping). Your body begins producing hCG hormones.",
        "tip": "Be patient during the two-week wait. Continue taking prenatal vitamins and avoid unnecessary medications unless approved by a doctor.",
        "checklist": [
            "Avoid heavy lifting and intense high-impact workouts",
            "Continue your daily folic acid or prenatal supplements",
            "Stay hydrated and prioritize sleeping well to support implantation"
        ],
        "weight_g": 0
    },
    {
        "week": 4,
        "size": "Poppy Seed",
        "size_mm": 1.0,
        "emoji": "🌺",
        "fruitEmoji": "🌺",
        "fruitLabel": "Poppy Seed",
        "objectEmoji": "📌",
        "objectLabel": "Grain of Sand",
        "baby": "The embryo splits into three layers (ectoderm, mesoderm, and endoderm) which will form organs, skeleton, neural tube, and skin.",
        "mom": "A home pregnancy test should now show a positive result. Hormones may cause breast tenderness, fatigue, bloating, and light nausea.",
        "tip": "Book your first prenatal appointment. Confirm details of your health insurance coverage or maternal health system options.",
        "checklist": [
            "Take a home pregnancy test using first morning urine",
            "Call your doctor or healthcare provider to schedule your first scan",
            "Calculate your estimated due date (EDD) based on your LMP"
        ],
        "weight_g": 0.001
    },
    {
        "week": 5,
        "size": "Sesame Seed",
        "size_mm": 3.0,
        "emoji": "🌻",
        "fruitEmoji": "🌻",
        "fruitLabel": "Sesame Seed",
        "objectEmoji": "⚫",
        "objectLabel": "BB Pellet",
        "baby": "The neural tube is closing, and the heart is beginning to beat and pump blood. Early blood vessels and limbs are starting to emerge.",
        "mom": "hCG hormone levels are rising quickly. Fatigue, frequent urination, and morning sickness (nausea/vomiting) may start to feel intense.",
        "tip": "Sip ginger tea, eat small meals throughout the day, and drink plenty of water to help manage early nausea.",
        "checklist": [
            "Identify and avoid unpasteurized dairy, raw eggs, and deli meats",
            "Double check your cosmetics for retinoids or salicylic acid",
            "Sip ginger tea or chew ginger candies to ease early nausea"
        ],
        "weight_g": 0.01
    },
    {
        "week": 6,
        "size": "Sweet Pea",
        "size_mm": 5.0,
        "emoji": "🫘",
        "fruitEmoji": "🫘",
        "fruitLabel": "Sweet Pea",
        "objectEmoji": "🟡",
        "objectLabel": "Shirt Button",
        "baby": "Optic vesicles that will form eyes are developing, and tiny arm and leg buds are starting to grow. The jaw and chin are beginning to take shape.",
        "mom": "Hormonal surges can trigger mood swings and extreme fatigue. High blood flow makes breasts feel tender, heavy, and swollen.",
        "tip": "Wear a supportive, wireless bra. If plain water causes nausea, add lemon, cucumber slices, or switch to carbonated water.",
        "checklist": [
            "Keep plain crackers by your bedside to eat before getting up",
            "Schedule a dental checkup (pregnancy hormones affect gums)",
            "Wear a comfortable, supportive non-wired cotton bra"
        ],
        "weight_g": 0.02
    },
    {
        "week": 7,
        "size": "Blueberry",
        "size_mm": 10.0,
        "emoji": "🫐",
        "fruitEmoji": "🫐",
        "fruitLabel": "Blueberry",
        "objectEmoji": "✏️",
        "objectLabel": "Pencil Eraser Cap",
        "baby": "Brain cells are generating rapidly at 250,000 neurons per minute. Tiny nostrils, lenses, and hand plates are beginning to form.",
        "mom": "Your uterus has doubled in size. Increased blood supply and pelvic pressure can lead to frequent trips to the bathroom.",
        "tip": "Listen to your body and rest when tired. Drink at least 8 to 10 cups of water daily to support the amniotic fluid volume.",
        "checklist": [
            "Plan a resting schedule with 8-9 hours of nightly sleep",
            "Focus on complex carbs like oats and whole wheat to reduce nausea",
            "Stay hydrated: aim for 2.5 liters of clean water daily"
        ],
        "weight_g": 0.1
    },
    {
        "week": 8,
        "size": "Raspberry",
        "size_mm": 16.0,
        "emoji": "🍒",
        "fruitEmoji": "🍒",
        "fruitLabel": "Raspberry",
        "objectEmoji": "🔵",
        "objectLabel": "Glass Marble",
        "baby": "Joints like elbows and wrists are forming, and toes are losing their webbing. Tiny muscles start contracting, allowing baby to wiggle.",
        "mom": "You may experience vivid dreams due to hormones and disturbed sleep. Nausea and smell sensitivities might peak around this week.",
        "tip": "Start a pregnancy journal! It’s a great way to track your feelings and milestones during this journey.",
        "checklist": [
            "Note down list of questions for your first prenatal scan",
            "Start tracking your physical symptoms daily in a logbook",
            "Learn about safe prenatal core-strengthening exercises"
        ],
        "weight_g": 1.0
    },
    {
        "week": 9,
        "size": "Green Olive",
        "size_mm": 23.0,
        "emoji": "🟢",
        "fruitEmoji": "🟢",
        "fruitLabel": "Green Olive",
        "objectEmoji": "🧱",
        "objectLabel": "Lego Brick (2x2)",
        "baby": "The heart has divided into four chambers, and toes/fingers are fully separate. The head is large, and eyes remain sealed shut.",
        "mom": "Estrogen and progesterone are high, causing bloating, mild headaches, and occasional mood shifts. Skin might look clearer or break out.",
        "tip": "Schedule your 12-week dating scan if you haven't yet. Focus on gentle walking to boost energy and blood circulation.",
        "checklist": [
            "Book your 12-week prenatal dating and screening scan",
            "Verify health insurance coverage for scans and labor costs",
            "Incorporate a 15-minute daily walk into your routine"
        ],
        "weight_g": 2.0
    },
    {
        "week": 10,
        "size": "Kumquat",
        "size_mm": 31.0,
        "emoji": "🍊",
        "fruitEmoji": "🍊",
        "fruitLabel": "Kumquat",
        "objectEmoji": "🎲",
        "objectLabel": "Standard Game Die",
        "baby": "Critical development is done. Baby is now a fetus and will focus on growing rapidly. Essential organs are formed, and tiny fingernails and bones are hardening.",
        "mom": "You may feel round ligament pain (sharp twinges in the lower abdomen) as your uterine support muscles stretch.",
        "tip": "Discuss NIPT (Non-Invasive Prenatal Testing) with your doctor. It's a simple blood test to check baby's health.",
        "checklist": [
            "Consult your doctor or healthcare provider about NIPT options",
            "Practice pelvic tilts to help ease round ligament pains",
            "Invest in a gentle, pregnancy-safe belly moisturizer"
        ],
        "weight_g": 4.0
    },
    {
        "week": 11,
        "size": "Fig",
        "size_mm": 41.0,
        "emoji": "🟣",
        "fruitEmoji": "🟣",
        "fruitLabel": "Fig",
        "objectEmoji": "💾",
        "objectLabel": "USB Flash Drive",
        "baby": "The baby can open and close hands, hiccup, and do somersaults. Hair follicles are forming on the scalp.",
        "mom": "Your blood volume has increased, which might make you feel warmer than usual. Hair and nails may grow thicker and faster.",
        "tip": "Your skin is stretching. Use a rich moisturizer on your belly to help with dryness and itching.",
        "checklist": [
            "Moisturize your belly, hips, and breasts after showering",
            "Eat calcium-rich foods like yogurt, almonds, and leafy greens",
            "Wear breathable cotton fabrics to manage feeling warm"
        ],
        "weight_g": 7.0
    },
    {
        "week": 12,
        "size": "Plum",
        "size_mm": 54.0,
        "emoji": "🍑",
        "fruitEmoji": "🍑",
        "fruitLabel": "Plum",
        "objectEmoji": "💄",
        "objectLabel": "Standard Lipstick Tube",
        "baby": "The kidneys are functioning, producing urine that contributes to amniotic fluid. Reflexes are developing rapidly, and baby can open and close fingers.",
        "mom": "Good news! The placenta is taking over hormone production, so morning sickness and extreme fatigue should start to ease up.",
        "tip": "12-week scan week! This is a major milestone where you get to see your baby's profile clearly.",
        "checklist": [
            "Attend your 12-week dating scan and collect the ultrasound photos",
            "Start budgeting for baby essentials and nursery setup",
            "Prepare your announcement plan for family and friends (if ready)"
        ],
        "weight_g": 14.0
    },
    {
        "week": 13,
        "size": "Kiwi Fruit",
        "size_mm": 74.0,
        "emoji": "🍑",
        "fruitEmoji": "🥝",
        "fruitLabel": "Kiwi Fruit",
        "objectEmoji": "⚪",
        "objectLabel": "Golf Ball",
        "baby": "Welcome to the second trimester! Fingerprints are forming. Bones begin hardening. Baby can make facial expressions — frowns and squints are visible on scan.",
        "mom": "Most women feel dramatically better from week 13. Energy returns, nausea fades, and the so-called 'pregnancy glow' often appears.",
        "tip": "The second trimester is ideal for exercise — prenatal yoga, swimming, and walking are all excellent choices.",
        "checklist": [
            "Begin doing pelvic floor (Kegel) exercises daily",
            "Browse maternity clothing options as your waistline expands",
            "Research safe travel guidelines for a second-trimester babymoon"
        ],
        "weight_g": 23.0
    },
    {
        "week": 14,
        "size": "Peach",
        "size_mm": 87.0,
        "emoji": "🍋",
        "fruitEmoji": "🍑",
        "fruitLabel": "Peach",
        "objectEmoji": "🔋",
        "objectLabel": "D-Cell Battery",
        "baby": "Baby makes sucking movements. Fine hair called lanugo covers the body for warmth. The liver produces bile; the spleen produces red blood cells.",
        "mom": "Round ligament pains may continue as your belly grows. Appetite often increases. Constipation and heartburn can begin now.",
        "tip": "A pregnancy pillow can dramatically improve sleep quality. Invest in one now before you really need it in the third trimester.",
        "checklist": [
            "Purchase a supportive U-shaped or C-shaped pregnancy pillow",
            "Eat high-fiber foods (beans, pears, oats) to prevent constipation",
            "Do 20-30 minutes of low-impact prenatal exercise (swimming, yoga)"
        ],
        "weight_g": 43.0
    },
    {
        "week": 15,
        "size": "Apple",
        "size_mm": 101.0,
        "emoji": "🍎",
        "fruitEmoji": "🍎",
        "fruitLabel": "Apple",
        "objectEmoji": "🖱️",
        "objectLabel": "Computer Mouse (Compact)",
        "baby": "Taste buds form. Ears reach their final position — baby can now hear sounds from outside the womb. The skeleton is changing from cartilage to bone.",
        "mom": "You may feel the first faint flutters of baby movement — often described as butterflies or gas bubbles. Nosebleeds and gum sensitivity are common.",
        "tip": "Start talking and singing to your bump — baby can hear you now, and it supports early bonding.",
        "checklist": [
            "Practice side-sleeping on your left side using pillows",
            "Schedule a routine dental checkup for bleeding gums",
            "Take time to talk, read, or sing to your baby daily"
        ],
        "weight_g": 70.0
    },
    {
        "week": 16,
        "size": "Avocado",
        "size_mm": 116.0,
        "emoji": "🥑",
        "fruitEmoji": "🥑",
        "fruitLabel": "Avocado",
        "objectEmoji": "💡",
        "objectLabel": "Standard Light Bulb",
        "size_in": "Raw keri (green mango)",
        "baby": "Baby holds its head up. Eyes can sense light. Baby constantly moves, swallows amniotic fluid, and practises breathing movements.",
        "mom": "Your bump is clearly visible. Your 16-week routine screening check includes blood pressure and urine test.",
        "tip": "Now is a great time to buy maternity clothes. Your bump will grow rapidly from here and regular clothes will become very uncomfortable.",
        "checklist": [
            "Attend your 16-week routine prenatal checkup",
            "Research local antenatal and childbirthing classes",
            "Verify that all cleaning supplies used at home are pregnancy-safe"
        ],
        "weight_g": 100.0
    },
    {
        "week": 17,
        "size": "Pomegranate",
        "size_mm": 130.0,
        "emoji": "🍐",
        "fruitEmoji": "🍐",
        "fruitLabel": "Pomegranate",
        "objectEmoji": "🎲",
        "objectLabel": "Rubik's Cube",
        "baby": "Fat begins accumulating under baby's skin for insulation and energy. The umbilical cord thickens and strengthens. Heartbeat is about 140–150 bpm.",
        "mom": "Baby movements should be more clearly felt this week. Your centre of gravity is shifting — you may feel slightly off-balance.",
        "tip": "Pelvic floor exercises daily from now on — they prevent incontinence and significantly aid recovery after birth.",
        "checklist": [
            "Perform daily pelvic tilts to help ease lower back strain",
            "Invest in comfortable flat shoes with good arch support",
            "Drink extra fluids if you experience round ligament stretch pain"
        ],
        "weight_g": 140.0
    },
    {
        "week": 18,
        "size": "Bell Pepper",
        "size_mm": 142.0,
        "emoji": "🫑",
        "fruitEmoji": "🫑",
        "fruitLabel": "Bell Pepper",
        "objectEmoji": "⚾",
        "objectLabel": "Baseball",
        "baby": "Baby is about 14cm. The nervous system develops rapidly. Baby yawns, stretches, and makes sucking motions. A covering called myelin begins insulating nerve fibres.",
        "mom": "Your 20-week anomaly scan is typically booked now. Start thinking about your birth preferences and researching options.",
        "tip": "Research maternity leave and benefits in your country now — the paperwork deadlines often come around earlier than you expect.",
        "checklist": [
            "Confirm the date and time of your 20-week anomaly scan",
            "Avoid lying flat on your back; use a pillow block behind you",
            "Review maternity leave options and workplace notice periods"
        ],
        "weight_g": 190.0
    },
    {
        "week": 19,
        "size": "Mango",
        "size_mm": 153.0,
        "emoji": "🥭",
        "fruitEmoji": "🥭",
        "fruitLabel": "Mango",
        "objectEmoji": "🎮",
        "objectLabel": "Video Game Controller",
        "size_in": "Alphonso mango",
        "baby": "Vernix caseosa — a creamy white coating — forms on baby's skin to protect it. Sensory development accelerates: touch, taste, smell, sight, and hearing all advancing.",
        "mom": "Movements are stronger and more regular. Backache and sciatic nerve pain may start as posture changes under the weight of your bump.",
        "tip": "A physiotherapist or prenatal massage therapist can help with pelvic girdle pain and backache — don't just endure it.",
        "checklist": [
            "Do gentle calf stretches before going to bed",
            "Add magnesium-rich foods (spinach, pumpkin seeds) to meals",
            "Check that your daily vitamins include vitamin D3"
        ],
        "weight_g": 240.0
    },
    {
        "week": 20,
        "size": "Zucchini",
        "size_mm": 256.0,
        "emoji": "🍌",
        "fruitEmoji": "🥒",
        "fruitLabel": "Zucchini",
        "objectEmoji": "🥤",
        "objectLabel": "Soda Can",
        "baby": "Halfway there! Baby is now measured head to toe — about 25cm. In girls, the uterus has formed; in boys, the testes are descending. Baby can hear music.",
        "mom": "The anomaly scan this week checks all major organs in detail. This is one of the most exciting appointments of pregnancy.",
        "tip": "Start a baby registry now — you have time to research properly and won't be overwhelmed with a newborn yet.",
        "checklist": [
            "Attend your 20-week anomaly scan and review the results",
            "Begin drafting a baby registry list for nursery essentials",
            "Wear moisturizing belly cream to ease skin tightness"
        ],
        "weight_g": 300.0
    },
    {
        "week": 21,
        "size": "Ear of Corn",
        "size_mm": 267.0,
        "emoji": "🥕",
        "fruitEmoji": "🌽",
        "fruitLabel": "Ear of Corn",
        "objectEmoji": "📖",
        "objectLabel": "Standard Paperback Book",
        "baby": "Movements form a recognisable pattern — you'll start to learn your baby's active times. Rapid eye movements occur during sleep. Fingernails are fully formed.",
        "mom": "Heartburn and indigestion may intensify as the uterus pushes against your stomach. Sleeping with your head elevated helps.",
        "tip": "Shop for a maternity bra — your cup size will change significantly during pregnancy and nursing.",
        "checklist": [
            "Eat 5-6 small meals instead of 3 large meals to ease reflux",
            "Shop for nursing bras (your bust size will continue to adjust)",
            "Ensure you get enough iron through diet or supplements"
        ],
        "weight_g": 360.0
    },
    {
        "week": 22,
        "size": "Papaya",
        "size_mm": 278.0,
        "emoji": "🍈",
        "fruitEmoji": "🍈",
        "fruitLabel": "Papaya",
        "objectEmoji": "🧴",
        "objectLabel": "Insulated Water Bottle",
        "baby": "Baby weighs about 430g. Eyebrows and eyelashes have appeared. The sense of hearing is well developed — baby recognises your voice.",
        "mom": "Braxton Hicks contractions (practice contractions) may begin — irregular, painless tightening. Ankle swelling can start.",
        "tip": "Elevate your feet when sitting and stay well hydrated to reduce ankle swelling, which is very common from now on.",
        "checklist": [
            "Elevate your feet on a footstool when sitting down",
            "Drink at least 2.5 to 3 liters of water to manage swelling",
            "Read about different labor pain relief methods (epidural, gas)"
        ],
        "weight_g": 430.0
    },
    {
        "week": 23,
        "size": "Grapefruit",
        "size_mm": 289.0,
        "emoji": "🍊",
        "fruitEmoji": "🍊",
        "fruitLabel": "Grapefruit",
        "objectEmoji": "🔌",
        "objectLabel": "Standard Clothes Iron",
        "baby": "Baby has a real sleeping and waking cycle. The face is fully formed. Skin is still red and somewhat transparent as fat continues to accumulate underneath.",
        "mom": "Your uterus is now above your belly button. Weight gain of 5–8kg by now is typical. Stretch marks may begin appearing.",
        "tip": "Stretch mark creams applied twice daily can help — though genetics play a large role too.",
        "checklist": [
            "Moisturize your belly and hips twice daily",
            "Verify your glucose test scheduling for gestational diabetes",
            "Practice slow, calm breathing exercises daily"
        ],
        "weight_g": 500.0
    },
    {
        "week": 24,
        "size": "Eggplant",
        "size_mm": 300.0,
        "emoji": "🌽",
        "fruitEmoji": "🍆",
        "fruitLabel": "Eggplant",
        "objectEmoji": "🥛",
        "objectLabel": "1-Liter Milk Carton",
        "baby": "Baby reaches viability — a critical milestone. Born at 24 weeks, a baby has a chance of survival with intensive care. Lungs produce surfactant to work after birth.",
        "mom": "Glucose tolerance test screens for gestational diabetes. Tiredness and more frequent Braxton Hicks contractions are common.",
        "tip": "Know the signs of preterm labour: regular contractions, lower back pain, pelvic pressure, or unusual discharge. Call your doctor or healthcare provider if concerned.",
        "checklist": [
            "Complete your gestational diabetes glucose tolerance test",
            "Learn the signs of preterm labor (cramps, persistent backache)",
            "Finalize baby nursery safety inspections and setup"
        ],
        "weight_g": 600.0
    },
    {
        "week": 25,
        "size": "Cauliflower",
        "size_mm": 346.0,
        "emoji": "🧅",
        "fruitEmoji": "🥦",
        "fruitLabel": "Cauliflower",
        "objectEmoji": "🤧",
        "objectLabel": "Tissue Box",
        "size_in": "Shalgam (turnip)",
        "baby": "Baby responds to touch and sound consistently. Hair shows pigmentation. Hands are fully formed with well-developed fingerprints unique to your baby.",
        "mom": "You may feel baby hiccuping — a rhythmic pulsing sensation. Carpal tunnel syndrome (wrist tingling) is common in pregnancy.",
        "tip": "Write your birth plan now while you have time to research and discuss it calmly with your doctor or healthcare provider.",
        "checklist": [
            "Perform gentle hip opening stretches or prenatal yoga",
            "Discuss your birth preferences and plans with your partner",
            "Wear supportive wrist splints at night if tingling occurs"
        ],
        "weight_g": 660.0
    },
    {
        "week": 26,
        "size": "Acorn Squash",
        "size_mm": 356.0,
        "emoji": "🥬",
        "fruitEmoji": "🥒",
        "fruitLabel": "Acorn Squash",
        "objectEmoji": "🍾",
        "objectLabel": "Soda Bottle",
        "size_in": "Palak bunch (spinach)",
        "baby": "Baby's eyes open for the first time. Brainwave activity begins — your baby may dream! The immune system is developing as antibodies transfer from you to baby.",
        "mom": "The third trimester begins next week. Lower back pain and pelvic girdle pain can become more noticeable. Keep stretching and moving.",
        "tip": "Book antenatal classes now — they fill up fast. Check for online or local hospital options.",
        "checklist": [
            "Enroll in antenatal, labor, and newborn care classes",
            "Confirm that your hospital bag packing list is drafted",
            "Limit late-afternoon caffeine to help with insomnia"
        ],
        "weight_g": 760.0
    },
    {
        "week": 27,
        "size": "Cabbage",
        "size_mm": 366.0,
        "emoji": "🥦",
        "fruitEmoji": "🟢",
        "fruitLabel": "Cabbage",
        "objectEmoji": "🎳",
        "objectLabel": "Standard Bowling Pin",
        "baby": "Welcome to the third trimester! Baby weighs about 900g. Lungs are maturing but still need more time. Baby practises breathing by inhaling amniotic fluid.",
        "mom": "Sleep becomes more challenging. A U-shaped pregnancy pillow will transform your sleep quality. Heartburn, leg cramps, and frequent urination intensify.",
        "tip": "A good pregnancy pillow is the single best purchase for the third trimester. Invest in one this week — your sleep will thank you.",
        "checklist": [
            "Position a supportive pillow between your knees when sleeping",
            "Wash early baby clothes in gentle, non-bio detergent",
            "Practice diaphragmatic breathing to ease breathlessness"
        ],
        "weight_g": 875.0
    },
    {
        "week": 28,
        "size": "Spaghetti Squash",
        "size_mm": 376.0,
        "emoji": "🍆",
        "fruitEmoji": "🍈",
        "fruitLabel": "Spaghetti Squash",
        "objectEmoji": "📕",
        "objectLabel": "Thick Oxford Dictionary",
        "baby": "Baby weighs about 1kg. Eyes are fully open and can detect light. The brain grows rapidly, developing the characteristic folds that increase surface area.",
        "mom": "Your 28-week blood tests check for anaemia. You may start anti-D injections if you're Rh negative. Fetal movements should be monitored daily.",
        "tip": "Count fetal movements daily from now — 10 movements in 2 hours is reassuring. Call your doctor or healthcare provider if movements reduce significantly.",
        "checklist": [
            "Attend your 28-week routine screening and blood tests",
            "Perform a kick counting session daily at the same time",
            "Check your Rh negative status and discuss anti-D if needed"
        ],
        "weight_g": 1000.0
    },
    {
        "week": 29,
        "size": "Butternut Squash",
        "size_mm": 386.0,
        "emoji": "🥒",
        "fruitEmoji": "🥒",
        "fruitLabel": "Butternut Squash",
        "objectEmoji": "🪖",
        "objectLabel": "Kids' Bicycle Helmet",
        "size_in": "Lauki (bottle gourd)",
        "baby": "Baby weighs about 1.2kg. Muscles and lungs continue maturing. Fat accumulates rapidly. Baby's skin is less wrinkled as fat fills it out.",
        "mom": "Shortness of breath increases as your uterus pushes against your diaphragm. Sleep on your left side to improve circulation.",
        "tip": "Pack your hospital bag now — babies can arrive early. Include items for labour, delivery, and the postnatal ward.",
        "checklist": [
            "Pack your hospital bag with clothing and toiletries",
            "Avoid sitting cross-legged to optimize pelvic blood flow",
            "Practice labor wiggling and breathing styles weekly"
        ],
        "weight_g": 1150.0
    },
    {
        "week": 30,
        "size": "Cantaloupe",
        "size_mm": 399.0,
        "emoji": "🟢",
        "fruitEmoji": "🍈",
        "fruitLabel": "Cantaloupe",
        "objectEmoji": "🎳",
        "objectLabel": "Regulation Bowling Ball",
        "baby": "Baby can now regulate body temperature. Brain surface wrinkles are forming rapidly. The fine body hair (lanugo) begins to disappear.",
        "mom": "You may feel breathless and very tired. Pelvic pressure increases. Baby's kicks and rolls are reassuring signs of good health.",
        "tip": "Research infant CPR and first aid for babies — a short course before birth gives you confidence from day one.",
        "checklist": [
            "Book a pediatric first aid or baby CPR course",
            "Spend 15-20 minutes daily sitting on a birth ball",
            "Verify that your partner knows their role during labor"
        ],
        "weight_g": 1300.0
    },
    {
        "week": 31,
        "size": "Pineapple",
        "size_mm": 411.0,
        "emoji": "🥥",
        "fruitEmoji": "🍍",
        "fruitLabel": "Pineapple",
        "objectEmoji": "🍞",
        "objectLabel": "Toaster",
        "baby": "Baby can turn its head. Five senses are almost fully developed. Brain growth is accelerating. Baby's pupils react to light now.",
        "mom": "Braxton Hicks contractions are more frequent. Sleep is disrupted by discomfort, movements, and toilet trips. Rest whenever you can.",
        "tip": "Arrange a tour of your hospital's maternity unit — being familiar with the space reduces anxiety during labour.",
        "checklist": [
            "Tour your selected hospital or birthing center facility",
            "Verify all items on your nursery furniture checklist",
            "Prepare a postpartum recovery kit for yourself"
        ],
        "weight_g": 1500.0
    },
    {
        "week": 32,
        "size": "Honeydew Melon",
        "size_mm": 424.0,
        "emoji": "🥔",
        "fruitEmoji": "🍈",
        "fruitLabel": "Honeydew Melon",
        "objectEmoji": "📦",
        "objectLabel": "Shoebox",
        "size_in": "Shalgam (turnip)",
        "baby": "Baby weighs about 1.8kg. Survival rate if born now is over 95% with good neonatal care. Baby often moves into the head-down position this week.",
        "mom": "You're gaining about 500g per week now. Swelling of feet and ankles is common. Report sudden severe swelling to your doctor or healthcare provider immediately.",
        "tip": "Discuss pain relief options thoroughly with your doctor or healthcare provider — understand epidurals, gas and air, TENS machines, and water birth.",
        "checklist": [
            "Discuss pain relief preferences with your OB-GYN or doctor",
            "Walk 15-20 minutes daily to keep joints moving",
            "Report any sudden face or hand swelling to your doctor"
        ],
        "weight_g": 1700.0
    },
    {
        "week": 33,
        "size": "Coconut",
        "size_mm": 437.0,
        "emoji": "🍍",
        "fruitEmoji": "🥥",
        "fruitLabel": "Coconut",
        "objectEmoji": "💈",
        "objectLabel": "Foam Roller",
        "baby": "Baby's skull is hardening but remains soft enough to compress for birth. The immune system strengthens. Baby practises sucking and swallowing continuously.",
        "mom": "Pelvic pressure intensifies as baby engages. You may notice colostrum (first milk) leaking from your nipples — this is completely normal.",
        "tip": "Buy nursing pads now — you'll need them postpartum whether or not you plan to breastfeed, as colostrum may leak.",
        "checklist": [
            "Purchase nursing breast pads and nursing bras",
            "Install the baby car seat and verify it is secure",
            "Sterilize baby bottles and breast pump parts (if using)"
        ],
        "weight_g": 1900.0
    },
    {
        "week": 34,
        "size": "Sweet Potato",
        "size_mm": 450.0,
        "emoji": "🥝",
        "fruitEmoji": "🍠",
        "fruitLabel": "Sweet Potato",
        "objectEmoji": "🪖",
        "objectLabel": "Motorcycle Helmet",
        "size_in": "Kharbooja (musk melon)",
        "baby": "Baby's nails reach the fingertips. The central nervous system and lungs are almost fully mature. Baby is usually in a head-down position by now.",
        "mom": "Your doctor or healthcare provider will check baby's position at your 34-week appointment. Heartburn, backache, and tiredness are very common now.",
        "tip": "Freeze meals for the first weeks after birth now while you have the energy — cooking with a newborn is extremely difficult.",
        "checklist": [
            "Prepare and freeze 4-5 meals for postpartum weeks",
            "Pack baby's hospital outfits and receiving blankets",
            "Confirm the list of pediatricians in your local area"
        ],
        "weight_g": 2100.0
    },
    {
        "week": 35,
        "size": "Bunch of Bananas",
        "size_mm": 462.0,
        "emoji": "🍏",
        "fruitEmoji": "🍌",
        "fruitLabel": "Bunch of Bananas",
        "objectEmoji": "⌨️",
        "objectLabel": "Computer Keyboard",
        "size_in": "Kharbooja (musk melon)",
        "baby": "Baby weighs about 2.4kg. Most development is complete — the next weeks are mainly about weight gain and final lung maturation.",
        "mom": "Monitor movements carefully — they should remain regular. Contact your doctor or healthcare provider if you notice a significant reduction in movement.",
        "tip": "Prepare your postpartum recovery kit: maternity pads, comfortable underwear, pain relief, witch hazel, and hospital-bag snacks.",
        "checklist": [
            "Double check your postpartum pads and underwear supply",
            "Sanitize all breast pump shields and parts",
            "Keep count of baby's rolls and movements daily"
        ],
        "weight_g": 2400.0
    },
    {
        "week": 36,
        "size": "Romaine Lettuce",
        "size_mm": 474.0,
        "emoji": "🌿",
        "fruitEmoji": "🥬",
        "fruitLabel": "Romaine Lettuce",
        "objectEmoji": "💻",
        "objectLabel": "15-inch Laptop",
        "size_in": "Bunch of palak leaves",
        "baby": "Baby weighs about 2.7kg and gains 28g per day. Cheeks are chubby from fat deposits. Sucking muscles are strong and ready for feeding.",
        "mom": "Baby may 'drop' (engage into the pelvis) this week — you'll breathe more easily but feel more pelvic pressure and urgency to urinate.",
        "tip": "Register on your hospital's patient portal now and download any maternity apps they recommend for monitoring movements.",
        "checklist": [
            "Attend your 36-week prenatal checkup and GBS test",
            "Confirm hospital portal registration is fully completed",
            "Practice breathing coach exercises with the timer"
        ],
        "weight_g": 2600.0
    },
    {
        "week": 37,
        "size": "Bunch of Celery",
        "size_mm": 486.0,
        "emoji": "🌱",
        "fruitEmoji": "🥬",
        "fruitLabel": "Bunch of Celery",
        "objectEmoji": "🛌",
        "objectLabel": "Small Cushion",
        "size_in": "Bunch of methi (fenugreek)",
        "baby": "Baby is early term. Lungs are mature. Baby practises all skills for birth: sucking, swallowing, gripping, and breathing movements.",
        "mom": "You may notice the mucus plug passing ('bloody show') — a sign labour is approaching in the coming days or weeks.",
        "tip": "Know the difference between Braxton Hicks and real labour: real contractions become longer, stronger, and closer together over time.",
        "checklist": [
            "Pack labor snacks (honey, dry fruits, energy drinks)",
            "Ensure the car has a full tank of fuel for the hospital",
            "Verify the hospital parking area and labor ward entrance"
        ],
        "weight_g": 2900.0
    },
    {
        "week": 38,
        "size": "Iceberg Lettuce",
        "size_mm": 498.0,
        "emoji": "🪴",
        "fruitEmoji": "🥬",
        "fruitLabel": "Iceberg Lettuce",
        "objectEmoji": "🧘‍♀️",
        "objectLabel": "Rolled-up Yoga Mat",
        "baby": "Baby is early term (ACOG: 37w0d–38w6d). All organs function. Baby continues gaining fat. Vernix and lanugo shed and are swallowed into the amniotic fluid.",
        "mom": "The nesting instinct often kicks in strongly. Irregular contractions and backache may signal that labour is not far away.",
        "tip": "Double-check your hospital bag is packed. Make sure your birth partner knows the route, where to park, and which entrance to use.",
        "checklist": [
            "Practice pelvic floor wiggles to ease hip pressure",
            "Perform daily kick counts and write them down",
            "Verify birth partner emergency contact list is ready"
        ],
        "weight_g": 3100.0
    },
    {
        "week": 39,
        "size": "Leek",
        "size_mm": 507.0,
        "emoji": "🍉",
        "fruitEmoji": "🧅",
        "fruitLabel": "Leek",
        "objectEmoji": "🎒",
        "objectLabel": "Large Backpack",
        "baby": "Baby is full term (ACOG: 39w0d–40w6d). About 50cm and 3.3kg. The brain and lungs benefit enormously from every extra day inside the womb at this stage.",
        "mom": "You may feel every day is the day! Watch for: contractions 5 minutes apart for 1 hour, waters breaking, or strong bloody show.",
        "tip": "Prepare mentally for birth — hypnobirthing, breathing techniques, and visualisation are all clinically evidenced to help manage labour.",
        "checklist": [
            "Review the hospital labor protocol and 5-1-1 rule",
            "Prepare your home for returning (clean sheets, bassinet ready)",
            "Keep water and labor breathing playlist ready"
        ],
        "weight_g": 3300.0
    },
    {
        "week": 40,
        "size": "Pumpkin",
        "size_mm": 512.0,
        "emoji": "🌕",
        "fruitEmoji": "🎃",
        "fruitLabel": "Pumpkin",
        "objectEmoji": "🖨️",
        "objectLabel": "Home Printer",
        "size_in": "Kaddu (Indian pumpkin)",
        "baby": "This is your due date week! Baby is around 51cm and 3.4kg on average. Only about 5% of babies are born on their exact due date.",
        "mom": "If labour hasn't started, your doctor or healthcare provider will discuss membrane sweep or induction. Most babies arrive within 2 weeks of their due date.",
        "tip": "Rest. Trust your body. You are ready. However labour starts — you've got this.",
        "checklist": [
            "Perform daily kick counts and stay active with walking",
            "Verify diaper changing station is fully stocked",
            "Schedule your 41-week sweep or checkup appointment"
        ],
        "weight_g": 3500.0
    },
    {
        "week": 41,
        "size": "Watermelon",
        "size_mm": 518.0,
        "emoji": "🎃",
        "fruitEmoji": "🍉",
        "fruitLabel": "Watermelon",
        "objectEmoji": "⏲️",
        "objectLabel": "Microwave Oven",
        "baby": "Baby continues to grow. Placental function is monitored closely. ACOG calls this late term (41w0d–41w6d), not yet post-term.",
        "mom": "Induction is typically offered between 41 and 42 weeks. CTG monitoring checks baby's heart rate and movements regularly.",
        "tip": "Induction is a safe, well-evidenced option. Discuss it with your doctor or healthcare provider — it significantly reduces risk beyond 42 weeks.",
        "checklist": [
            "Attend CTG monitoring sessions at the hospital",
            "Discuss medical induction scheduling options with your doctor",
            "Prioritize hydration and rest as delivery approaches"
        ],
        "weight_g": 3700.0
    },
    {
        "week": 42,
        "size": "Jackfruit",
        "size_mm": 530.0,
        "emoji": "🎃",
        "fruitEmoji": "🍈",
        "fruitLabel": "Jackfruit",
        "objectEmoji": "🧳",
        "objectLabel": "Suitcase",
        "baby": "At 42 weeks (ACOG post-term: 42w0d and beyond) most hospitals strongly recommend induction. Placental function naturally decreases after 42 weeks, so timing is important.",
        "mom": "You are post-term. Induction should be arranged. Amniotic fluid levels and placental function are closely monitored.",
        "tip": "Discuss all options with your doctor or healthcare provider. You are so close to meeting your baby — and they will be here very soon.",
        "checklist": [
            "Arrange hospital arrival for scheduled induction",
            "Confirm all birth bag items are in the car trunk",
            "Stay calm, practice slow breathing, you are ready!"
        ],
        "weight_g": 3900.0
    }
];

  // ─────────────────────────────────────────────────────────
  //  AMAZON ASSOCIATES — LOCALE DETECTION
  //  India (.in):  tag = pregnancyweek-21
  //  Global (.com): tag = pregnancywe08-20
  // ─────────────────────────────────────────────────────────
  var AMAZON_LOCALES = {
    'en-IN': { domain: 'amazon.in',  tag: 'pregnancyweek-21' },
    'hi':    { domain: 'amazon.in',  tag: 'pregnancyweek-21' },
    'hi-IN': { domain: 'amazon.in',  tag: 'pregnancyweek-21' },
    'default': { domain: 'amazon.com', tag: 'pregnancywe08-20' }
};

  function getAmazonLocale() {
    var lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    // Check Indian locales first (highest priority for this site)
    if (lang === 'en-in' || lang === 'hi' || lang === 'hi-in' || lang.startsWith('hi')) {
      return AMAZON_LOCALES['en-IN'];
  }
    // Check timezone as fallback for India
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.startsWith('Asia/Kolkata') || tz.startsWith('Asia/Calcutta')) {
        return AMAZON_LOCALES['en-IN'];
    }
  } catch(e) {}
    // UK / AU / CA: no local Associate store — send to amazon.com so the US tag can credit.
    return AMAZON_LOCALES['default'];
}

  var USER_LOCALE = getAmazonLocale();

  function amzLink(asin) {
    return 'https://www.' + USER_LOCALE.domain + '/dp/' + asin + '?tag=' + USER_LOCALE.tag;
}

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAffiliateFallbackSrc(asin) {
    if (!asin) return '';
    return 'https://images-na.ssl-images-amazon.com/images/P/' + asin + '.01._SX160_SY160_.jpg';
  }

  function handleAffiliateImageFallback(img) {
    if (!img) return;
    var fallbackSrc = img.getAttribute('data-fallback-src') || '';
    var triedFallback = img.getAttribute('data-fallback-tried') === '1';
    if (!triedFallback && fallbackSrc) {
      img.setAttribute('data-fallback-tried', '1');
      img.src = fallbackSrc;
      return;
    }
    img.src = 'assets/affiliate-placeholder.svg';
    img.style.objectFit = 'contain';
    img.style.padding = '6px';
    img.style.background = '#f8fafc';
  }

  function validateAffiliateImage(img) {
    if (!img) return;
    // Amazon occasionally returns a 1x1 tracking placeholder instead of a product image.
    if (img.naturalWidth <= 1 || img.naturalHeight <= 1) {
      handleAffiliateImageFallback(img);
    }
  }

  function smoothScrollTo(element) {
    if (!element) return;
    setTimeout(function() {
      try {
        var navbarHeight = 84; 
        var rect = element.getBoundingClientRect();
        var scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        var targetY = rect.top + scrollTop - navbarHeight;
        if ('scrollBehavior' in document.documentElement.style) {
          window.scrollTo({
            top: Math.max(0, targetY),
            behavior: 'smooth'
          });
        } else {
          window.scrollTo(0, Math.max(0, targetY));
        }
      } catch(e) {
        try {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch(e2) {
          try { element.scrollIntoView(); } catch(e3) {}
        }
      }
    }, 150);
  }

  // ─────────────────────────────────────────────────────────
  //  PRODUCT RECOMMENDATIONS BY TRIMESTER
  //  Links auto-switch between amazon.in / .com / .co.uk / .ca / .com.au
  // ─────────────────────────────────────────────────────────
  // Note: Amazon's m.media-amazon.com/images/P/{ASIN} guess only resolves when the ASIN
  // happens to match Amazon's internal image ID — most do not, and return a 43-byte
  // placeholder pixel. Verified-real Amazon photos are kept; the rest use local icons.
  var PRODUCTS = {
    t1: [
      { img: 'assets/affiliate-icons/vitamins.svg', name: 'Prenatal Vitamins', why: 'Folic acid + iron + DHA for early development', asin: 'B07M6T3XBB' },
      { img: 'https://m.media-amazon.com/images/P/B001F731N0.01._SCMZZZZZZZ_.jpg', name: 'Sea-Band Wristbands', why: 'Drug-free acupressure relief for morning sickness', asin: 'B001F731N0' },
      { img: 'assets/affiliate-icons/crackers.svg', name: 'Morning Sickness Crackers', why: 'Plain, easy-to-digest crackers for nausea and low appetite', asin: 'B000GCEQZC' },
      { img: 'https://m.media-amazon.com/images/P/0761187480.01._SCMZZZZZZZ_.jpg', name: '"What to Expect When You\'re Expecting"', why: 'The most trusted pregnancy guide — covers every week', asin: '0761187480' },
      { img: 'assets/affiliate-icons/body-oil.svg', name: 'Pregnancy-Safe Body Oil', why: 'Start early to moisturise skin as it begins to stretch', asin: 'B004HFGOMQ' }
    ],
    t2: [
      { img: 'assets/affiliate-icons/pillow.svg', name: 'U-Shaped Pregnancy Pillow', why: 'The most impactful purchase for sleep comfort in pregnancy', asin: 'B07JMNP3YQ' },
      { img: 'assets/affiliate-icons/clothing.svg', name: 'Maternity Leggings & Tops', why: 'Comfortable, bump-accommodating staples for everyday wear', asin: 'B07Q85S2X2' },
      { img: 'assets/affiliate-icons/cream.svg', name: 'Stretch Mark Cream', why: 'Shea butter and vitamin E to support skin elasticity', asin: 'B001N45I7K' },
      { img: 'assets/affiliate-icons/book.svg', name: 'Baby Names Book', why: 'Start the name conversation early — it takes longer than you think!', asin: 'B08F6TLNT8' }
    ],
    t3: [
      { img: 'assets/affiliate-icons/bag.svg', name: 'Hospital Bag Kit', why: 'Everything you need for labour, delivery, and the postnatal ward', asin: 'B08L7L37Q9' },
      { img: 'assets/affiliate-icons/monitor.svg', name: 'Baby Monitor (Video)', why: 'Peace of mind from day one — video + audio + breathing sensor', asin: 'B01N3M7EZF' },
      { img: 'https://m.media-amazon.com/images/P/B01EFNPD7W.01._SCMZZZZZZZ_.jpg', name: 'Nursing Bra Set (3-pack)', why: 'Essential for postpartum — whether breastfeeding or not', asin: 'B01EFNPD7W' },
      { img: 'assets/affiliate-icons/blanket.svg', name: 'Muslin Swaddle Blankets', why: 'Swaddling calms newborns — you will go through 6+ per day', asin: 'B0153RFTI0' }
    ]
  };

  // ─────────────────────────────────────────────────────────
  //  FAQ DATA
  // ─────────────────────────────────────────────────────────
  const FAQS = [
    { q: 'How is my pregnancy due date calculated?', a: 'Your estimated due date (EDD) is calculated as 280 days (40 weeks) from the first day of your last menstrual period (LMP). This is called Naegele\'s rule. The calculation assumes a 28-day cycle — if your cycle is longer or shorter, your actual due date may differ slightly. Your 12-week dating scan gives a more accurate estimate based on baby\'s actual measurements.' },
    { q: 'Why does pregnancy start from the last period, not conception?', a: 'Doctors and obstetricians count pregnancy from the LMP because it\'s a known, consistent date — the exact moment of ovulation and conception varies and can\'t be pinpointed. So when your period is one week late, you\'re technically already 5 weeks pregnant (2 weeks before ovulation + 3 weeks since). It\'s a convention, not biology.' },
    { q: 'How does IVF or conception dating work here?', a: 'Conception mode treats LMP as conception − 14 days and due date as conception + 266 days (standard obstetric equivalents). IVF Day 3 transfer uses due ≈ transfer + 263 days and LMP equivalent = transfer − 17 days; IVF Day 5 uses due ≈ transfer + 261 days and LMP equivalent = transfer − 19 days. These mirror common online calculator conventions and are estimates only — your clinic’s protocol or an early dating scan can differ and should take priority.' },
    { q: 'How accurate is this due date calculator?', a: 'This calculator uses the standard obstetric formula (Naegele\'s rule). However, due dates are estimates — only about 5% of babies arrive on their exact due date. Most are born within 2 weeks before or after. Your 12-week dating scan, which measures your baby\'s crown-rump length, gives a more accurate estimate and supersedes the LMP calculation if there\'s a significant difference.' },
    { q: 'What is the 5-1-1 rule for contractions?', a: 'The 5-1-1 rule is a standard guideline for when to head to the hospital. It means: your contractions are <strong>5 minutes apart</strong> (measured from the start of one to the start of the next), each one lasts for <strong>1 full minute</strong>, and this pattern has been consistent for <strong>1 full hour</strong>. Always call your doctor, healthcare provider, or hospital before leaving to confirm they are ready for you.' },
    { q: 'How should I use the Baby Kick Counter?', a: 'Standard medical advice is to start counting kicks daily from 28 weeks. Find a time when your baby is usually active (often after a meal or in the evening). You should aim to feel 10 movements (kicks, flutters, swishes, or rolls) within 2 hours. If you don\'t reach 10 in 2 hours, or if you notice a significant decrease in your baby\'s normal movement pattern, contact your maternity unit or doctor immediately.' },
    { q: 'Are the size comparison photos real?', a: 'Size comparisons use familiar fruit and everyday-object references (with OpenMoji icons and photographic references where available) so you can visualise approximate scale. They are illustrative, not clinical measurements.' },
    { q: 'When will I feel my baby move for the first time?', a: 'First movements (called quickening) are typically felt between weeks 16 and 20. First-time mothers often feel them later (around week 20) as they may not recognise the sensation at first. Women who have been pregnant before often recognise the flutter-like movements sooner. From around week 28, your doctor or healthcare provider will ask you to monitor movements daily.' },
    { q: 'Is this tool safe to use? Does it store my data?', a: 'Week and due-date maths run in your browser. Dates you enter are kept in localStorage/sessionStorage on your device (not put in page URLs). Like most websites, we also use Google Analytics, AdSense, and Sentry — see our Privacy Policy for details and how to clear stored data.' }
  ];

  // ─────────────────────────────────────────────────────────
  //  STATE & ANALYTICS
  // ─────────────────────────────────────────────────────────
  function trackEvent(eventName, params) {
    if (typeof gtag === 'function') {
      gtag('event', eventName, params || {});
    }
  }

  var currentMode = 'lmp';
  var currentResult = null;
  var currentImageTab = 'fruit';
  try {
    var storedTab = _ls.getRaw('pwtImageTabPref');
    if (storedTab === 'fruit' || storedTab === 'object') {
      currentImageTab = storedTab;
    }
  } catch(e) {}

  // ─────────────────────────────────────────────────────────
  //  INIT
  // ─────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', function() {
    // Set max date for LMP / conception / transfer inputs to today
    var today = new Date();
    var lmpDateEl = document.getElementById('lmpDate');
    var dueDateEl = document.getElementById('dueDate');
    var todayYmd = formatDateInput(today);
    if (lmpDateEl) lmpDateEl.max = todayYmd;
    if (dueDateEl) {
      dueDateEl.min = formatDateInput(addDaysLocal(today, -28));
      dueDateEl.max = formatDateInput(addDaysLocal(today, 280));
    }
    ['conceptionDate', 'ivf3Date', 'ivf5Date'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.max = todayYmd;
    });

    renderWeeksTimeline(null);
    renderFAQ();
    
    // Render empty growth curve immediately
    renderGrowthCurve(null);

    // Migrate legacy ?lmp= / #lmp= into sessionStorage, then strip query from the address bar
    try {
      var params = new URLSearchParams(window.location.search);
      var hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
      var legacyLmp = params.get('lmp') || hashParams.get('lmp');
      var legacyDue = params.get('due') || hashParams.get('due');
      var legacyCycle = params.get('cycle') || hashParams.get('cycle');
      if (legacyLmp || legacyDue || legacyCycle) {
        storePregnancySession(legacyLmp, legacyDue, legacyCycle);
        if (legacyLmp) _ls.setRaw('pwtSavedLMP', legacyLmp);
        if (legacyDue) _ls.setRaw('pwtSavedDue', legacyDue);
        if (legacyCycle) _ls.setRaw('pwtSavedCycle', legacyCycle);
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', window.location.pathname + (window.location.hash && !hashParams.get('lmp') ? window.location.hash : ''));
        }
      }
    } catch (e) {}

    // Prefill calculator from session/local storage (do not auto-redirect on load)
    if (window.isMainPage) {
      var savedMode = _ls.getRaw('pwtSavedMode') || 'lmp';
      var sLMP = readStoredLMP();
      var sCy = readStoredCycle();
      var sDue = readStoredDue();
      var sConc = readStoredConception();
      var sTrans = readStoredTransfer();
      if (savedMode === 'due' && sDue && document.getElementById('dueDate')) {
        document.getElementById('dueDate').value = sDue;
        switchMode('due');
      } else if (savedMode === 'conception' && sConc && document.getElementById('conceptionDate')) {
        document.getElementById('conceptionDate').value = sConc;
        switchMode('conception');
      } else if (savedMode === 'ivf3' && sTrans && document.getElementById('ivf3Date')) {
        document.getElementById('ivf3Date').value = sTrans;
        switchMode('ivf3');
      } else if (savedMode === 'ivf5' && sTrans && document.getElementById('ivf5Date')) {
        document.getElementById('ivf5Date').value = sTrans;
        switchMode('ivf5');
      } else if (sLMP && document.getElementById('lmpDate')) {
        document.getElementById('lmpDate').value = sLMP;
        if (sCy && document.getElementById('cycleLen')) document.getElementById('cycleLen').value = sCy;
        switchMode('lmp');
      }
    }
});

  // ─────────────────────────────────────────────────────────
  //  MODE SWITCH
  // ─────────────────────────────────────────────────────────
  function switchMode(mode) {
    currentMode = mode;
    var panels = {
      lmp: document.getElementById('lmpMode'),
      due: document.getElementById('dueMode'),
      conception: document.getElementById('conceptionMode'),
      ivf3: document.getElementById('ivf3Mode'),
      ivf5: document.getElementById('ivf5Mode')
    };
    var buttons = {
      lmp: document.getElementById('btnLMP'),
      due: document.getElementById('btnDD'),
      conception: document.getElementById('btnConception'),
      ivf3: document.getElementById('btnIvf3'),
      ivf5: document.getElementById('btnIvf5')
    };
    Object.keys(panels).forEach(function(key) {
      var el = panels[key];
      if (!el) return;
      var on = key === mode;
      el.style.display = on ? 'block' : 'none';
      if (on) el.removeAttribute('hidden');
      else el.setAttribute('hidden', '');
    });
    Object.keys(buttons).forEach(function(key) {
      if (buttons[key]) buttons[key].classList.toggle('active', key === mode);
    });
    try { _ls.setRaw('pwtSavedMode', mode); } catch (e) {}
  }

  function setCalcError(message) {
    var error = document.getElementById('calcError');
    if (!error && message) {
      error = document.createElement('div');
      error.id = 'calcError';
      error.setAttribute('role', 'alert');
      error.style.cssText = 'display:block;margin:0 0 16px;padding:12px 16px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;color:#991b1b;font-size:0.9rem;';
      var anchor = document.getElementById('resultPanel') || document.getElementById('weekCard') || document.body;
      if (anchor.parentNode && anchor !== document.body) {
        anchor.parentNode.insertBefore(error, anchor);
      } else {
        document.body.insertBefore(error, document.body.firstChild);
      }
    }
    if (!error) return;
    if (message) {
      error.textContent = message;
      error.style.display = 'block';
    } else {
      error.textContent = '';
      error.style.display = 'none';
    }
  }

  function clearCalcError() {
    setCalcError('');
  }

  // ─────────────────────────────────────────────────────────
  //  CALCULATE
  // ─────────────────────────────────────────────────────────
  function calculate() {
    clearCalcError();
    var lmpDate;
    var dueDate;
    var cycleLenEl = document.getElementById('cycleLen');
    var cycleLen = 28;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var conceptionYmd = '';
    var transferYmd = '';

    if (currentMode === 'lmp') {
      cycleLen = parseInt(cycleLenEl && cycleLenEl.value, 10) || 28;
      if (cycleLen < 20 || cycleLen > 45) {
        if (cycleLenEl) cycleLenEl.focus();
        setCalcError('Please enter a realistic cycle length between 20 and 45 days.');
        return;
      }
      var lmpVal = document.getElementById('lmpDate') && document.getElementById('lmpDate').value;
      if (!lmpVal) {
        if (document.getElementById('lmpDate')) document.getElementById('lmpDate').focus();
        setCalcError('Please enter the first day of your last period.');
        return;
      }
      lmpDate = parseLocalYMD(lmpVal);
      if (!lmpDate) {
        setCalcError('Please enter a valid last-period date (YYYY-MM-DD).');
        return;
      }
      dueDate = addDaysLocal(lmpDate, 280 + (cycleLen - 28));
    } else if (currentMode === 'due') {
      var dueDateVal = document.getElementById('dueDate') && document.getElementById('dueDate').value;
      if (!dueDateVal) {
        if (document.getElementById('dueDate')) document.getElementById('dueDate').focus();
        setCalcError('Please enter your due date.');
        return;
      }
      var enteredDue = parseLocalYMD(dueDateVal);
      if (!enteredDue) {
        setCalcError('Please enter a valid due date (YYYY-MM-DD).');
        return;
      }
      if (calendarDaysBetween(today, enteredDue) > 280) {
        if (document.getElementById('dueDate')) document.getElementById('dueDate').focus();
        setCalcError('Due date cannot be more than 40 weeks ahead.');
        return;
      }
      // Standard 280-day gestational model for due-date mode
      cycleLen = 28;
      lmpDate = addDaysLocal(enteredDue, -280);
      dueDate = enteredDue;
    } else if (currentMode === 'conception') {
      var concVal = document.getElementById('conceptionDate') && document.getElementById('conceptionDate').value;
      if (!concVal) {
        if (document.getElementById('conceptionDate')) document.getElementById('conceptionDate').focus();
        setCalcError('Please enter your conception date.');
        return;
      }
      var conceptionDate = parseLocalYMD(concVal);
      if (!conceptionDate) {
        setCalcError('Please enter a valid conception date (YYYY-MM-DD).');
        return;
      }
      if (conceptionDate > today) {
        setCalcError('Conception date cannot be in the future.');
        return;
      }
      // Obstetric LMP equivalent = conception − 14; due = conception + 266
      lmpDate = addDaysLocal(conceptionDate, -14);
      dueDate = addDaysLocal(conceptionDate, 266);
      conceptionYmd = formatLocalYMD(conceptionDate);
      cycleLen = 28;
    } else if (currentMode === 'ivf3' || currentMode === 'ivf5') {
      var transferId = currentMode === 'ivf3' ? 'ivf3Date' : 'ivf5Date';
      var transferVal = document.getElementById(transferId) && document.getElementById(transferId).value;
      var dayOffset = currentMode === 'ivf3' ? 3 : 5;
      var dueOffset = currentMode === 'ivf3' ? 263 : 261;
      var lmpOffset = 14 + dayOffset; // day-3 → 17, day-5 → 19
      if (!transferVal) {
        if (document.getElementById(transferId)) document.getElementById(transferId).focus();
        setCalcError('Please enter your IVF Day ' + dayOffset + ' transfer date.');
        return;
      }
      var transferDate = parseLocalYMD(transferVal);
      if (!transferDate) {
        setCalcError('Please enter a valid transfer date (YYYY-MM-DD).');
        return;
      }
      if (transferDate > today) {
        setCalcError('Transfer date cannot be in the future.');
        return;
      }
      lmpDate = addDaysLocal(transferDate, -lmpOffset);
      dueDate = addDaysLocal(transferDate, dueOffset);
      transferYmd = formatLocalYMD(transferDate);
      cycleLen = 28;
    } else {
      setCalcError('Unknown calculator mode. Please refresh and try again.');
      return;
    }

    if (lmpDate > today) {
      setCalcError('The first day of your last period cannot be in the future.');
      return;
    }

    var ga = gestationalAgeFromLMP(lmpDate, today);
    if (!ga) {
      setCalcError('Your last period date appears to be in the future. Please check the date.');
      return;
    }

    var completedWeeks = ga.completedWeeks;
    var daysExtra = ga.daysIntoWeek;
    var daysSinceLMP = ga.daysSinceLMP;

    if (completedWeeks > 42) {
      currentResult = null;
      window.calculatedDueDate = null;
      window.currentShareData = null;
      var pastPanel = document.getElementById('resultPanel');
      if (pastPanel) {
        pastPanel.hidden = true;
        pastPanel.style.display = 'none';
      }
      setCalcError('Past 42 weeks (' + completedWeeks + 'w ' + daysExtra + 'd) — contact your maternity unit / baby may have arrived. We do not have week pages beyond week 42.');
      trackEvent('calculate_week', { mode: currentMode, past_term: true });
      return;
    }

    var lmpYmd = formatLocalYMD(lmpDate);
    var dueYmd = formatLocalYMD(dueDate);
    var pageWeek = pageWeekFromCompleted(completedWeeks);
    var daysUntilDue = calendarDaysBetween(today, dueDate);
    var trimester = getTrimesterFromWeek(Math.max(completedWeeks, 1));
    var progress = Math.min((daysSinceLMP / 280) * 100, 100);

    // Persist for returning users (localStorage) and this session (sessionStorage) — never put dates in the URL
    try {
      _ls.setRaw('pwtSavedMode', currentMode);
      _ls.setRaw('pwtSavedLMP', lmpYmd);
      _ls.setRaw('pwtSavedCycle', String(cycleLen));
      _ls.setRaw('pwtSavedDue', dueYmd);
      if (currentMode === 'due' && document.getElementById('dueDate')) {
        _ls.setRaw('pwtSavedDue', document.getElementById('dueDate').value);
      }
      if (conceptionYmd) _ls.setRaw('pwtSavedConception', conceptionYmd);
      if (transferYmd) _ls.setRaw('pwtSavedTransfer', transferYmd);
    } catch (e) {}
    storePregnancySession(lmpYmd, dueYmd, cycleLen, { conception: conceptionYmd, transfer: transferYmd });
    saveWeekNotes(pageWeek, { dueDate: dueYmd, trimester: trimester });

    currentResult = {
      weekNum: pageWeek,
      completedWeeks: completedWeeks,
      daysExtra: daysExtra,
      dueDate: dueDate,
      daysUntilDue: daysUntilDue,
      trimester: trimester,
      progress: progress,
      lmpDate: lmpDate
    };
    window.calculatedDueDate = dueDate;

    if (window.isMainPage) {
      window.location.href = pageWeek + '-weeks-pregnant.html';
      return;
    }

    // On week pages, calculate() should not replace the page's week content — banner handles personalisation
    renderResult(currentResult);

    trackEvent('calculate_week', { mode: currentMode });
}

  // ─────────────────────────────────────────────────────────
  //  MILESTONE HELPER
  // ─────────────────────────────────────────────────────────
  function getMilestone(w) {
    if (w === 1) return { icon: '🗓️', title: 'Week 1: Cycle begins!', sub: 'Your body is preparing for ovulation. It\'s the perfect time to optimize your health and start prenatal vitamins.' };
    if (w === 2) return { icon: '✨', title: 'Ovulation week!', sub: 'This is when conception typically happens. An egg is released and waiting to be fertilized.' };
    if (w === 3) return { icon: '🧬', title: 'Conception!', sub: 'The fertilized egg is traveling down the fallopian tube and rapidly dividing into a blastocyst.' };
    if (w === 4) return { icon: '🎉', title: 'Positive test!', sub: 'Congratulations — your journey has officially begun! Start folic acid 400mcg daily if you haven\'t already.' };
    if (w === 5) return { icon: '🩸', title: 'Missed period', sub: 'The pregnancy hormone hCG is now high enough to be clearly detected. The neural tube is beginning to form.' };
    if (w === 6) return { icon: '💓', title: 'Baby\'s heart is beating!', sub: 'A tiny heartbeat of 100–160 bpm has formed. You may see it flickering on an early scan this week.' };
    if (w === 7) return { icon: '🧠', title: 'Brain development', sub: 'Baby\'s brain is rapidly developing, generating about 100,000 new brain cells every minute!' };
    if (w === 8) return { icon: '🌱', title: 'All major organs are forming!', sub: 'This is one of the most critical development weeks. Heart, brain, liver, and kidneys are all being built.' };
    if (w === 9) return { icon: '🦴', title: 'Bones and muscles', sub: 'Tiny bones are beginning to ossify (harden) and baby is making small, spontaneous movements.' };
    if (w === 10) return { icon: '🎓', title: 'Graduating to a fetus!', sub: 'The embryonic stage is officially over. Baby is now a fetus, and the vital organs are fully formed and starting to function.' };
    if (w === 11) return { icon: '👣', title: 'Fingers and toes', sub: 'Baby\'s hands and feet are losing their webbing, and tiny tooth buds are forming under the gums.' };
    if (w === 12) return { icon: '🌟', title: 'Dating scan week!', sub: 'The 12-week scan confirms your due date and checks for chromosomal conditions. Miscarriage risk drops sharply after this point.' };
    if (w === 13) return { icon: '🌸', title: 'End of the first trimester', sub: 'You are completing weeks 1–13. Energy often returns soon; many people share news after this point.' };
    if (w === 14) return { icon: '🌸', title: 'Second trimester begins!', sub: 'Weeks 14–27. Energy often returns, nausea fades for many, and baby\'s facial muscles can squint, frown, and suck a thumb.' };
    if (w === 15) return { icon: '👀', title: 'Sensing light', sub: 'Even though their eyes are fused shut, baby can now sense bright light from outside your belly.' };
    if (w === 16) return { icon: '🦋', title: 'First flutters', sub: 'You might start feeling \'quickening\' — tiny movements that feel like gas bubbles or butterfly wings.' };
    if (w === 17) return { icon: '🫀', title: 'Heartbeat getting stronger', sub: 'Baby\'s heartbeat is now easily detectable with a standard doppler and their hearing is starting to develop.' };
    if (w === 18) return { icon: '🤸', title: 'Acrobatics in the womb', sub: 'Baby is twisting, rolling, and punching inside the amniotic fluid. You\'ll feel these movements more distinctly soon.' };
    if (w === 19) return { icon: '🛡️', title: 'Protective coating', sub: 'A waxy white substance called vernix is forming to protect baby\'s delicate skin from the amniotic fluid.' };
    if (w === 20) return { icon: '🎊', title: 'Halfway there!', sub: 'Exactly halfway through your pregnancy! Your 20-week anatomy scan checks every organ in detail — and you may find out the sex.' };
    if (w === 21) return { icon: '👅', title: 'Taste buds forming', sub: 'Baby is swallowing amniotic fluid and can actually taste the different flavors of the food you eat!' };
    if (w === 22) return { icon: '🎶', title: 'Hearing your voice', sub: 'Baby\'s hearing is fully developed. They can hear your heartbeat, digestion, and the sound of your voice.' };
    if (w === 23) return { icon: '🫁', title: 'Breathing practice', sub: 'Baby is practicing breathing motions, drawing amniotic fluid into their developing lungs.' };
    if (w === 24) return { icon: '🏥', title: 'Viability milestone', sub: 'This is a major medical milestone. Babies born at 24 weeks now have a chance of survival with specialized NICU care.' };
    if (w === 25) return { icon: '✋', title: 'A firm grip', sub: 'Baby\'s hands are fully formed and they are learning to grip things, often holding onto their umbilical cord.' };
    if (w === 26) return { icon: '👁️', title: 'Eyes opening', sub: 'Baby\'s eyes are beginning to open and blink. They are starting to distinguish between light and dark.' };
    if (w === 27) return { icon: '👶', title: 'End of the second trimester', sub: 'You are completing weeks 14–27. Baby is gaining weight rapidly. Strong movements are common every day.' };
    if (w === 28) return { icon: '👶', title: 'Third trimester begins!', sub: 'Weeks 28+. Baby may be dreaming (REM sleep). Start preparing your hospital bag if you have not already.' };
    if (w === 29) return { icon: '🦴', title: 'Bones hardening', sub: 'Baby\'s skeleton is hardening. Ensure you are getting plenty of calcium to support this rapid bone growth.' };
    if (w === 30) return { icon: '🧠', title: 'Brain folds forming', sub: 'Instead of being smooth, baby\'s brain is developing the characteristic grooves and folds to hold more brain tissue.' };
    if (w === 31) return { icon: '💪', title: 'Stronger kicks', sub: 'As space gets tighter, those flutters turn into sharp jabs and kicks. You might even see a foot press against your belly!' };
    if (w === 32) return { icon: '👶', title: 'Head down position', sub: 'Many babies start to turn cephalic (head down) around this time to prepare for birth.' };
    if (w === 33) return { icon: '🛡️', title: 'Immune system boost', sub: 'You are passing your antibodies to baby through the placenta, helping build their immune system for the outside world.' };
    if (w === 34) return { icon: '💅', title: 'Fingernails and toenails', sub: 'Tiny fingernails have reached the tips of baby\'s fingers. They might even scratch themselves in the womb.' };
    if (w === 35) return { icon: '⚖️', title: 'Gaining fat', sub: 'Baby is putting on about half a pound a week. This fat will help regulate their body temperature after birth.' };
    if (w === 36) return { icon: '🎈', title: 'Lungs maturing', sub: 'Baby\'s lungs are nearing full maturity and producing surfactant, a substance needed to keep air sacs open.' };
    if (w === 37) return { icon: '🎀', title: 'Early term!', sub: 'ACOG early term starts at 37w0d (through 38w6d). Organs are ready to function. Rest and finalize your birth plan.' };
    if (w === 38) return { icon: '🍉', title: 'Still early term', sub: 'Through 38w6d you remain early term. Baby sheds vernix and lanugo into the amniotic fluid (later meconium).' };
    if (w === 39) return { icon: '⏳', title: 'Full term!', sub: 'ACOG full term is 39w0d–40w6d. Baby is fully formed — keep an eye out for signs of labour.' };
    if (w === 40) return { icon: '✨', title: 'Due date week!', sub: 'Still full term through 40w6d. Only about 5% of babies arrive on their exact due date — stay calm and trust your body.' };
    if (w === 41) return { icon: '🤗', title: 'Late term', sub: 'ACOG late term is 41w0d–41w6d. Completely common — your clinician will monitor you closely and may discuss induction.' };
    if (w >= 42) return { icon: '⏰', title: 'Post-term', sub: 'ACOG post-term is 42w0d+. Your doctor will usually discuss induction to keep you and baby safe.' };
    return null;
  }

  // ─────────────────────────────────────────────────────────
  //  SHARE RESULT
  // ─────────────────────────────────────────────────────────
  function shareResult() {
    if (!currentResult || currentResult.pastTerm || currentResult.completedWeeks > 42) return;
    var cw = currentResult.completedWeeks != null ? currentResult.completedWeeks : currentResult.weekNum;
    var dd = currentResult.daysExtra != null ? currentResult.daysExtra : 0;
    var due = formatDisplayDate(currentResult.dueDate);
    var txt = 'I\'m ' + cw + ' weeks and ' + dd + ' days pregnant! 🌸\nMy due date is ' + due + '\nFind out your pregnancy week free: https://www.pregnancyweektracker.com';  
    var btn = document.getElementById('shareBtn');
    if (navigator.share) {
      navigator.share({ title: 'My Pregnancy Week', text: txt }).catch(function() {});
  } else {
      var origHtml = btn ? btn.innerHTML : 'Save / Share Due Date';
      navigator.clipboard.writeText(txt).then(function() {
        if (btn) {
          btn.innerHTML = '✓ Copied to clipboard!';
          setTimeout(function() { btn.innerHTML = origHtml; }, 2500);
        }
    }).catch(function() { prompt('Copy this to share:', txt); });
  }
}

  function copyGenderResult(encodedText, btnEl) {
    var txt = decodeURIComponent(encodedText);
    var btn = btnEl || document.getElementById('gCopyBtn');
    var origHtml = btn ? btn.innerHTML : 'Copy';
    navigator.clipboard.writeText(txt).then(function() {
      if (btn) {
        btn.textContent = '✓ Copied!';
        setTimeout(function() { btn.innerHTML = origHtml; }, 2500);
      }
  }).catch(function() { prompt('Copy this:', txt); });
}

  // ─────────────────────────────────────────────────────────
  //  RENDER RESULT
  // ─────────────────────────────────────────────────────────
  function renderResult(r) {
    var resultPanel = document.getElementById('resultPanel');
    if (resultPanel) {
        resultPanel.hidden = false;
        resultPanel.style.display = 'block';
        setTimeout(function() { resultPanel.classList.add('reveal'); }, 50);
        
        saveWeekNotes(r.weekNum, { dueDate: r.dueDate ? formatLocalYMD(r.dueDate) : '', trimester: r.trimester });
        renderNextSteps(r.weekNum);
    }

    
    var weekData = WEEKS.find(function(w) { return w.week === r.weekNum; }) || WEEKS[WEEKS.length - 1];
    var trimLabel = ['First', 'Second', 'Third'][r.trimester - 1] + ' Trimester';
    var daysStr = r.daysUntilDue >= 0 ? r.daysUntilDue + ' days to go' : Math.abs(r.daysUntilDue) + ' days overdue';
    var completedWeeks = r.completedWeeks != null ? r.completedWeeks : r.weekNum;
    var daysExtra = r.daysExtra != null ? r.daysExtra : 0;

    // ── Celebratory headline (completed weeks · BabyCenter/NHS style) ──
    var gestPhrase = formatGestationalPhrase(completedWeeks, daysExtra);
    var sizeNote = weekData.size_mm > 0 ? ' — about ' + (weekData.size_mm >= 10 ? (weekData.size_mm / 10).toFixed(1) + ' cm' : weekData.size_mm + ' mm') + ' long' : '';
    var dueNote  = r.daysUntilDue >= 0
      ? 'Due date: ' + formatDisplayDate(r.dueDate) + ' &nbsp;·&nbsp; ' + r.daysUntilDue + ' days to go'
      : formatDisplayDate(r.dueDate) + ' &nbsp;·&nbsp; ' + Math.abs(r.daysUntilDue) + ' days past your due date';
    var rh = document.getElementById('resultHeadline');
    if (rh) {
      rh.innerHTML =
        '<div class="rh-week">You\'re ' + gestPhrase + ' pregnant</div>' +
        '<div class="rh-baby">Baby is the size of a <strong>' + ((weekData.singleMode || r.weekNum <= 2) ? weekData.size : (weekData[currentImageTab + 'Label'] || weekData.size)).toLowerCase() + '</strong>' + sizeNote + '</div>' +
        '<div class="rh-sub">' + dueNote + ' &nbsp;·&nbsp; ' + completedWeeks + 'w ' + daysExtra + 'd</div>';
      rh.style.display = 'block';
    }
      
    window.currentShareData = {
      title: "My Pregnancy Tracker",
      text: "I'm " + gestPhrase + " pregnant! My estimated due date is " + formatDisplayDate(r.dueDate) + ".",
      url: window.location.origin
    };

    // ── Milestone banner ──────────────────────────────────
    var ms = getMilestone(r.weekNum);
    var msBanner = document.getElementById('milestoneBanner');
    if (ms) {
      msBanner.innerHTML = '<span class="ms-icon">' + ms.icon + '</span><div class="ms-title">' + ms.title + '</div><div class="ms-sub">' + ms.sub + '</div>';
      msBanner.style.display = 'block';
  } else {
      msBanner.style.display = 'none';
  }

    // ── Show share row ────────────────────────────────────
    var shareRow = document.getElementById('shareRow');
    if (shareRow) shareRow.style.display = 'flex';

    // ── Size Visualizer ───────────────────────────────────
    updateSizeVisualizer(r.weekNum);

    // Stats grid
    var statGrid = document.getElementById('statGrid');
    if (statGrid) {
      statGrid.innerHTML = [
        '<div class="result-stat"><div class="stat-value">' + completedWeeks + 'w ' + daysExtra + 'd</div><div class="stat-label">Gestational age</div><div class="stat-sub">You\'re ' + gestPhrase + ' pregnant</div></div>',
        '<div class="result-stat"><div class="stat-value">' + formatDisplayDate(r.dueDate) + '</div><div class="stat-label">Due Date (EDD)</div><div class="stat-sub">' + daysStr + '</div></div>',
        '<div class="result-stat"><div class="stat-value">' + trimLabel.split(' ')[0] + '</div><div class="stat-label">Trimester</div><div class="stat-sub">Weeks ' + trimesterRangeLabel(r.trimester) + '</div></div>'
      ].join('');
    }

    // Trimester bar
    var t1W = r.trimester === 1 ? 'font-weight:700;color:var(--primary)' : '';
    var t2W = r.trimester === 2 ? 'font-weight:700;color:var(--primary)' : '';
    var t3W = r.trimester === 3 ? 'font-weight:700;color:var(--primary)' : '';
    var trimBar = document.getElementById('trimBar');
    if (trimBar) {
      trimBar.hidden = false;
      trimBar.innerHTML =
        '<div class="trimester-labels"><span style="' + t1W + '">1st Trimester</span><span style="' + t2W + '">2nd Trimester</span><span style="' + t3W + '">3rd Trimester</span></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + r.progress.toFixed(1) + '%"></div></div>' +
        '<div class="trimester-dividers"><span class="tri-div">Week 1</span><span class="tri-div">Week 14</span><span class="tri-div">Week 28</span><span class="tri-div">Week 40</span></div>';
    }

    var products = PRODUCTS[r.trimester === 1 ? 't1' : r.trimester === 2 ? 't2' : 't3'];

    // Week detail card
    document.getElementById('weekCard').innerHTML = generateWeekCardHtml(r.weekNum, weekData, products, trimLabel, currentImageTab);
    
    renderGrowthCurve(r.weekNum);
    updateSizeVisualizer(r.weekNum);
    renderWeeksTimeline(r.weekNum);
}

  function generateWeekCardHtml(weekNum, weekData, products, trimLabel, currentImageTab) {
    var isSingleMode = weekData.singleMode || weekNum <= 2;
    var cardImgTab = isSingleMode ? 'fruit' : currentImageTab;
    var headerImageEmoji = weekData[cardImgTab + 'Emoji'] || weekData.emoji;
    var headerImageLabel = isSingleMode
      ? (weekData.singleLabel || weekData.fruitLabel || weekData.size)
      : (weekData[cardImgTab + 'Label'] || weekData.size);
    var imgSrc = localWeekPhoto(weekNum, cardImgTab);
    var modalAlt = isSingleMode
      ? 'Week ' + weekNum + ' — ' + headerImageLabel
      : 'Week ' + weekNum + ' ' + cardImgTab + ' size comparison';
    
    var imgClickAttr = imgSrc ? ' onclick="openImgModal(\'' + imgSrc + '\', \'' + modalAlt + '\')" style="cursor:zoom-in" data-tooltip="Click to enlarge"' : '';

    var ttcBadge = (weekNum <= 3)
      ? ' <span class="ttc-badge" style="background:#fdf2f8;color:#db2777;border:1px solid #fbcfe8;padding:2px 8px;border-radius:12px;font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-left:8px;vertical-align:middle;display:inline-block;">Pre-Conception / TTC Phase</span>'
      : '';

    var checklistHtml = '';
    if (weekData.checklist && weekData.checklist.length > 0) {
      checklistHtml += '<div class="week-checklist-section" style="margin-top:24px;border-top:1px solid var(--border);padding-top:20px;">' +
        '<h3 style="font-size:1.1rem;color:var(--text);margin-bottom:12px;display:flex;align-items:center;gap:6px"><span>📝</span> Week ' + weekNum + ' Interactive Checklist</h3>' +
        '<p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:14px">Cross off tasks as you complete them. Your progress saves automatically.</p>' +
        '<div class="week-checklist-list" style="display:flex;flex-direction:column;gap:10px">';

      var checkState = {};
      try {
        var storedState = _ls.getRaw('pwtChecklistState');
        if (storedState) checkState = JSON.parse(storedState);
      } catch (e) {}

      weekData.checklist.forEach(function(item, idx) {
        var key = 'w' + weekNum + '_t' + idx;
        var checked = checkState[key] ? ' checked' : '';
        var completedStyle = checkState[key] ? 'text-decoration:line-through;opacity:0.6;' : '';

        checklistHtml += '<label class="week-checklist-item" style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;font-size:0.9rem;color:var(--text);line-height:1.4">' +
          '<input type="checkbox" class="week-checklist-checkbox" data-key="' + key + '" onchange="toggleChecklistItem(' + weekNum + ', ' + idx + ')"' + checked + ' style="margin-top:3px;accent-color:var(--primary);width:16px;height:16px;cursor:pointer;">' +
          '<span class="week-checklist-text" id="lbl_' + key + '" style="' + completedStyle + '">' + item + '</span>' +
          '</label>';
      });
      checklistHtml += '</div></div>';
    }

    var privacySealHtml = 
      '<div class="privacy-trust-seal" style="margin-top:24px;display:flex;align-items:center;gap:8px;background:rgba(16,185,129,0.04);border:1px solid rgba(16,185,129,0.2);padding:12px 14px;border-radius:10px;font-size:0.8rem;color:#065f46;line-height:1.4">' +
        '<span style="font-size:1.2rem">🔒</span>' +
        '<div>Dates stay in this browser. There is no pregnancy account. Analytics and ads, if they load, are separate third-party scripts.</div>' +
      '</div>';

    var referencesHtml = 
      '<details open class="medical-sources-accordion" style="margin-top:16px;background:rgba(0,0,0,0.01);border:1px solid var(--border);border-radius:10px;padding:8px 12px;cursor:pointer;font-size:0.8rem;color:var(--text-muted)">' +
        '<summary style="font-weight:700;color:var(--text);outline:none;user-select:none;list-style:none;">Sources for this week</summary>' +
        '<div style="margin-top:10px;line-height:1.5;cursor:default;">' +
          'General educational notes. Not a clinical review. Public guidelines you can read yourself:' +
          '<ul style="margin-top:6px;padding-left:18px;margin-bottom:0">' +
            '<li><strong>WHO (World Health Organization):</strong> Standards for pregnancy progression, gestational measurements, and pre-conception/prenatal nutritional recommendations.</li>' +
            '<li><strong>ACOG (American College of Obstetricians and Gynecologists):</strong> Clinical standards for prenatal screenings, genetic testing, and lifestyle boundaries (exercise, safe foods).</li>' +
            '<li><strong>NHS (National Health Service, UK):</strong> Pregnancy development milestones, fetal movement safety practices, and induction scheduling protocols.</li>' +
          '</ul>' +
        '</div>' +
      '</details>';

    var productsHtml = 
      '<div class="ui-curated-section" style="margin-top:24px">' +
      '<h2>Recommended for ' + trimLabel + '</h2>' +
      '<p class="tip-sub" style="font-size:0.8rem;color:var(--text-muted);line-height:1.65;margin-top:10px;margin-bottom:16px;font-style:italic;">Note: As an Amazon Associate we earn from qualifying purchases. This supports our free tracker.</p>' +
      '<div class="ui-grid-layout">' +
      (products && products.length > 0 ? products.map(function(p) {
        var safeName = escapeHtml(p.name);
        var safeWhy = escapeHtml(p.why);
        var safeImg = escapeHtml(p.img);
        var isRemoteImg = /^https?:\/\//.test(p.img);
        var fallbackSrc = escapeHtml(isRemoteImg ? getAffiliateFallbackSrc(p.asin) : '');
        var productUrl = escapeHtml(amzLink(p.asin));
        return '<a class="ui-grid-card" href="' + productUrl + '" target="_blank" rel="sponsored noopener noreferrer" style="align-items:center;">' +
          '<div class="ui-grid-icon" style="background:transparent; padding:0; height:48px; width:48px; border-radius:8px; overflow:hidden;"><img src="' + safeImg + '" alt="' + safeName + '" data-fallback-src="' + fallbackSrc + '" data-fallback-tried="0" onerror="handleAffiliateImageFallback(this)" onload="validateAffiliateImage(this)" style="width:100%; height:100%; object-fit:cover; display:block;"></div>' +
          '<div><div class="ui-grid-title">' + safeName + '</div><div class="ui-grid-desc">' + safeWhy + '</div></div>' +
          '</a>';
      }).join('') : '') +
      '</div></div>';

    var sizeSubHtml = 'Microscopic — not yet visible';
    if (weekData.size_mm > 0) {
      var measurementSuffix = '';
      if (weekNum >= 4 && weekNum <= 19) {
        measurementSuffix = ' (CRL)';
      } else if (weekNum >= 20) {
        measurementSuffix = ' (CHL)';
      }
      sizeSubHtml = 'Approx. ' + (weekData.size_mm / 10).toFixed(1) + ' cm / ' + (weekData.size_mm / 25.4).toFixed(1) + ' inches long' + measurementSuffix;
      if (weekData.weight_g > 0) {
        var weightStr = '';
        if (weekData.weight_g >= 1000) {
          var kg = (weekData.weight_g / 1000).toFixed(2);
          var lbs = (weekData.weight_g * 0.00220462).toFixed(1);
          weightStr = kg + ' kg (' + lbs + ' lbs)';
        } else {
          var oz = (weekData.weight_g * 0.035274).toFixed(1);
          weightStr = weekData.weight_g + ' g (' + oz + ' oz)';
        }
        sizeSubHtml += ' | ~' + weightStr + ' / ~' + weekData.weight_g + ' mL volume';
      }
    }

    var measurementNoticeHtml = '';
    if (weekNum >= 4) {
      if (weekNum === 20) {
        measurementNoticeHtml = '<div class="crl-chl-notice" style="margin-top:16px;background:#431407;border:1px solid #7c2d12;padding:14px 16px;border-radius:12px;font-size:0.85rem;color:#ffffff;line-height:1.5;display:flex;gap:10px;align-items:flex-start;text-align:left;">' +
          '<span style="font-size:1.3rem;line-height:1.2;">📏</span>' +
          '<div>' +
            '<strong style="display:block;margin-bottom:4px;">Why did the length suddenly jump? (CRL to CHL)</strong> ' +
            'Before Week 20, baby size is measured in <strong>Crown-to-Rump Length (CRL)</strong> (head to bottom, because legs are curled). ' +
            'Starting at Week 20, measurement shifts to <strong>Crown-to-Heel Length (CHL)</strong> (head to toe). ' +
            'This causes an apparent "jump" in length from ~15cm to ~25cm, but the baby\'s actual weight and volume continue to grow on a smooth, steady curve.' +
          '</div>' +
        '</div>';
      } else if (weekNum < 20) {
        measurementNoticeHtml = '<div class="crl-chl-notice" style="margin-top:16px;background:#334155;border:1px solid #475569;padding:14px 16px;border-radius:12px;font-size:0.85rem;color:#ffffff;line-height:1.5;display:flex;gap:10px;align-items:flex-start;text-align:left;">' +
          '<span style="font-size:1.3rem;line-height:1.2;">📏</span>' +
          '<div>' +
            '<strong style="display:block;margin-bottom:4px;">Size Measurement: Crown-to-Rump Length (CRL)</strong> ' +
            'Because the baby\'s legs are curled up against their body, fetal length at this stage is measured from the top of the head (crown) to the bottom (rump). This is the standard clinical method until Week 20.' +
          '</div>' +
        '</div>';
      } else {
        measurementNoticeHtml = '<div class="crl-chl-notice" style="margin-top:16px;background:#334155;border:1px solid #475569;padding:14px 16px;border-radius:12px;font-size:0.85rem;color:#ffffff;line-height:1.5;display:flex;gap:10px;align-items:flex-start;text-align:left;">' +
          '<span style="font-size:1.3rem;line-height:1.2;">📏</span>' +
          '<div>' +
            '<strong style="display:block;margin-bottom:4px;">Size Measurement: Crown-to-Heel Length (CHL)</strong> ' +
            'From Week 20 onward, as the baby stretches out, length is measured from the top of the head (crown) to the heel of the foot (CHL). This is why length measurements after Week 20 appear significantly larger.' +
          '</div>' +
        '</div>';
      }
    }

    return '<div class="week-card-header">' +
        '<div class="week-image-box">' +
          '<div class="week-emoji"' + imgClickAttr + '>' + weekImg(weekNum, headerImageEmoji, cardImgTab) + '</div>' +
          (imgSrc ? '<div class="enlarge-hint">🔍 Tap to enlarge</div>' : '') +
          (!isSingleMode ? '<div class="week-image-tabs">' +
            '<button class="week-image-tab' + (currentImageTab === 'fruit' ? ' active' : '') + '" type="button" onclick="setWeekImageTab(&apos;fruit&apos;, ' + weekNum + ')">Food</button>' +
            '<button class="week-image-tab' + (currentImageTab === 'object' ? ' active' : '') + '" type="button" onclick="setWeekImageTab(&apos;object&apos;, ' + weekNum + ')">Object</button>' +
          '</div>' : '') +
        '</div>' +
        '<div class="week-header-content">' +
          '<div class="week-title-wrap">' +
            '<div class="week-number">Week ' + weekNum + (weekNum > 40 ? '' : ' of 40') + ttcBadge + '</div>' +
            '<div class="week-size">' + headerImageLabel + '</div>' +
            '<div class="week-size-sub">' + sizeSubHtml + '</div>' +
          '</div>' +
          (window.isMainPage
            ? ('<div class="week-header-grid">' +
                '<div class="week-section"><h3><span>👶</span> Baby&apos;s Development</h3><p>' + weekData.baby + '</p></div>' +
                '<div class="week-section"><h3><span>🤰</span> What You May Feel</h3><p>' + weekData.mom + '</p></div>' +
              '</div>')
            : '') +
          measurementNoticeHtml +
        '</div>' +
      '</div>' +
      '<div class="week-card-body">' +
        '<div class="week-tip"><span>💡</span><span><strong>This week&apos;s tip:</strong> ' + weekData.tip + '</span></div>' +
        checklistHtml +
        privacySealHtml +
        referencesHtml +
        productsHtml +
      '</div>';
  }

  // ─────────────────────────────────────────────────────────
  //  RENDER WEEKS TIMELINE
  // ─────────────────────────────────────────────────────────
  function renderWeeksTimeline(currentWeek) {
    var trimesters = [
      { label: 'First Trimester', range: [1, 13] },
      { label: 'Second Trimester', range: [14, 27] },
      { label: 'Third Trimester', range: [28, 42] }
    ];
    var html = '';
    var onMainPage = !!window.isMainPage;
    trimesters.forEach(function(tri) {
      html += '<div class="tri-group">';
      html += '<div class="tri-group-title"><span class="tri-badge">' + tri.label + '</span> Weeks ' + tri.range[0] + '–' + tri.range[1] + '</div>';
      html += '<div class="weeks-grid">';
      for (var w = tri.range[0]; w <= tri.range[1]; w++) {
        var wd = WEEKS.find(function(x) { return x.week === w; });
        if (!wd) continue;
        var isCurrent = currentWeek !== null && w === currentWeek;
        // Weeks 1-2 are single-mode: always show fruit image, ignore object tab
        var chipTab = (w <= 2) ? 'fruit' : currentImageTab;
        var weekChipLabel = wd.singleLabel || wd[chipTab + 'Label'] || wd.size;
        // All tiles link to the dedicated week page (MPA architecture)
        html += '<a href="' + w + '-weeks-pregnant.html" class="week-chip' + (isCurrent ? ' current' : '') + '" data-week="' + w + '" data-tooltip="View Week ' + w + ' development details" style="text-decoration: none; color: inherit;">' +
          '<div class="week-chip-num">Week ' + w + (isCurrent ? ' ◀ You' : '') + '</div>' +
          '<div class="week-chip-emoji">' + weekImg(w, wd[chipTab + 'Emoji'] || wd.emoji, chipTab) + '</div>' +
          '<div class="week-chip-size">' + weekChipLabel + '</div>' +
          '</a>';
    }
      html += '</div></div>';
  });
    var timelineEl = document.getElementById('weeksTimeline');
    if (timelineEl) {
        timelineEl.innerHTML = html;
    }
}


  window.toggleChecklistItem = function(weekNum, idx) {
    var key = 'w' + weekNum + '_t' + idx;
    var checkbox = document.querySelector('input[data-key="' + key + '"]');
    var labelText = document.getElementById('lbl_' + key);
    
    if (checkbox && labelText) {
      var isChecked = checkbox.checked;
      if (isChecked) {
        labelText.style.textDecoration = 'line-through';
        labelText.style.opacity = '0.6';
        labelText.classList.add('completed');
      } else {
        labelText.style.textDecoration = 'none';
        labelText.style.opacity = '1.0';
        labelText.classList.remove('completed');
      }
      
      try {
        var checkState = {};
        var storedState = _ls.getRaw('pwtChecklistState');
        if (storedState) {
          checkState = JSON.parse(storedState);
        }
        checkState[key] = isChecked;
        _ls.setRaw('pwtChecklistState', JSON.stringify(checkState));
      } catch (e) {
        console.error('Failed to save checklist state', e);
      }
    }
  };

  function showWeekDetail(weekNum) {
    try {
      var debug = document.getElementById('debugOutput');
      if (debug) debug.innerHTML = "Starting showWeekDetail for week: " + weekNum;

      var wd = WEEKS.find(function(w) { return w.week === weekNum; });
      if (!wd) return;

      trackEvent('select_pregnancy_week', { week: weekNum });

      // Highlight the tapped chip, clear previous highlight
      document.querySelectorAll('.week-chip').forEach(function(c) { c.classList.remove('active-detail'); });
      var chip = document.querySelector('.week-chip[data-week="' + weekNum + '"]');
      if (chip) chip.classList.add('active-detail');

      // Show the calculator-style result panel for a consistent week experience
      var resultPanel = document.getElementById('resultPanel');
      if (resultPanel) {
        resultPanel.hidden = false;
        resultPanel.style.display = 'block';
        resultPanel.classList.add('reveal');

        renderNextSteps(weekNum);
      }
      var shareRow = document.getElementById('shareRow');
      if (shareRow) shareRow.style.display = 'none';

      var isIndia = USER_LOCALE.domain === 'amazon.in';
      var indiaNote = (wd.size_in && isIndia)
        ? '<div style="font-size:0.78rem;background:var(--accent-light);border-radius:8px;padding:8px 12px;margin-top:12px;border-left:3px solid var(--accent)">🇮🇳 Indian size equivalent: <strong>' + wd.size_in + '</strong></div>'
        : '';

      // Update headline when manually selecting a week so previous calc results don't stay visible
      document.getElementById('resultHeadline').innerHTML =
        '<div class="rh-week">Week ' + weekNum + ' selected</div>' +
        '<div class="rh-baby">Baby is the size of a <strong>' + ((wd.singleMode || weekNum <= 2) ? wd.size : (wd[currentImageTab + 'Label'] || wd.size)).toLowerCase() + '</strong>' +
          (wd.size_mm > 0 ? ' — about ' + (wd.size_mm >= 10 ? (wd.size_mm / 10).toFixed(1) + ' cm long' : wd.size_mm + ' mm') : '') +
        '</div>' +
        '<div class="rh-sub">This is the week you tapped. The headline is now synced to the week card above.</div>';

      var ms = getMilestone(weekNum);
      var msBanner = document.getElementById('milestoneBanner');
      if (ms) {
        msBanner.innerHTML = '<span class="ms-icon">' + ms.icon + '</span><div class="ms-title">' + ms.title + '</div><div class="ms-sub">' + ms.sub + '</div>';
        msBanner.style.display = 'block';
      } else {
        msBanner.style.display = 'none';
      }

      // Determine trimester from week number for product recommendations
      var trimester = getTrimesterFromWeek(weekNum);
      var prodKey = trimester === 1 ? 't1' : trimester === 2 ? 't2' : 't3';
      var trimLabel = trimester === 1 ? 'First Trimester' : trimester === 2 ? 'Second Trimester' : 'Third Trimester';
      // Guide view for this page's week (not a personal LMP recalculation)
      var daysExtra = 0;
      var statGridEl = document.getElementById('statGrid');
      if (statGridEl) {
        statGridEl.innerHTML = [
          '<div class="result-stat"><div class="stat-value">Week ' + weekNum + '</div><div class="stat-label">Guide week</div><div class="stat-sub">' + weekNum + 'w 0d (completed weeks)</div></div>',
          '<div class="result-stat"><div class="stat-value">—</div><div class="stat-label">Due Date (EDD)</div><div class="stat-sub">Use the calculator for your personal date</div></div>',
          '<div class="result-stat"><div class="stat-value">' + trimLabel.split(' ')[0] + '</div><div class="stat-label">Trimester</div><div class="stat-sub">Weeks ' + trimesterRangeLabel(trimester) + '</div></div>'
        ].join('');
      }
      var trimBarEl = document.getElementById('trimBar');
      if (trimBarEl) {
        trimBarEl.hidden = false;
        trimBarEl.innerHTML =
          '<div class="trimester-labels"><span' + (trimester===1?' style="font-weight:700;color:var(--primary)"':'') + '>1st Trimester</span><span' + (trimester===2?' style="font-weight:700;color:var(--primary)"':'') + '>2nd Trimester</span><span' + (trimester===3?' style="font-weight:700;color:var(--primary)"':'') + '>3rd Trimester</span></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + (Math.min((weekNum / 40) * 100, 100)).toFixed(1) + '%"></div></div>' +
          '<div class="trimester-dividers"><span class="tri-div">Week 1</span><span class="tri-div">Week 14</span><span class="tri-div">Week 28</span><span class="tri-div">Week 40</span></div>';
      }
      
      renderGrowthCurve(weekNum);
      updateSizeVisualizer(weekNum);
      renderWeeksTimeline(weekNum);
      
      var products = PRODUCTS[prodKey];

      var weekCard = document.getElementById('weekCard');
      if (debug) debug.innerHTML += "<br>Generating HTML...";
      
      var htmlContent = generateWeekCardHtml(weekNum, wd, products, trimLabel, currentImageTab);
      
      
      if (weekCard) {
        weekCard.innerHTML = htmlContent;
          
          var heroBabySizeText = document.getElementById('heroBabySizeText');
          if (heroBabySizeText) {
            var isSingleMode = wd.singleMode || weekNum <= 2;
            var cardImgTab = isSingleMode ? 'fruit' : currentImageTab;
            var sizeLabel = isSingleMode
              ? (wd.singleLabel || wd.fruitLabel || wd.size)
              : (wd[cardImgTab + 'Label'] || wd.size);
            heroBabySizeText.innerHTML = 'Your baby is the size of a <strong>' + sizeLabel + '</strong>. Discover exactly what is happening to your body and your baby this week.';
          }
        weekCard.style.display = 'block'; // Ensure it's visible
        if (debug) debug.innerHTML += "<br>Successfully assigned innerHTML. Content length: " + htmlContent.length;
      } else {
        if (debug) debug.innerHTML += "<br>weekCard element not found!";
      }

      // Only auto-scroll if we are on the main page (index.html).
      // On week pages, we want the user to see the hero title first!
      if (window.isMainPage) {
          smoothScrollTo(weekCard);
      }
    } catch (err) {
      var debug = document.getElementById('debugOutput');
      if (debug) debug.innerHTML = "<div style='color:red;font-weight:bold;background:#fee;padding:10px;border-radius:8px;'><b>Error in showWeekDetail:</b><br>" + err.message + "<br><pre>" + err.stack + "</pre></div>";
      console.error(err);
    }
  }

  function setWeekImageTab(tab, weekNum) {
    currentImageTab = tab;
    try { _ls.setRaw('pwtImageTabPref', tab); } catch(e) {}
    if (currentResult && currentResult.weekNum === weekNum) {
      renderResult(currentResult);
      renderWeeksTimeline(weekNum);
    } else {
      showWeekDetail(weekNum);
    }
  }

  // ─────────────────────────────────────────────────────────
  //  RENDER FAQ
  // ─────────────────────────────────────────────────────────
  function renderFAQ() {
    var faqList = document.getElementById('faqList');
    if (!faqList) return;
    faqList.innerHTML = FAQS.map(function(f, i) {
      return '<div class="faq-item">' +
        '<div class="faq-q" id="fq' + i + '" onclick="toggleFAQ(' + i + ')">' +
          '<span>' + f.q + '</span>' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>' +
        '</div>' +
        '<div class="faq-a" id="fa' + i + '">' + f.a + '</div>' +
        '</div>';
    }).join('');

    var schema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQS.map(function(f) {
        return {
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.a
          }
        };
      })
    };
    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  function toggleFAQ(i) {
    var q = document.getElementById('fq' + i);
    var a = document.getElementById('fa' + i);
    q.classList.toggle('open');
    a.classList.toggle('open');
}

  function selectGenderOpt(el) {
    var group = el.dataset.group;
    document.querySelectorAll('.gender-opt[data-group="' + group + '"]').forEach(function(o) {
      o.classList.remove('selected');
  });
    el.classList.add('selected');
}

  function predictGender() {
    if (!document.getElementById('genderResult')) return;
    var votes = { boy: 0, girl: 0 };
    var details = [];
    var bpm = parseInt(document.getElementById('gBpm').value);
    if (!isNaN(bpm) && bpm >= 100 && bpm <= 200) {
      if (bpm > 140)      { votes.girl++; details.push('Heart rate ' + bpm + ' bpm → Girl'); }
      else if (bpm < 140) { votes.boy++;  details.push('Heart rate ' + bpm + ' bpm → Boy'); }
  }
    ['bump', 'sick', 'crav', 'skin', 'ramzi', 'ring', 'dream'].forEach(function(g) {
      var sel = document.querySelector('.gender-opt[data-group="' + g + '"].selected');
      if (sel && sel.dataset.val !== 'skip') {
        votes[sel.dataset.val]++;
        details.push(g + ' → ' + (sel.dataset.val === 'girl' ? 'Girl' : 'Boy'));
    }
  });
    var age = parseInt(document.getElementById('gAge').value);
    var month = parseInt(document.getElementById('gMonth').value);
    if (!isNaN(age) && !isNaN(month)) {
      var chResult = ((age + month + 1) % 2 === 0) ? 'girl' : 'boy';
      votes[chResult]++;
      details.push('Chinese calendar → ' + chResult);
  }
    var total = votes.boy + votes.girl;
    var resultEl = document.getElementById('genderResult');
    if (total === 0) {
      resultEl.innerHTML = '<div class="gender-breakdown" style="padding:10px 0;font-weight:600;">Please choose at least one clue (or enter heart rate / Chinese calendar age &amp; month) to see a fun result!</div>';
      resultEl.style.display = 'block';
      return;
    }
    var girlPct = Math.round((votes.girl / total) * 100);
    var boyPct  = 100 - girlPct;
    var verdict = votes.girl > votes.boy ? 'girl' : votes.boy > votes.girl ? 'boy' : 'tie';
    var verdictLabel = verdict === 'girl' ? '👧 Girl' : verdict === 'boy' ? '👦 Boy' : "⚖️ It's a Tie!";
    var html = '<div class="gender-verdict ' + verdict + '">' + verdictLabel + '</div>';
    html += '<div class="gender-meter-track"><div class="gender-meter-boy" style="width:'+boyPct+'%"></div><div class="gender-meter-girl" style="width:'+girlPct+'%"></div></div>';
    html += '<div class="gender-breakdown">Boy: ' + boyPct + '% · Girl: ' + girlPct + '%</div>';
    
    trackEvent('gender_quiz_result', { verdict: verdict });
    
    var shareText = verdict === 'tie'
      ? 'Old wives\' tales are split 50/50 — it\'s a tie! 👧👦 Try it: https://www.pregnancyweektracker.com/gender-predictor.html'
      : 'Old wives\' tales say I\'m having a ' + (verdict === 'girl' ? 'girl 👧' : 'boy 👦') + '! Try it: https://www.pregnancyweektracker.com/gender-predictor.html';
    html += '<div style="display:flex;gap:10px;justify-content:center;margin-top:16px">';
    html += '<a href="https://wa.me/?text=' + encodeURIComponent(shareText) + '" target="_blank" rel="noopener noreferrer" class="tool-btn-main" style="background:#25D366;color:#fff;text-decoration:none">WhatsApp</a>';
    html += '<button type="button" id="gCopyBtn" onclick="copyGenderResult(\'' + encodeURIComponent(shareText) + '\', this)" class="tool-btn-main">Copy</button></div>';
    resultEl.innerHTML = html;
    resultEl.style.display = 'block';
}

  function updateSizeVisualizer(weekNum) {
    var safeW = Math.min(Math.max(weekNum - 1, 0), WEEKS.length - 1);
    var wd = WEEKS[safeW];
    var cm = wd.size_mm / 10;
    var inches = (wd.size_mm / 25.4).toFixed(1);
    var pct = Math.min((cm / 50) * 100, 100);
    var visHtml = '';
    
    var sizeStr = wd.size_mm < 1 ? 'Microscopic' : (cm.toFixed(1) + ' cm / ' + inches + ' in');
    var pctStr = wd.size_mm < 1 ? '0%' : (Math.round(pct) + '%');

    visHtml =
      '<div style="text-align:left;font-size:0.85rem;font-weight:700;color:var(--text);margin-bottom:8px;display:flex;justify-content:space-between">' +
        '<span>📏 Size Visualizer:</span>' +
        '<span style="color:var(--primary)">' + sizeStr + ' (' + pctStr + ')</span>' +
      '</div>' +
      '<div style="position:relative;height:12px;background:#e2e8f0;border-radius:6px;margin:28px 0 55px 0;">' +
        '<div style="width:' + pct + '%;height:100%;background:linear-gradient(90deg, var(--primary-light) 0%, var(--primary) 100%);border-radius:6px;"></div>' +
        '<div style="position:absolute;left:' + pct + '%;top:-8px;transform:translateX(-50%);width:16px;height:16px;background:var(--primary);border:3px solid #fff;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,0.2)"></div>' +
        '<div style="position:absolute;left:17%;top:18px;transform:translateX(-50%);text-align:center;font-size:0.65rem;color:var(--text-muted);font-weight:700;white-space:nowrap;">' +
          '<div style="height:6px;width:1px;background:#cbd5e1;margin:0 auto 2px auto;"></div>Card<br>(8.5cm)' +
        '</div>' +
        '<div style="position:absolute;left:30%;top:18px;transform:translateX(-50%);text-align:center;font-size:0.65rem;color:var(--text-muted);font-weight:700;white-space:nowrap;">' +
          '<div style="height:6px;width:1px;background:#cbd5e1;margin:0 auto 2px auto;"></div>Phone<br>(15cm)' +
        '</div>' +
        '<div style="position:absolute;left:60%;top:18px;transform:translateX(-50%);text-align:center;font-size:0.65rem;color:var(--text-muted);font-weight:700;white-space:nowrap;">' +
          '<div style="height:6px;width:1px;background:#cbd5e1;margin:0 auto 2px auto;"></div>Ruler<br>(30cm)' +
        '</div>' +
        '<div style="position:absolute;right:0;top:18px;text-align:right;font-size:0.65rem;color:var(--text-muted);font-weight:700;white-space:nowrap;padding-right:2px;">' +
          '<div style="height:6px;width:1px;background:#cbd5e1;margin:0 4px 2px auto;"></div>Newborn<br>(50cm)' +
        '</div>' +
      '</div>';
      
    var container = document.getElementById('sizeVisualizerContainer');
    if (container) {
      container.innerHTML = visHtml;
    }
  }

    if(typeof window._pwtBaseWeek === 'undefined') window._pwtBaseWeek = 1;
  if(typeof window._pwtHoverWeek === 'undefined') window._pwtHoverWeek = null;

  function renderGrowthCurve(currentWeek) {
    try {
      if (currentWeek !== null && currentWeek !== undefined) {
        window._pwtBaseWeek = currentWeek;
      }
      
      var container = document.getElementById('growthGraph');
      if (!container) return;
      
      var W = 1000; 
      var H = 280;
      var padding = { top: 40, right: 110, bottom: 80, left: 85 };
      var chartW = W - padding.left - padding.right;
      var chartH = H - padding.top - padding.bottom;
      
      var displayWeek = Math.max(1, Math.min(42, window._pwtHoverWeek || window._pwtBaseWeek));
      var unit = chartW / 41;
      
      var lenPoints = [];
      var volPoints = [];

      for (var wk = 1; wk <= 42; wk++) {
        var data = WEEKS.find(function(w) { return w.week === wk; });
        if (!data) continue;
        
        var x = padding.left + (wk - 1) * unit;
        var yLen = padding.top + chartH - (Math.min(data.size_mm || 0, 530) / 530) * chartH;
        var yVol = padding.top + chartH - (Math.min(data.weight_g || 0, 4000) / 4000) * chartH;
        
        lenPoints.push({ x: x, y: yLen, week: wk, val: data.size_mm, label: data.fruitLabel || data.size });
        volPoints.push({ x: x, y: yVol, week: wk, val: data.weight_g, label: data.objectLabel });
      }

      if (lenPoints.length === 0) return;

      var pathLenData = "M" + lenPoints[0].x + "," + lenPoints[0].y;
      var activePathLenData = "M" + lenPoints[0].x + "," + lenPoints[0].y;
      var pathVolData = "M" + volPoints[0].x + "," + volPoints[0].y;
      var activePathVolData = "M" + volPoints[0].x + "," + volPoints[0].y;

      for (var i = 1; i < lenPoints.length; i++) {
        pathLenData += " L" + lenPoints[i].x + "," + lenPoints[i].y;
        pathVolData += " L" + volPoints[i].x + "," + volPoints[i].y;
        
        if (lenPoints[i].week <= displayWeek) {
          activePathLenData += " L" + lenPoints[i].x + "," + lenPoints[i].y;
          activePathVolData += " L" + volPoints[i].x + "," + volPoints[i].y;
        }
      }

      var currentLenPoint = lenPoints.find(function(p) { return p.week === displayWeek; }) || lenPoints[0];
      var currentVolPoint = volPoints.find(function(p) { return p.week === displayWeek; }) || volPoints[0];

      var svg = '<svg width="100%" height="100%" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" style="overflow:visible">' +
        '<line x1="' + padding.left + '" y1="' + (padding.top + chartH) + '" x2="' + (padding.left + chartW) + '" y2="' + (padding.top + chartH) + '" stroke="#ddd" stroke-width="2" />' +
        '<line x1="' + padding.left + '" y1="' + padding.top + '" x2="' + padding.left + '" y2="' + (padding.top + chartH) + '" stroke="#ddd" stroke-width="2" />' +
        '<line x1="' + (padding.left + chartW) + '" y1="' + padding.top + '" x2="' + (padding.left + chartW) + '" y2="' + (padding.top + chartH) + '" stroke="#ddd" stroke-width="2" />' +
        '<text x="' + (padding.left + chartW/2) + '" y="' + (H - 15) + '" text-anchor="middle" font-size="14" font-weight="700" fill="var(--text-muted)">PREGNANCY WEEKS (1—42)</text>';
        
      for (var i = 0; i < 42; i++) {
        var wkNum = i + 1;
        var tx = padding.left + i * unit;
        var isMilestone = wkNum === 1 || wkNum % 5 === 0 || wkNum === 42;
        
        svg += '<line x1="' + tx + '" y1="' + (padding.top + chartH) + '" x2="' + tx + '" y2="' + (padding.top + chartH + (isMilestone ? 10 : 5)) + '" stroke="#ccc" stroke-width="' + (isMilestone ? 2 : 1) + '" />';
        if (isMilestone) {
          svg += '<text x="' + tx + '" y="' + (padding.top + chartH + 28) + '" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-muted)">' + wkNum + '</text>';
        }
      }
        
      svg += 
        '<text x="25" y="' + (padding.top + chartH/2) + '" transform="rotate(-90, 25, ' + (padding.top + chartH/2) + ')" text-anchor="middle" font-size="14" font-weight="700" fill="var(--primary)">LENGTH (cm)</text>' +
        '<text x="' + (padding.left - 12) + '" y="' + (padding.top + chartH + 4) + '" text-anchor="end" font-size="11" font-weight="600" fill="var(--primary)">0</text>' +
        '<text x="' + (padding.left - 12) + '" y="' + (padding.top + 4) + '" text-anchor="end" font-size="11" font-weight="600" fill="var(--primary)">53 cm</text>' +
        
        '<text x="' + (W - 15) + '" y="' + (padding.top + chartH/2) + '" transform="rotate(90, ' + (W - 15) + ', ' + (padding.top + chartH/2) + ')" text-anchor="middle" font-size="14" font-weight="700" fill="var(--accent)">VOLUME (mL) / WEIGHT (kg)</text>' +
        '<text x="' + (padding.left + chartW + 12) + '" y="' + (padding.top + chartH + 4) + '" text-anchor="start" font-size="11" font-weight="600" fill="var(--accent)">0</text>' +
        '<text x="' + (padding.left + chartW + 12) + '" y="' + (padding.top + 4) + '" text-anchor="start" font-size="11" font-weight="600" fill="var(--accent)">4.0 L (4 kg)</text>';

      svg += 
        '<path d="' + pathLenData + '" fill="none" stroke="#f4e6ec" stroke-width="4" stroke-dasharray="5,5" />' +
        '<path d="' + activePathLenData + '" fill="none" stroke="var(--primary)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />' +
        
        '<path d="' + pathVolData + '" fill="none" stroke="#fff3eb" stroke-width="4" stroke-dasharray="5,5" />' +
        '<path d="' + activePathVolData + '" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />' +

        '<line x1="' + currentLenPoint.x + '" y1="' + padding.top + '" x2="' + currentLenPoint.x + '" y2="' + (padding.top + chartH) + '" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3,3" />' +

        '<circle cx="' + currentLenPoint.x + '" cy="' + currentLenPoint.y + '" r="8" fill="var(--primary)" stroke="#fff" stroke-width="2.5">' +
          '<animate attributeName="r" values="8;11;8" dur="2s" repeatCount="indefinite" />' +
        '</circle>' +
        
        '<circle cx="' + currentVolPoint.x + '" cy="' + currentVolPoint.y + '" r="8" fill="var(--accent)" stroke="#fff" stroke-width="2.5">' +
          '<animate attributeName="r" values="8;11;8" dur="2s" repeatCount="indefinite" />' +
        '</circle>';

      var lenStrDisplay = currentLenPoint.val > 0 ? (currentLenPoint.val / 10).toFixed(1) + ' cm' : 'Microscopic';
      var volStrDisplay = currentVolPoint.val > 0 ? (currentVolPoint.val >= 1000 ? (currentVolPoint.val / 1000).toFixed(2) + ' kg' : currentVolPoint.val + ' g') : '0 g';
      
      var tAnchor = displayWeek > 36 ? "end" : (displayWeek < 5 ? "start" : "middle");
      var dx = displayWeek > 36 ? -15 : (displayWeek < 5 ? 15 : 0);

      svg += 
        '<text x="' + (currentLenPoint.x + dx) + '" y="' + (currentLenPoint.y - 15) + '" text-anchor="' + tAnchor + '" font-size="14" font-weight="800" fill="var(--primary)" filter="drop-shadow(0 2px 2px rgba(255,255,255,0.8))">' + lenStrDisplay + '</text>' +
        '<text x="' + (currentVolPoint.x + dx) + '" y="' + (currentVolPoint.y + 25) + '" text-anchor="' + tAnchor + '" font-size="14" font-weight="800" fill="var(--accent)" filter="drop-shadow(0 2px 2px rgba(255,255,255,0.8))">' + volStrDisplay + '</text>';

      for (var i = 0; i < lenPoints.length; i++) {
        var lp = lenPoints[i];
        var vp = volPoints[i];
        var hoverW = unit;
        var hoverX = lp.x - unit/2;
        if (i === 0) { hoverX = lp.x; hoverW = unit/2; }
        else if (i === lenPoints.length - 1) { hoverW = unit/2; }
        
        var lenStr = lp.val > 0 ? (lp.val / 10).toFixed(1) + ' cm' : 'Microscopic';
        var volStr = vp.val > 0 ? (vp.val >= 1000 ? (vp.val / 1000).toFixed(2) + ' kg (' + vp.val + ' mL)' : vp.val + ' g (' + vp.val + ' mL)') : '0 mL';
        
        svg += '<g class="graph-hover-point" style="cursor:pointer;">' +
          '<rect x="' + hoverX + '" y="' + padding.top + '" width="' + hoverW + '" height="' + chartH + '" fill="transparent">' +
            `<title>Week ${lp.week}:
  Length: ${lenStr} (${lp.label})
  Volume: ${volStr} (${vp.label})</title>` +
          '</rect>' +
        '</g>';
      }

      var legX = padding.left + 25;
      var legY = padding.top + 10;
      svg += '<g class="chart-legend" font-size="11" font-weight="600" fill="var(--text-muted)">' +
        '<rect x="' + (legX - 10) + '" y="' + (legY - 5) + '" width="175" height="50" fill="rgba(255,255,255,0.85)" stroke="#e2e8f0" rx="8" />' +
        '<line x1="' + legX + '" y1="' + (legY + 10) + '" x2="' + (legX + 20) + '" y2="' + (legY + 10) + '" stroke="var(--primary)" stroke-width="3" />' +
        '<circle cx="' + (legX + 10) + '" cy="' + (legY + 10) + '" r="3" fill="var(--primary)" />' +
        '<text x="' + (legX + 30) + '" y="' + (legY + 14) + '">Fetal Length (cm)</text>' +
        '<line x1="' + legX + '" y1="' + (legY + 30) + '" x2="' + (legX + 20) + '" y2="' + (legY + 30) + '" stroke="var(--accent)" stroke-width="3" />' +
        '<circle cx="' + (legX + 10) + '" cy="' + (legY + 30) + '" r="3" fill="var(--accent)" />' +
        '<text x="' + (legX + 30) + '" y="' + (legY + 34) + '">Fetal Volume (mL)</text>' +
      '</g>';

      svg += '</svg>';
      container.innerHTML = svg;
      
      // Setup interactivty
      if (!container._hasHoverEvents) {
        container._hasHoverEvents = true;
        
        function handleMove(e) {
          var rect = container.getBoundingClientRect();
          var cx = e.touches ? e.touches[0].clientX : e.clientX;
          var x = cx - rect.left;
          var ratio = x / rect.width;
          
          var svgX = ratio * 1000;
          if (svgX < 85) svgX = 85;
          if (svgX > 890) svgX = 890;
          
          var hoverWk = Math.round((svgX - 85) / (805 / 41)) + 1;
          if (hoverWk !== window._pwtHoverWeek) {
            window._pwtHoverWeek = hoverWk;
            renderGrowthCurve(null);
          }
        }
        
        container.addEventListener('mousemove', handleMove);
        container.addEventListener('touchmove', handleMove, {passive: true});
        container.addEventListener('mouseleave', function() {
          if (window._pwtHoverWeek !== null) {
            window._pwtHoverWeek = null;
            renderGrowthCurve(null);
          }
        });
      }
      
    } catch (e) { console.error("Graph Error:", e); }
  }

  function showGraphTooltip(e, week, mm) {
    var tt = document.getElementById('graphTooltip');
    if (tt) {
      tt.style.display = 'block';
      tt.style.left = (e.clientX + 10) + 'px';
      tt.style.top = (e.clientY - 30) + 'px';
      tt.innerHTML = 'Week ' + week + ': ' + mm + ' mm';
    }
  }

  function hideGraphTooltip() {
    var tt = document.getElementById('graphTooltip');
    if (tt) {
      tt.style.display = 'none';
    }
  }
  function formatDateInput(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
}

  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function formatDisplayDate(d) {
    if (!d) return '—';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}
  // ─────────────────────────────────────────────────────────
  //  WAKE LOCK & LOCAL MEMORY INITIALIZATION
  // ─────────────────────────────────────────────────────────
  var wakeLock = null;
  async function requestWakeLock() {
    if ('wakeLock' in navigator) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
      } catch (err) {
        console.warn('Wake Lock request failed:', err);
      }
    }
  }
  function releaseWakeLock() {
    if (wakeLock !== null) {
      wakeLock.release().then(() => {
        wakeLock = null;
      });
    }
  }
  document.addEventListener('visibilitychange', async () => {
    if (wakeLock !== null && document.visibilityState === 'visible') {
      await requestWakeLock();
    }
  });

  //  KICK COUNTER LOGIC
  // ─────────────────────────────────────────────────────────
  var kcActive = false;
  var kcStartTime = null;
  var kcElapsedMs = 0;
  var kcInterval = null;
  var kcHits = [];

  try {
    var storedKicks = _ls.getRaw('kcHits');
    if (storedKicks) {
      kcHits = JSON.parse(storedKicks);
    }
    var storedKcElapsed = _ls.getRaw('kcElapsedMs');
    if (storedKcElapsed) {
      kcElapsedMs = Math.max(0, parseInt(storedKcElapsed, 10) || 0);
    }
  } catch (e) {
    console.error('Failed to load kick counter history', e);
  }

  function kcFormatTime(ms) {
    if (ms < 0) ms = 0;
    var totalSec = Math.floor(ms / 1000);
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function kcUpdateDisplay() {
    var count = kcHits.length;
    var kcCountEl = document.getElementById('kcCount');
    if (!kcCountEl) return;
    kcCountEl.innerText = count;
    
    // Update Progress Ring (Circumference is 502.6 for r=80)
    var ring = document.getElementById('kcProgressRing');
    if (ring) {
      var pct = Math.min(count / 10, 1);
      var offset = 502.6 - (pct * 502.6);
      ring.style.strokeDashoffset = offset;
    }

    var timerEl = document.getElementById('kcTimer');
    if (timerEl) {
      if (kcActive && kcStartTime) {
        timerEl.innerText = kcFormatTime(Date.now() - kcStartTime);
      } else if (kcElapsedMs > 0) {
        timerEl.innerText = kcFormatTime(kcElapsedMs);
      } else if (kcHits.length >= 2) {
        timerEl.innerText = kcFormatTime(kcHits[kcHits.length - 1] - kcHits[0]);
      } else {
        timerEl.innerText = '00:00';
      }
    }

    var enc = document.getElementById('kcEncourage');
    if (enc) {
      enc.style.display = count >= 10 ? 'block' : 'none';
    }
  }

  function kcRecord() {
    if (!kcActive) {
      if (kcHits.length > 0 && !window.confirm('Start a new session? This will clear your previous ' + kcHits.length + ' recorded kick(s).')) {
        return;
      }
      // Start new session
      kcActive = true;
      kcStartTime = Date.now();
      kcElapsedMs = 0;
      kcHits = [];
      try {
        _ls.setRaw('kcActive', 'true');
        _ls.setRaw('kcStartTime', kcStartTime);
        _ls.del('kcElapsedMs');
        _ls.setRaw('kcHits', JSON.stringify(kcHits));
      } catch (e) {}
      requestWakeLock();

      document.getElementById('kcBtn').innerText = 'I Felt a Kick! 🦶';
      document.getElementById('kcStopBtn').style.display = 'inline-block';
      document.getElementById('kcEncourage').style.display = 'none';
      kcUpdateDisplay();
      clearInterval(kcInterval);
      kcInterval = setInterval(kcUpdateDisplay, 1000);
      document.getElementById('kcHistory').innerHTML = '<div style="text-align:center;padding:10px;color:var(--text-muted);font-size:0.85rem">Session started. Tap when you feel a movement.</div>';
      trackEvent('start_kick_counter');
      return;
    }
    
    // Record kick
    kcHits.push(Date.now());
    try {
      _ls.setRaw('kcHits', JSON.stringify(kcHits));
    } catch (e) {}
    kcUpdateDisplay();
    
    // Haptic feedback feel (animation)
    var btn = document.getElementById('kcBtn');
    btn.style.transform = 'scale(0.92)';
    setTimeout(() => { btn.style.transform = ''; }, 100);

    // Show in history
    var d = new Date();
    var timeStr = d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
    
    var itemHtml = '<div class="history-card">' +
      '<div class="hc-left"><span class="hc-time">Kick #' + kcHits.length + '</span><span class="hc-date">' + timeStr + '</span></div>' +
      '<div class="hc-right">✅</div>' +
    '</div>';
    
    var hist = document.getElementById('kcHistory');
    if (kcHits.length === 1) hist.innerHTML = ''; // clear initial message
    hist.insertAdjacentHTML('afterbegin', itemHtml);

    // Goal reached?
    if (kcHits.length === 10) {
      document.getElementById('kcEncourage').style.display = 'block';
      trackEvent('complete_kick_session');
    }
  }

  function kcStop() {
    kcActive = false;
    clearInterval(kcInterval);
    kcElapsedMs = kcStartTime ? Math.max(0, Date.now() - kcStartTime) : kcElapsedMs;
    kcStartTime = null;
    try {
      _ls.setRaw('kcActive', 'false');
      _ls.del('kcStartTime');
      _ls.setRaw('kcElapsedMs', String(kcElapsedMs));
    } catch (e) {}
    if (!ctActive) releaseWakeLock();

    kcUpdateDisplay();
    document.getElementById('kcBtn').innerText = 'Start New Session';
    document.getElementById('kcStopBtn').style.display = 'none';
    // Keep history visible but show it's ended
    var hist = document.getElementById('kcHistory');
    hist.insertAdjacentHTML('afterbegin', '<div style="text-align:center;padding:8px;font-size:0.75rem;color:var(--text-muted);border-bottom:1px dashed #ccc;margin-bottom:10px">Session ended. Total: ' + kcHits.length + ' kicks.</div>');
  }

  function kcReset() {
    if (kcHits.length > 0 && !window.confirm('Clear this kick count?')) return;
    kcActive = false;
    clearInterval(kcInterval);
    kcStartTime = null;
    kcElapsedMs = 0;
    kcHits = [];
    try {
      _ls.setRaw('kcActive', 'false');
      _ls.del('kcStartTime');
      _ls.del('kcElapsedMs');
      _ls.del('kcHits');
    } catch (e) {}
    if (!ctActive) releaseWakeLock();

    var btn = document.getElementById('kcBtn');
    if (btn) btn.innerText = 'Start Counting Kicks 🦶';
    var stop = document.getElementById('kcStopBtn');
    if (stop) stop.style.display = 'none';
    var enc = document.getElementById('kcEncourage');
    if (enc) enc.style.display = 'none';
    var count = document.getElementById('kcCount');
    if (count) count.innerText = '0';
    var timer = document.getElementById('kcTimer');
    if (timer) timer.innerText = '00:00';
    var ring = document.getElementById('kcProgressRing');
    if (ring) ring.style.strokeDashoffset = '502.6';
    var hist = document.getElementById('kcHistory');
    if (hist) hist.innerHTML = '';
  }

  // ─────────────────────────────────────────────────────────
  //  CONTRACTION TIMER LOGIC
  // ─────────────────────────────────────────────────────────
  var ctActive = false;
  var ctStartTime = null;
  var ctInterval = null;
  var ctHistoryList = []; // { start: ms, end: ms, duration: ms, interval: ms }
  var ctLastStart = null;

  try {
    var storedContractions = _ls.getRaw('ctHistoryList');
    if (storedContractions) {
      ctHistoryList = JSON.parse(storedContractions);
    }
    var storedCtLastStart = _ls.getRaw('ctLastStart');
    if (storedCtLastStart) {
      ctLastStart = parseInt(storedCtLastStart, 10);
    }
  } catch (e) {
    console.error('Failed to load contraction timer history', e);
  }

  function ctFormatDuration(ms) {
    if (ms < 0) ms = 0;
    var totalSec = Math.floor(ms / 1000);
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return (m > 0 ? m + 'm ' : '') + s + 's';
  }

  function ctUpdateDisplay() {
    if (ctActive && ctStartTime) {
      var elapsedMs = Date.now() - ctStartTime;
      var dur = ctFormatDuration(elapsedMs);
      var ctDurEl = document.getElementById('ctDuration');
      if (!ctDurEl) return;
      ctDurEl.innerText = dur;
      document.getElementById('ctBtn').innerText = 'STOP TIMER (' + dur + ') 🛑';
      
      var elapsedSec = Math.floor(elapsedMs / 1000);
      var cycleSec = elapsedSec % 8;
      var coachTextEl = document.getElementById('coachText');
      if (coachTextEl) {
        if (cycleSec < 4) {
          coachTextEl.innerText = 'Breathe In...';
        } else {
          coachTextEl.innerText = 'Breathe Out...';
        }
      }

      // Dynamic wave and intensity calculation (typical contraction peaks at 30s of a 60s window)
      var totalWindow = 60; // 60 seconds typical duration window
      var progress = Math.min(elapsedMs / (totalWindow * 1000), 1);
      // Bell curve formula: sin(pi * progress)
      var intensity = Math.sin(Math.PI * progress);
      var peakHeight = 85; // Max height of wave peak in SVG coordinate space (0-100)
      var currentHeight = peakHeight * intensity;
      var controlY = 100 - currentHeight;
      
      var wavePath = document.getElementById('ctWavePath');
      if (wavePath) {
        // Draw a smooth quadratic Bezier curve that rises and falls
        wavePath.setAttribute('d', 'M0,100 Q50,' + controlY + ' 100,100 Z');
      }
      
      var label = document.getElementById('ctIntensityLabel');
      if (label) {
        var labelText = 'Intensity: ';
        if (progress >= 1) {
          labelText += 'Rest & breathe easy 🧘';
        } else {
          if (intensity < 0.2) {
            labelText += (progress < 0.5 ? 'Gentle / Starting... 📈' : 'Fading / Almost done... ✨');
          } else if (intensity < 0.6) {
            labelText += (progress < 0.5 ? 'Building... 📈' : 'Subsiding... 📉');
          } else if (intensity < 0.9) {
            labelText += (progress < 0.5 ? 'Strong / Rising... ⚡' : 'Strong / Easing... 📉');
          } else {
            labelText += 'PEAKING (Breathe through it!) 🏔️';
          }
        }
        label.innerText = labelText;
      }
    }
  }

  function check511Rule() {
    var alertEl = document.getElementById('ctAlert');
    if (!alertEl) return;
    if (ctHistoryList.length < 3) {
      alertEl.classList.remove('developing');
      alertEl.style.display = 'none';
      return;
    }

    // The 5-1-1 Rule:
    // 5: Contractions are ~5 mins apart (interval <= 6 mins)
    // 1: Each lasts ~1 full minute (duration >= 45s)
    // 1: Consistent pattern for >= 1 full hour (3,600,000 ms)
    if (ctHistoryList[0].duration < 45000) {
      alertEl.classList.remove('developing');
      alertEl.style.display = 'none';
      return;
    }

    var matchCount = 1;
    var oldestIdx = 0;
    for (var i = 0; i < ctHistoryList.length - 1; i++) {
      var curr = ctHistoryList[i];
      var prev = ctHistoryList[i + 1];
      if (curr.duration >= 45000 && curr.interval && curr.interval <= 360000 && prev.duration >= 45000) {
        oldestIdx = i + 1;
        matchCount++;
      } else {
        break;
      }
    }

    if (matchCount >= 3) {
      var newestEnd = ctHistoryList[0].end || ctHistoryList[0].start;
      var spanMs = newestEnd - ctHistoryList[oldestIdx].start;
      if (spanMs >= 3600000) {
        alertEl.classList.remove('developing');
        alertEl.innerHTML = '🚨 5-1-1 Rule Met: Contractions ~5 mins apart, ~1 min long for 1+ hour. It may be time to go to the hospital!';
        alertEl.style.display = 'block';
      } else {
        var mins = Math.max(1, Math.round(spanMs / 60000));
        alertEl.classList.add('developing');
        alertEl.innerHTML = '⏱️ Pattern developing (' + mins + ' min so far): Keep timing — the 5-1-1 rule means this pattern continues for 1 full hour.';
        alertEl.style.display = 'block';
      }
    } else {
      alertEl.classList.remove('developing');
      alertEl.style.display = 'none';
    }
  }

  function ctRenderHistory() {
    var hist = document.getElementById('ctHistory');
    if (!hist) return;
    if (ctHistoryList.length === 0) {
      hist.innerHTML = '<div style="text-align:center;padding:10px;color:var(--text-muted);font-size:0.85rem">No history yet. Tap the button to start.</div>';
      return;
    }
    
    var html = ctHistoryList.map(function(c, i) {
      var d = new Date(c.start);
      var timeStr = d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      var durStr = ctFormatDuration(c.duration);
      var intStr = c.interval ? ctFormatDuration(c.interval) + ' apart' : 'First one';
      
      return '<div class="history-card">' +
        '<div class="hc-left"><span class="hc-time">' + timeStr + '</span><span class="hc-date">' + intStr + '</span></div>' +
        '<div class="hc-right" style="color:var(--primary)">' + durStr + '</div>' +
      '</div>';
    }).join('');
    
    hist.innerHTML = html;
  }

  function ctToggle() {
    var btn = document.getElementById('ctBtn');
    
    if (!ctActive) {
      // Start contraction
      ctActive = true;
      ctStartTime = Date.now();
      try {
        _ls.setRaw('ctActive', 'true');
        _ls.setRaw('ctStartTime', ctStartTime);
      } catch (e) {}
      requestWakeLock();
      
      btn.innerText = 'STOP TIMER (Contraction Ended) 🛑';
      btn.className = 'tool-btn-main btn-contraction-end';
      
      var coach = document.getElementById('ctCoach');
      if (coach) coach.style.display = 'block';
      var card = document.getElementById('contraction-timer');
      if (card) card.classList.add('active-contraction');
      
      var intervalSinceLast = ctHistoryList.length > 0 ? (ctStartTime - ctHistoryList[0].start) : null;
      document.getElementById('ctInterval').innerText = intervalSinceLast ? ctFormatDuration(intervalSinceLast) : '--';
      
      ctLastStart = ctStartTime;
      try {
        _ls.setRaw('ctLastStart', ctLastStart);
      } catch (e) {}
      ctInterval = setInterval(ctUpdateDisplay, 1000);
      ctUpdateDisplay(); // Update immediately
      trackEvent('record_contraction', { type: 'start' });
      
    } else {
      // Stop contraction
      ctActive = false;
      clearInterval(ctInterval);
      try {
        _ls.setRaw('ctActive', 'false');
        _ls.del('ctStartTime');
      } catch (e) {}
      if (!kcActive) releaseWakeLock();
      
      btn.innerText = 'Start Timer (Contraction Started) ⏱️';
      btn.className = 'tool-btn-main btn-contraction-pulse';
      
      var coach = document.getElementById('ctCoach');
      if (coach) coach.style.display = 'none';
      var card = document.getElementById('contraction-timer');
      if (card) card.classList.remove('active-contraction');
      
      var duration = Date.now() - ctStartTime;
      document.getElementById('ctDuration').innerText = ctFormatDuration(duration);
      
      // Save
      ctHistoryList.unshift({
        start: ctStartTime,
        end: Date.now(),
        duration: duration,
        interval: ctHistoryList.length > 0 ? (ctStartTime - ctHistoryList[0].start) : null
      });
      try {
        _ls.setRaw('ctHistoryList', JSON.stringify(ctHistoryList));
      } catch (e) {}
      
      ctRenderHistory();
      check511Rule();
      trackEvent('record_contraction', { type: 'stop', duration_ms: duration });
    }
  }

  function ctReset() {
    if (ctActive) ctToggle(); // stop if running
    ctHistoryList = [];
    ctLastStart = null;
    try {
      _ls.del('ctHistoryList');
      _ls.del('ctLastStart');
    } catch (e) {}
    if (!kcActive) releaseWakeLock();
    
    // Reset visual displays
    document.getElementById('ctDuration').innerText = '0s';
    document.getElementById('ctInterval').innerText = '--';
    var wavePath = document.getElementById('ctWavePath');
    if (wavePath) wavePath.setAttribute('d', 'M0,100 Q50,100 100,100 Z');
    var label = document.getElementById('ctIntensityLabel');
    if (label) label.innerText = 'Intensity: Gentle / Starting... 📈';
    
    document.getElementById('ctHistory').innerHTML = '';
    var alertEl = document.getElementById('ctAlert');
    if (alertEl) {
      alertEl.classList.remove('developing');
      alertEl.style.display = 'none';
    }
  }

  // Render stored data on page load
  document.addEventListener('DOMContentLoaded', function() {
    // 1. Restore Kick Counter state first (kcStartTime / kcElapsedMs parsed before kcUpdateDisplay)
    try {
      var activeKc = _ls.getRaw('kcActive') === 'true';
      var startKc = _ls.getRaw('kcStartTime');
      var savedElapsedKc = _ls.getRaw('kcElapsedMs');
      if (savedElapsedKc) {
        kcElapsedMs = Math.max(0, parseInt(savedElapsedKc, 10) || 0);
      }
      if (activeKc && startKc) {
        kcActive = true;
        kcStartTime = parseInt(startKc, 10);
        var kcBtn = document.getElementById('kcBtn');
        if (kcBtn) kcBtn.innerText = 'I Felt a Kick! 🦶';
        var kcStopBtn = document.getElementById('kcStopBtn');
        if (kcStopBtn) kcStopBtn.style.display = 'inline-block';
        clearInterval(kcInterval);
        kcInterval = setInterval(kcUpdateDisplay, 1000);
        requestWakeLock();
      } else if (kcHits.length > 0) {
        var kcStoppedBtn = document.getElementById('kcBtn');
        if (kcStoppedBtn) kcStoppedBtn.innerText = 'Start New Session';
      }
    } catch (e) {}

    if (kcHits.length > 0 || kcActive) {
      var hist = document.getElementById('kcHistory');
      if (hist) {
        if (kcHits.length > 0) {
          hist.innerHTML = '';
          kcHits.forEach(function(timestamp, index) {
            var d = new Date(timestamp);
            var timeStr = d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
            var itemHtml = '<div class="history-card">' +
              '<div class="hc-left"><span class="hc-time">Kick #' + (index + 1) + '</span><span class="hc-date">' + timeStr + '</span></div>' +
              '<div class="hc-right">✅</div>' +
            '</div>';
            hist.insertAdjacentHTML('afterbegin', itemHtml);
          });
          if (!kcActive) {
            hist.insertAdjacentHTML('afterbegin', '<div style="text-align:center;padding:8px;font-size:0.75rem;color:var(--text-muted);border-bottom:1px dashed #ccc;margin-bottom:10px">Session ended. Total: ' + kcHits.length + ' kicks.</div>');
          }
        } else if (kcActive) {
          hist.innerHTML = '<div style="text-align:center;padding:10px;color:var(--text-muted);font-size:0.85rem">Session started. Tap when you feel a movement.</div>';
        }
      }
      kcUpdateDisplay();
    }

    // 2. Restore Contraction history & latest stats
    if (ctHistoryList.length > 0) {
      var ctHist = document.getElementById('ctHistory');
      if (ctHist) {
        ctRenderHistory();
        check511Rule();
      }
      var lastCt = ctHistoryList[0];
      var durEl = document.getElementById('ctDuration');
      if (durEl && lastCt) durEl.innerText = ctFormatDuration(lastCt.duration);
      var intEl = document.getElementById('ctInterval');
      if (intEl && lastCt) intEl.innerText = lastCt.interval ? ctFormatDuration(lastCt.interval) : '--';
    }
    
    // Resume active contraction timer if active
    try {
      var activeCt = _ls.getRaw('ctActive') === 'true';
      var startCt = _ls.getRaw('ctStartTime');
      if (activeCt && startCt) {
        ctActive = true;
        ctStartTime = parseInt(startCt, 10);
        var btn = document.getElementById('ctBtn');
        if (btn) {
          btn.innerText = 'STOP TIMER 🛑';
          btn.className = 'tool-btn-main btn-contraction-end';
        }
        
        var coach = document.getElementById('ctCoach');
        if (coach) coach.style.display = 'block';
        var card = document.getElementById('contraction-timer');
        if (card) card.classList.add('active-contraction');
        
        var intervalSinceLast = ctHistoryList.length > 0 ? (ctStartTime - ctHistoryList[0].start) : null;
        var intervalEl = document.getElementById('ctInterval');
        if (intervalEl) {
          intervalEl.innerText = intervalSinceLast ? ctFormatDuration(intervalSinceLast) : '--';
        }
        
        clearInterval(ctInterval);
        ctInterval = setInterval(ctUpdateDisplay, 1000);
        ctUpdateDisplay(); // Update immediately
        requestWakeLock();
      }
    } catch (e) {}
  });

  // Modal logic
  function openImgModal(src, alt) {
    const modal = document.getElementById('imgModal');
    const modalImg = document.getElementById('imgModalContent');
    modal.style.display = 'flex';
    modalImg.src = src;
    modalImg.alt = alt;
    modal.focus();
}
  function closeImgModal() {
    document.getElementById('imgModal').style.display = 'none';
}

  function initTooltipLayer() {
    var tooltip = document.createElement('div');
    tooltip.id = 'pwtTooltip';
    tooltip.style.cssText = 'position:fixed;top:0;left:0;z-index:10001;pointer-events:none;display:none;max-width:280px;padding:10px 14px;background:rgba(15,23,42,0.94);color:#fff;border-radius:12px;box-shadow:0 20px 45px rgba(0,0,0,0.25);font-size:0.78rem;line-height:1.5;white-space:normal;word-break:break-word;';
    document.body.appendChild(tooltip);
    document.documentElement.classList.add('tooltip-js');

    var posTooltip = function(e) {
      var text = this.getAttribute('data-tooltip');
      if (!text) return;
      tooltip.innerText = text;
      tooltip.style.display = 'block';
      var padding = 12;
      var rect = tooltip.getBoundingClientRect();
      var x = e.clientX + 16;
      var y = e.clientY + 18;
      if (x + rect.width + padding > window.innerWidth) {
        x = e.clientX - rect.width - 16;
      }
      if (x < padding) x = padding;
      if (y + rect.height + padding > window.innerHeight) {
        y = e.clientY - rect.height - 18;
      }
      if (y < padding) y = padding;
      tooltip.style.left = x + 'px';
      tooltip.style.top = y + 'px';
    };

    var hideTooltip = function() {
      tooltip.style.display = 'none';
    };

    document.querySelectorAll('[data-tooltip]').forEach(function(el) {
      el.addEventListener('mouseenter', posTooltip);
      el.addEventListener('mousemove', posTooltip);
      el.addEventListener('mouseleave', hideTooltip);
    });
  }

  document.addEventListener('DOMContentLoaded', function() {
    initTooltipLayer();
    paintWeekNotes();
  });

  // Close modal on Escape key press
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      const modal = document.getElementById('imgModal');
      if (modal && modal.style.display === 'flex') {
        closeImgModal();
      }
    }
  });

  // Scroll Spy for sticky navbar highlights
  document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('#tracker, #all-weeks, #kick-counter, #contraction-timer, #gender-prediction, #faq');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    
    if (sections.length > 0 && navLinks.length > 0) {
      const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
              const href = link.getAttribute('href');
              if (href === '#' + id || (id === 'tracker' && href === '#tracker')) {
                link.classList.add('active');
              } else {
                link.classList.remove('active');
              }
            });
          }
        });
      }, observerOptions);

      sections.forEach(section => observer.observe(section));
    }
  });

  var PWT_NOTES_KEY = 'pwt_week_notes';

  function saveWeekNotes(weekNum, extra) {
    extra = extra || {};
    lsSet(PWT_NOTES_KEY, {
      weekNum: weekNum,
      savedAt: new Date().toISOString(),
      dueDate: extra.dueDate || '',
      trimester: extra.trimester || getTrimesterFromWeek(weekNum)
    });
  }

  function ensureNextStepsEl() {
    var el = document.getElementById('nextSteps');
    if (el) return el;
    var weekCard = document.getElementById('weekCard');
    if (!weekCard || !weekCard.parentNode) return null;
    el = document.createElement('div');
    el.id = 'nextSteps';
    el.className = 'next-steps';
    el.hidden = true;
    weekCard.parentNode.insertBefore(el, weekCard.nextSibling);
    return el;
  }

  function nextStepsForWeek(weekNum) {
    var onWeekPage = /(?:^|\/)\d+-weeks-pregnant\.html$/i.test(location.pathname);
    var items = [];
    if (!onWeekPage) {
      items.push({ href: weekNum + '-weeks-pregnant.html', title: 'Week ' + weekNum + ' guide', sub: 'Development, size, and what people usually notice around this week.' });
    } else {
      items.push({ href: '/#tracker', title: 'Recalculate your dates', sub: 'Last period or due date. The estimate stays in this browser.' });
    }
    if (weekNum <= 13) {
      items.push({ href: 'due-date-explainer.html', title: 'How dating works', sub: 'LMP plus 280 days is an estimate. An early scan can change it.' });
      items.push({ href: 'pregnancy-checklist.html', title: 'First-trimester checklist', sub: 'Simple prep notes. Not a care plan.' });
      items.push({ href: 'indian-pregnancy-diet.html', title: 'Food notes', sub: 'General eating notes, not a diet prescription.' });
    } else if (weekNum <= 27) {
      items.push({ href: 'pregnancy-checklist.html', title: 'This trimester checklist', sub: 'Anatomy-scan week, names, and practical prep.' });
      items.push({ href: 'pregnancy-guide.html', title: 'Second-trimester guide', sub: 'What is typical now, without scare copy.' });
      items.push({ href: weekNum >= 18 ? 'fetal-movement-guide.html' : 'indian-pregnancy-diet.html', title: weekNum >= 18 ? 'Movement notes' : 'Food notes', sub: weekNum >= 18 ? 'When people usually start feeling kicks. Ranges vary.' : 'General eating notes, not a diet prescription.' });
    } else if (weekNum <= 32) {
      items.push({ href: 'kick-counter.html', title: 'Kick counter', sub: 'Count in the browser. Ask your clinician about any change in pattern.' });
      items.push({ href: 'fetal-movement-guide.html', title: 'Movement guide', sub: 'A calm read on counting. Not a diagnosis.' });
      items.push({ href: 'hospital-bag-guide.html', title: 'Hospital bag', sub: 'Start a list now so you are not packing in a rush.' });
    } else {
      items.push({ href: 'hospital-bag-guide.html', title: 'Hospital bag', sub: 'A packing list for later weeks.' });
      items.push({ href: 'contraction-timer.html', title: 'Contraction timer', sub: 'A stopwatch. It does not tell you when to go in.' });
      items.push({ href: 'kick-counter.html', title: 'Kick counter', sub: 'Keep a private count if your clinician asked you to.' });
    }
    return items.slice(0, 4);
  }

  function renderNextSteps(weekNum) {
    var el = ensureNextStepsEl();
    if (!el) return;
    var items = nextStepsForWeek(weekNum);
    var trim = weekNum <= 13 ? 'first' : weekNum <= 27 ? 'second' : 'third';
    el.hidden = false;
    el.innerHTML =
      '<h3>What people usually do at week ' + weekNum + '</h3>' +
      '<p>Short next steps for the ' + trim + ' trimester. Educational only — your clinician dates the pregnancy.</p>' +
      '<div class="next-steps-grid">' +
      items.map(function(it) {
        return '<a href="' + it.href + '"><strong>' + it.title + '</strong><span>' + it.sub + '</span></a>';
      }).join('') +
      '</div>';
  }

  function paintWeekNotes() {
    var banner = document.getElementById('weekNotesBanner');
    if (!banner) return;
    var notes = lsGet(PWT_NOTES_KEY, null);
    if (!notes || !notes.weekNum) {
      banner.hidden = true;
      banner.innerHTML = '';
      return;
    }
    banner.hidden = false;
    banner.style.cssText = 'max-width:720px;margin:16px auto;padding:14px 18px;border-radius:14px;border:1px solid rgba(249,168,212,0.55);background:rgba(255,255,255,0.78);font-size:0.92rem;color:#111827;';
    banner.innerHTML = 'Last calculator result: about <strong>week ' + notes.weekNum + '</strong>. <a href="' + notes.weekNum + '-weeks-pregnant.html" style="color:#be185d;font-weight:700;text-decoration:none">Open this week guide</a> · <a href="/#tracker" style="color:#be185d;font-weight:700;text-decoration:none">Recalculate</a>';
  }

  // Expose key functions globally so inline onclick handlers and MPA pages can call them
  // regardless of when script.js finishes loading relative to the DOM.
  window.calculate = calculate;
  window.showWeekDetail = showWeekDetail;
  window.switchMode = switchMode;
  window.shareResult = shareResult;
  window.closeImgModal = closeImgModal;
  window.openImgModal = openImgModal;
  window.setWeekImageTab = setWeekImageTab;
  window.predictGender = predictGender;
  window.selectGenderOpt = selectGenderOpt;
  window.toggleFAQ = toggleFAQ;
  window.saveWeekNotes = saveWeekNotes;
  window.renderNextSteps = renderNextSteps;
  window.paintWeekNotes = paintWeekNotes;
  window.copyGenderResult = copyGenderResult;
  window.handleAffiliateImageFallback = handleAffiliateImageFallback;
  window.validateAffiliateImage = validateAffiliateImage;
  window.kcRecord = kcRecord;
  window.kcStop = kcStop;
  window.kcReset = kcReset;
  window.ctToggle = ctToggle;
  window.ctReset = ctReset;

function addDueToCalendar() {
    if (!window.calculatedDueDate) return;
    var date = new Date(window.calculatedDueDate);
    if (isNaN(date.getTime())) return;
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    var startString = y + m + d;
    var endDate = addDaysLocal(date, 1);
    var endString = endDate.getFullYear() + String(endDate.getMonth() + 1).padStart(2, '0') + String(endDate.getDate()).padStart(2, '0');
    var title = encodeURIComponent('Estimated Due Date (EDD)');
    var details = encodeURIComponent('Babys Estimated Due Date. Remember, only about 5% of babies arrive exactly on this date!');
    var url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + title + '&dates=' + startString + '/' + endString + '&details=' + details;
    window.open(url, '_blank');
}

  /**
   * Week-page bootstrap: always render THIS page's week from WEEKS.
   * Personal LMP stays in sessionStorage/localStorage (never query string).
   * Shows a banner + share/calendar when the visitor has saved dates.
   */
  function initWeekPage(pageWeek) {
    pageWeek = Math.max(1, Math.min(42, parseInt(pageWeek, 10) || 1));

    // Migrate legacy ?lmp= / hash into storage and clean the URL
    try {
      var params = new URLSearchParams(window.location.search);
      var hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
      var legacyLmp = params.get('lmp') || hashParams.get('lmp');
      var legacyDue = params.get('due') || hashParams.get('due');
      var legacyCycle = params.get('cycle') || hashParams.get('cycle');
      if (legacyLmp || legacyDue || legacyCycle) {
        storePregnancySession(legacyLmp, legacyDue, legacyCycle);
        if (legacyLmp) _ls.setRaw('pwtSavedLMP', legacyLmp);
        if (legacyDue) _ls.setRaw('pwtSavedDue', legacyDue);
        if (legacyCycle) _ls.setRaw('pwtSavedCycle', legacyCycle);
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', window.location.pathname);
        }
      }
    } catch (e) {}

    // Always show this page's week guide (P-H4)
    if (typeof showWeekDetail === 'function') {
      showWeekDetail(pageWeek);
    }

    var lmpYmd = readStoredLMP();
    var cycleLen = parseInt(readStoredCycle(), 10) || 28;
    var banner = document.getElementById('userWeekBanner');
    var shareRow = document.getElementById('weekShareRow');
    var statsCard = document.getElementById('statsCard');

    if (!lmpYmd) {
      if (statsCard) statsCard.style.display = 'none';
      if (banner) banner.hidden = true;
      if (shareRow) shareRow.style.display = 'none';
      return;
    }

    var lmpDate = parseLocalYMD(lmpYmd);
    if (!lmpDate) {
      setCalcError('Saved last-period date looks invalid. Please recalculate from the home page.');
      if (statsCard) statsCard.style.display = 'none';
      return;
    }

    var today = new Date(); today.setHours(0, 0, 0, 0);
    var ga = gestationalAgeFromLMP(lmpDate, today);
    if (!ga) {
      setCalcError('Saved last-period date cannot be in the future. Please recalculate.');
      return;
    }

    if (ga.completedWeeks > 42) {
      window.calculatedDueDate = null;
      currentResult = null;
      if (shareRow) shareRow.style.display = 'none';
      if (statsCard) statsCard.style.display = 'none';
      if (banner) {
        banner.hidden = false;
        banner.innerHTML = 'Past 42 weeks (' + ga.completedWeeks + 'w ' + ga.daysIntoWeek + 'd) — contact your maternity unit / baby may have arrived. <a href="index.html#tracker">Recalculate</a>';
      }
      return;
    }

    var dueDate = addDaysLocal(lmpDate, 280 + (cycleLen - 28));
    window.calculatedDueDate = dueDate;
    currentResult = {
      weekNum: pageWeekFromCompleted(ga.completedWeeks),
      completedWeeks: ga.completedWeeks,
      daysExtra: ga.daysIntoWeek,
      dueDate: dueDate,
      daysUntilDue: calendarDaysBetween(today, dueDate),
      trimester: getTrimesterFromWeek(Math.max(ga.completedWeeks, 1)),
      progress: Math.min((ga.daysSinceLMP / 280) * 100, 100),
      lmpDate: lmpDate
    };

    var lmpInput = document.getElementById('lmpDate');
    if (lmpInput) lmpInput.value = lmpYmd;
    var cycleInput = document.getElementById('cycleLen');
    if (cycleInput) cycleInput.value = String(cycleLen);

    var userPage = pageWeekFromCompleted(ga.completedWeeks);
    var gestPhrase = formatGestationalPhrase(ga.completedWeeks, ga.daysIntoWeek);

    if (banner) {
      if (userPage !== pageWeek) {
        banner.hidden = false;
        banner.innerHTML = 'You\'re <strong>' + gestPhrase + '</strong> pregnant (' + ga.completedWeeks + 'w ' + ga.daysIntoWeek + 'd) — <a href="' + userPage + '-weeks-pregnant.html">go to your week</a>';
      } else {
        banner.hidden = false;
        banner.innerHTML = 'You\'re <strong>' + gestPhrase + '</strong> pregnant · due ' + formatDisplayDate(dueDate) + ' · <a href="index.html#tracker">Recalculate</a>';
      }
    }

    if (shareRow) shareRow.style.display = 'flex';

    // Personal due-date strip when viewing your own week
    if (userPage === pageWeek && statsCard) {
      statsCard.style.display = '';
      var rh = document.getElementById('resultHeadline');
      if (rh) {
        rh.style.display = 'block';
        rh.innerHTML =
          '<div class="rh-week">You\'re ' + gestPhrase + ' pregnant</div>' +
          '<div class="rh-sub">Due date: ' + formatDisplayDate(dueDate) + ' &nbsp;·&nbsp; ' + ga.completedWeeks + 'w ' + ga.daysIntoWeek + 'd</div>';
      }
      var sg = document.getElementById('statGrid');
      if (sg) {
        var daysUntil = calendarDaysBetween(today, dueDate);
        var daysStr = daysUntil >= 0 ? daysUntil + ' days to go' : Math.abs(daysUntil) + ' days overdue';
        var tri = getTrimesterFromWeek(Math.max(ga.completedWeeks, 1));
        sg.innerHTML = [
          '<div class="result-stat"><div class="stat-value">' + ga.completedWeeks + 'w ' + ga.daysIntoWeek + 'd</div><div class="stat-label">Gestational age</div><div class="stat-sub">You\'re ' + gestPhrase + ' pregnant</div></div>',
          '<div class="result-stat"><div class="stat-value">' + formatDisplayDate(dueDate) + '</div><div class="stat-label">Due Date (EDD)</div><div class="stat-sub">' + daysStr + '</div></div>',
          '<div class="result-stat"><div class="stat-value">' + ['First', 'Second', 'Third'][tri - 1] + '</div><div class="stat-label">Trimester</div><div class="stat-sub">Weeks ' + trimesterRangeLabel(tri) + '</div></div>'
        ].join('');
      }
    } else if (statsCard && userPage !== pageWeek) {
      // Keep guide stats from showWeekDetail; personal info is in the banner
    }
  }

  window.initWeekPage = initWeekPage;
  window.addDueToCalendar = addDueToCalendar;
  window.parseLocalYMD = parseLocalYMD;
  window.formatLocalYMD = formatLocalYMD;
  window.setCalcError = setCalcError;

