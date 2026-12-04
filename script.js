(() => {
  'use strict';

  const WHATSAPP_NUMBER = '919344002879';
  const SACK_WEIGHT_KG = 80;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsScrollTimeline =
    typeof CSS !== 'undefined' &&
    CSS.supports('animation-timeline', 'scroll()') &&
    CSS.supports('animation-range', '0% 100%');

  let currentLang = 'en';

  /* ------------------------------------------------------------------------
     1. Top Scroll Progress Bar Fallback
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar && !prefersReducedMotion && !CSS.supports('animation-timeline', 'scroll()')) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     2. Dual SVG Drawing Stories (Cashew Processing & Groundnut Journey)
     ------------------------------------------------------------------------ */
  const STORY_CONFIG = {
    cashew: {
      trackedId: 'cashew-tracked',
      pillId: 'c-pill',
      hudId: 'c-hud-name',
      names: {
        en: [
          'Villages, Districts & Africa Sourcing',
          'Heavy-Pressure Steam & Shell Cracking',
          'Second Steam to Remove Skin',
          'Segregated & Graded Cashews'
        ],
        ta: [
          'கிராமம், மாவட்டம் & ஆப்பிரிக்கா கொள்முதல்',
          'அழுத்த ஆவி & வெளி ஓடு உடைப்பு',
          'மீண்டும் ஆவி & தோல் உரித்தல்',
          'தரம் பிரித்த முழு முந்திரி'
        ]
      }
    },
    groundnut: {
      trackedId: 'groundnut-tracked',
      pillId: 'g-pill',
      hudId: 'g-hud-name',
      names: {
        en: [
          'Flight to Gujarat (Nov–Dec–Jan)',
          'Sent via Highway Lorry to Here',
          'Workers Remove Shell & Segregate',
          'Packed in Jute Sacks Ready to Sell'
        ],
        ta: [
          'குஜராத்திற்கு விமானப் பயணம்',
          'லாரி மூலம் கொண்டுவருதல்',
          'ஓடு நீக்கி தரம் பிரித்தல்',
          'சணல் மூட்டைகளில் விற்பனைக்குத் தயார்'
        ]
      }
    }
  };

  function setActiveStoryStep(storyKey, index) {
    const cfg = STORY_CONFIG[storyKey];
    if (!cfg) return;
    const clamped = Math.max(0, Math.min(3, index));
    document.querySelectorAll(`.lifecycle-step[data-story="${storyKey}"]`).forEach((el, idx) => {
      el.classList.toggle('is-active', idx === clamped);
    });
    document.querySelectorAll(`.stage-dot[data-story="${storyKey}"]`).forEach((dot, idx) => {
      const active = idx === clamped;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
    const pill = document.getElementById(cfg.pillId);
    const hud = document.getElementById(cfg.hudId);
    if (pill) pill.textContent = `Step 0${clamped + 1} / 04`;
    if (hud) hud.textContent = cfg.names[currentLang][clamped];
  }

  Object.keys(STORY_CONFIG).forEach((storyKey) => {
    const steps = Array.from(document.querySelectorAll(`.lifecycle-step[data-story="${storyKey}"]`));
    const dots = Array.from(document.querySelectorAll(`.stage-dot[data-story="${storyKey}"]`));
    if (!steps.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) setActiveStoryStep(storyKey, Number(best.target.dataset.step || 0));
      },
      { rootMargin: '-22% 0px -35% 0px', threshold: [0.15, 0.4, 0.7] }
    );
    steps.forEach((s) => obs.observe(s));

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.step || 0);
        const target = steps[idx];
        if (target) {
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
          setActiveStoryStep(storyKey, idx);
        }
      });
    });
  });

  // Scroll-progress SVG drawing fallback when native CSS view-timeline is unavailable
  if (!prefersReducedMotion && !supportsScrollTimeline) {
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const lerp = (a, b, t) => a + (b - a) * clamp01(t);
    const seg = (p, start, end) => clamp01((p - start) / (end - start));

    const getRangeProgress = (el) => {
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh;
      const raw = total > 0 ? (vh - rect.top) / total : 0;
      return clamp01((raw - 0.12) / (0.86 - 0.12));
    };

    const cashewTracked = document.getElementById('cashew-tracked');
    const gnTracked = document.getElementById('groundnut-tracked');

    let ticking = false;
    const renderSvgStories = () => {
      ticking = false;

      if (cashewTracked) {
        const p = getRangeProgress(cashewTracked);
        const s1 = document.querySelector('.cs-s1');
        const s2 = document.querySelector('.cs-s2');
        const s3 = document.querySelector('.cs-s3');
        const s4 = document.querySelector('.cs-s4');
        const ship = document.querySelector('.cs-ship');
        const drop = document.querySelector('.cs-drop');
        const shL = document.querySelector('.cs-shell-l');
        const shR = document.querySelector('.cs-shell-r');
        const skL = document.querySelector('.cs-skin-l');
        const skR = document.querySelector('.cs-skin-r');

        if (s1) s1.style.opacity = (1 - seg(p, 0.2, 0.28)).toFixed(3);
        if (ship) ship.style.transform = `translateX(${lerp(35, 0, seg(p, 0, 0.22)).toFixed(1)}px)`;
        if (drop) {
          const dt = seg(p, 0, 0.18);
          drop.style.transform = `translateY(${lerp(0, 48, dt).toFixed(1)}px) rotate(${lerp(0, 16, dt).toFixed(1)}deg)`;
        }
        if (s2) s2.style.opacity = Math.min(seg(p, 0.2, 0.28), 1 - seg(p, 0.48, 0.56)).toFixed(3);
        if (shL && shR) {
          const t = seg(p, 0.3, 0.5);
          shL.style.transform = `translate(${lerp(0, -26, t).toFixed(1)}px, ${lerp(0, 4, t).toFixed(1)}px) rotate(${lerp(0, -14, t).toFixed(1)}deg)`;
          shR.style.transform = `translate(${lerp(0, 26, t).toFixed(1)}px, ${lerp(0, 4, t).toFixed(1)}px) rotate(${lerp(0, 14, t).toFixed(1)}deg)`;
        }
        if (s3) s3.style.opacity = Math.min(seg(p, 0.48, 0.56), 1 - seg(p, 0.74, 0.82)).toFixed(3);
        if (skL && skR) {
          const t = seg(p, 0.56, 0.78);
          skL.style.transform = `translate(${lerp(0, -30, t).toFixed(1)}px, ${lerp(0, -6, t).toFixed(1)}px) rotate(${lerp(0, -16, t).toFixed(1)}deg)`;
          skR.style.transform = `translate(${lerp(0, 30, t).toFixed(1)}px, ${lerp(0, 6, t).toFixed(1)}px) rotate(${lerp(0, 16, t).toFixed(1)}deg)`;
        }
        if (s4) {
          const t = seg(p, 0.74, 0.84);
          s4.style.opacity = t.toFixed(3);
          s4.style.transform = `scale(${lerp(0.94, 1, t).toFixed(3)})`;
        }
      }

      if (gnTracked) {
        const p = getRangeProgress(gnTracked);
        const s1 = document.querySelector('.gn-s1');
        const s2 = document.querySelector('.gn-s2');
        const s3 = document.querySelector('.gn-s3');
        const s4 = document.querySelector('.gn-s4');
        const plane = document.querySelector('.gn-plane');
        const lorry = document.querySelector('.gn-lorry');
        const pL = document.querySelector('.gn-shell-l');
        const pR = document.querySelector('.gn-shell-r');

        if (s1) s1.style.opacity = (1 - seg(p, 0.2, 0.28)).toFixed(3);
        if (plane) {
          const t = seg(p, 0, 0.22);
          const x = lerp(-140, 140, t);
          const y = t < 0.5 ? lerp(72, 8, t * 2) : lerp(8, 56, (t - 0.5) * 2);
          const rot = lerp(-24, 22, t);
          plane.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
        }
        if (s2) s2.style.opacity = Math.min(seg(p, 0.2, 0.28), 1 - seg(p, 0.48, 0.56)).toFixed(3);
        if (lorry) lorry.style.transform = `translateX(${lerp(-75, 55, seg(p, 0.24, 0.5)).toFixed(1)}px)`;
        if (s3) s3.style.opacity = Math.min(seg(p, 0.48, 0.56), 1 - seg(p, 0.74, 0.82)).toFixed(3);
        if (pL && pR) {
          const t = seg(p, 0.54, 0.76);
          pL.style.transform = `translate(${lerp(0, -26, t).toFixed(1)}px, ${lerp(0, -6, t).toFixed(1)}px) rotate(${lerp(0, -18, t).toFixed(1)}deg)`;
          pR.style.transform = `translate(${lerp(0, 26, t).toFixed(1)}px, ${lerp(0, -6, t).toFixed(1)}px) rotate(${lerp(0, 18, t).toFixed(1)}deg)`;
        }
        if (s4) {
          const t = seg(p, 0.74, 0.84);
          s4.style.opacity = t.toFixed(3);
          s4.style.transform = `scale(${lerp(0.94, 1, t).toFixed(3)})`;
        }
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(renderSvgStories);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    renderSvgStories();
  }

  /* ------------------------------------------------------------------------
     3. Smart Quick Enquiry Form (Category -> Variety -> 80kg Sacks / kg)
     ------------------------------------------------------------------------ */
  const VARIETY_OPTIONS = {
    Cashew: [
      'Whole Cashews — W180',
      'Whole Cashews — W240',
      'Whole Cashews — W320',
      'Cashew Splits & LWP',
      'Roasted / Broken Pieces',
      'Raw Cashew Nuts (In-Shell)'
    ],
    Groundnut: [
      'G7 Groundnut Seeds (G7 விதை மணிலா)',
      'K66 Groundnut Seeds (K66 விதை மணிலா)',
      'Unshelled Groundnut Pods (விதைக் கடலை)',
      'Groundnut Oil-Mill Grade / Cake'
    ]
  };

  const categoryRadios = Array.from(document.querySelectorAll('input[name="category"]'));
  const varietySelect = document.getElementById('inq-variety');
  const qtyInput = document.getElementById('inq-qty-num');
  const unitSelect = document.getElementById('inq-unit');
  const qtySummary = document.getElementById('qty-summary');
  const waForm = document.getElementById('wa-composer');

  function getSelectedCategory() {
    const checked = categoryRadios.find((r) => r.checked);
    return checked ? checked.value : 'Cashew';
  }

  function populateVarieties(category, preferredValue) {
    if (!varietySelect) return;
    const list = VARIETY_OPTIONS[category] || VARIETY_OPTIONS.Cashew;
    varietySelect.innerHTML = '';
    list.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item;
      opt.textContent = item;
      varietySelect.appendChild(opt);
    });
    if (preferredValue && list.includes(preferredValue)) {
      varietySelect.value = preferredValue;
    }
  }

  function updateQuantitySummary() {
    if (!qtySummary || !qtyInput || !unitSelect) return;
    const unit = unitSelect.value;
    const minVal = unit === 'sacks' ? 1 : 0.5;
    qtyInput.min = String(minVal);
    const n = Math.max(minVal, Number(qtyInput.value) || minVal);
    if (unit === 'sacks') {
      const totalKg = Math.round(n * SACK_WEIGHT_KG * 100) / 100;
      qtySummary.textContent =
        currentLang === 'ta'
          ? `மொத்தம்: ${n} மூட்டை × 80 கிலோ = ${totalKg} கிலோ`
          : `Total: ${n} ${n === 1 ? 'sack' : 'sacks'} × 80 kg = ${totalKg} kg`;
    } else {
      qtySummary.textContent =
        currentLang === 'ta' ? `மொத்தம்: ${n} கிலோ` : `Total: ${n} kg`;
    }
  }

  categoryRadios.forEach((radio) => {
    radio.addEventListener('change', () => populateVarieties(getSelectedCategory()));
  });

  if (qtyInput) qtyInput.addEventListener('input', updateQuantitySummary);
  if (unitSelect) unitSelect.addEventListener('change', updateQuantitySummary);

  // Card links prefill Category + Variety in Quick Enquiry
  document.querySelectorAll('[data-prefill-cat]').forEach((link) => {
    link.addEventListener('click', () => {
      const cat = link.getAttribute('data-prefill-cat');
      const variety = link.getAttribute('data-prefill-var');
      const targetRadio = categoryRadios.find((r) => r.value === cat);
      if (targetRadio) targetRadio.checked = true;
      populateVarieties(cat, variety);
    });
  });

  populateVarieties(getSelectedCategory());
  updateQuantitySummary();

  if (waForm) {
    waForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const cat = getSelectedCategory();
      const variety = varietySelect ? varietySelect.value : '';
      const unit = unitSelect ? unitSelect.value : 'sacks';
      const minVal = unit === 'sacks' ? 1 : 0.5;
      const qtyNum = Math.max(minVal, Number(qtyInput?.value) || minVal);
      const totalKg = Math.round(qtyNum * SACK_WEIGHT_KG * 100) / 100;
      const qtyText =
        unit === 'sacks'
          ? `${qtyNum} ${qtyNum === 1 ? 'Sack' : 'Sacks'} (${totalKg} kg @ 80kg/sack)`
          : `${qtyNum} kg`;
      const name = document.getElementById('inq-name')?.value.trim();

      const lines = [
        'Vanakkam Jayaprakash sir (Chinnamuthu Cashew & Groundnut Business)!',
        `Category: ${cat}`,
        `Variety: ${variety}`,
        `Quantity: ${qtyText}`
      ];
      if (name) lines.push(`Customer: ${name}`);
      lines.push('Please share today’s price & availability.');

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Bilingual Switcher (EN / தமிழ்)
     ------------------------------------------------------------------------ */
  const TRANSLATIONS = {
    en: {
      top_strip_left: 'Founder: Chinnamuthu · MD: Jayaprakash · Cashews & Gujarat Seed Groundnuts',
      nav_sell: 'What We Sell',
      nav_cashew_story: 'Cashew Process',
      nav_gn_story: 'Groundnut Story',
      nav_contact: 'Quick Enquiry',
      hero_badge_1: 'Cashew Processing & Supply',
      hero_badge_2: 'Nov–Jan Gujarat Seed Groundnuts (G7 & K66)',
      hero_subtitle: 'Chinnamuthu Cashew & Groundnut Business',
      hero_lead:
        'Founded by Chinnamuthu and led by Managing Director Jayaprakash (JP Cashews) — sourcing raw cashews from local villages, nearby districts, and Africa/foreign imports for steaming, shelling, and grading, and bringing pure G7 & K66 groundnut seeds from Gujarat every Nov–Jan for local farmers.',
      cta_whatsapp: 'WhatsApp MD · 9344002879',
      cta_call: 'Call Jayaprakash · 9344002879',
      cta_sell: 'What We Sell ↓',
      strip_2: 'Processed Cashew Kernels',
      strip_g7: 'G7 Groundnut Seeds',
      strip_k66: 'K66 Groundnut Seeds',
      portrait_role_tag: 'MD: Jayaprakash · Founder: Chinnamuthu',
      portrait_caption_title: 'Quality Nuts · Better Tomorrow',
      portrait_caption_desc:
        'Founded by Chinnamuthu and managed by Jayaprakash — serving buyers and farmers with pure processed cashews and hand-selected Gujarat groundnut seeds.',
      sell_tag: 'Our Products · நாங்கள் விற்பனை செய்பவை',
      sell_title: 'What We Sell — Two Core Divisions',
      sell_lead:
        'Explore our two main trading divisions: freshly processed cashew grades and pure Gujarat groundnut seed varieties segregated for farmer cultivation.',
      div1_badge: 'Division 01 · முந்திரி பிரிவு',
      div1_title: 'Cashew Nuts & Processed Kernels',
      div1_desc:
        '1 Sack = 80 kg standard bulk packing, plus retail & wholesale kg packs across Whole grades, Splits, and Raw nuts.',
      div1_story_btn: 'See Cashew Story ↓',
      card_whole_title: 'Whole Ivory Cashews',
      prod_whole_desc:
        'Steamed, shelled, skin-peeled, and hand-sorted plump whole kernels for sweets, catering, gifting & wholesale.',
      sub_badge: 'Splits & Roasted',
      prod_splits_title: 'Splits, LWP & Roasted Lots',
      prod_splits_desc:
        'Clean two-piece splits, large white pieces (LWP), roasted cashews, and broken grades for bakeries & kitchens.',
      src_badge: 'Raw In-Shell',
      card_src_title: 'Raw Cashew Nuts (Local & Imported)',
      card_src_desc: 'Dry raw cashews from local villages, nearby districts, and Africa imports, packed in 80 kg sacks.',
      enquire_now: 'Enquire Quantity / Sacks →',
      div2_badge: 'Division 02 · மணிலா பிரிவு (Nov–Dec–Jan Season)',
      div2_title: 'Gujarat Groundnut Seeds — G7 & K66 Varieties',
      div2_desc:
        'Procured directly in Gujarat every Nov–Jan, shelled by workers, cleanly segregated, and packed in jute sacks for farmers to sow.',
      div2_story_btn: 'See Groundnut Story ↓',
      g7_title: 'G7 Groundnut Seeds',
      g7_desc:
        'Bold Gujarat seed variety prized for strong plant growth, plump uniform kernels, high oil yield, and dependable germination.',
      g7_s1: 'Selected directly from Gujarat harvest',
      g7_s2: 'Cleanly segregated in jute sacks for sowing',
      g7_cta: 'Order G7 Seeds →',
      k66_title: 'K66 Groundnut Seeds',
      k66_desc:
        'Farmer-favorite sowing variety known for fast germination, uniform pod filling, and thriving harvest across local soils.',
      k66_s1: 'High-germination pure K66 seed grade',
      k66_s2: 'Packed clean in jute sacks & kg bags',
      k66_cta: 'Order K66 Seeds →',
      cstory_tag: 'How Cashews Are Made · முந்திரி தயாரிப்புப் பயணம்',
      cstory_title: 'The Cashew Journey: From Villages & Africa to Pure Kernels',
      cstory_lead:
        'Scroll through the 4 stages below to see every step — from raw sourcing across villages, districts & Africa, to heavy-pressure steaming, shell cracking, second steaming for skin removal, and final grading.',
      cs1_title: 'Bought from Villages, Districts & Africa Imports',
      cs1_desc:
        'Raw cashews are procured directly from local Tamil Nadu villages, neighboring cashew-growing districts, and imported shipments arriving from countries like Africa — ensuring fresh year-round stock.',
      cs2_title: 'Steamed Under Heavy Pressure to Break Outer Shell',
      cs2_desc:
        'Raw nuts go into a heavy-pressure steam boiler so the tough outer shell softens evenly. Once steamed and cooled, the rough outer shell cracks open cleanly without damaging the inner kernel.',
      cs3_title: 'Steamed Again to Loosen & Remove the Skin',
      cs3_desc:
        'Shelled kernels are gently steamed and dried a second time so the reddish-brown inner skin (testa) separates smoothly — allowing clean peeling to reveal pure ivory cashews.',
      cs4_title: 'Segregated Grades Ready in 80 kg Sacks & Packs',
      cs4_desc:
        'Every kernel is carefully segregated by size and wholeness into W180, W240, W320, Splits, and Pieces — ready for bulk 80 kg sacks or custom kilogram orders.',
      gstory_tag: 'Gujarat to Farm · குஜராத் மணிலா பயணம்',
      gstory_title: 'How Your Groundnut Seeds Travel: Flight, Lorry, Shelling & Jute Sacks',
      gstory_lead:
        'Every Nov–Dec–Jan season involves personal travel, heavy transport, and careful village labor so farmers get pure, high-germination G7 and K66 seeds.',
      gs1_title: 'Flying to Gujarat Every Nov–Dec–Jan',
      gs1_desc:
        'Every winter harvest season, we travel directly by flight to Gujarat’s groundnut markets to inspect crop quality first-hand and purchase true-breed seed lots directly at origin.',
      gs2_title: 'Sent by Highway Lorry Back Home',
      gs2_desc:
        'Selected groundnut harvests are loaded onto dedicated cargo lorries and transported safely across highways straight to our local warehouse.',
      gs3_title: 'Village Workers Remove Outer Shell & Segregate',
      gs3_desc:
        'Skilled local village workers carefully remove the outer groundnut shells, clear out damaged pods, and cleanly segregate pure G7 and K66 seeds.',
      gs4_title: 'Packed in Jute Sacks Ready to Sell & Sow',
      gs4_desc:
        'Cleaned and segregated G7 & K66 seeds are packed in breathable jute sacks so farmers can confidently sow high-germination seeds in their fields.',
      cdot_1: '1. Sourcing',
      cdot_2: '2. Steam & Crack',
      cdot_3: '3. Steam & Peel',
      cdot_4: '4. Segregate',
      gdot_1: '1. Flight',
      gdot_2: '2. Lorry',
      gdot_3: '3. Shelling',
      gdot_4: '4. Jute Sacks',
      contact_tag: 'Direct Contact · நேரடி தொடர்புக்கு',
      contact_title: 'Contact Jayaprakash (Managing Director)',
      contact_lead:
        'For today’s cashew prices, bulk 80 kg sacks, or Gujarat G7 & K66 groundnut seed bookings, call or send your exact quantity via WhatsApp.',
      call_label: 'Call Jayaprakash (MD)',
      wa_label: 'WhatsApp Jayaprakash (MD)',
      form_title: 'Quick WhatsApp Enquiry',
      form_sub:
        'Choose Cashew or Groundnut, select variety, enter sacks (1 sack = 80 kg) or kg, and send directly on WhatsApp.',
      form_cat_label: '1. Select Category',
      cat_cashew: 'Cashew (முந்திரி)',
      cat_groundnut: 'Groundnut (மணிலா)',
      form_var_label: '2. Select Variety',
      form_qty_heading: '3. Quantity (1 Sack = 80 kg, or enter kg)',
      unit_sacks: 'Sacks (1 Sack = 80 kg)',
      unit_kg: 'Kilograms (kg)',
      form_name_label: '4. Your Name / Village',
      form_submit: 'Send Enquiry on WhatsApp'
    },
    ta: {
      top_strip_left: 'நிறுவனர்: சின்னமுத்து · நிர்வாக இயக்குநர்: ஜெயப்பிரகாஷ் · முந்திரி & குஜராத் விதை மணிலா',
      nav_sell: 'விற்பனைப் பொருட்கள்',
      nav_cashew_story: 'முந்திரி செய்முறை',
      nav_gn_story: 'மணிலா பயணம்',
      nav_contact: 'விரைவு விசாரணை',
      hero_badge_1: 'முந்திரி பதப்படுத்துதல் & விற்பனை',
      hero_badge_2: 'நவ–ஜன குஜராத் விதை மணிலா (G7 & K66)',
      hero_subtitle: 'Chinnamuthu Cashew & Groundnut Business',
      hero_lead:
        'சின்னமுத்து அவர்களால் நிறுவப்பட்டு, நிர்வாக இயக்குநர் ஜெயப்பிரகாஷ் (JP Cashews) தலைமையில் இயங்கும் நிறுவனம் — உள்ளூர், பிற மாவட்டங்கள் மற்றும் ஆப்பிரிக்கா போன்ற வெளிநாடுகளிலிருந்து கொட்டை முந்திரி கொள்முதல் செய்து ஆவியில் பதப்படுத்தி விற்பனை செய்கிறது. நவ–ஜன மாதங்களில் குஜராத் சென்று G7 & K66 விதை மணிலா வழங்குகிறோம்.',
      cta_whatsapp: 'WhatsApp MD · 9344002879',
      cta_call: 'அழைக்க ஜெயப்பிரகாஷ் · 9344002879',
      cta_sell: 'நாங்கள் விற்பனை செய்பவை ↓',
      strip_2: 'தரமான முந்திரி பருப்பு',
      strip_g7: 'G7 விதை மணிலா',
      strip_k66: 'K66 விதை மணிலா',
      portrait_role_tag: 'MD: ஜெயப்பிரகாஷ் · நிறுவனர்: சின்னமுத்து',
      portrait_caption_title: 'தரமான பருப்பு · சிறந்த எதிர்காலம்',
      portrait_caption_desc:
        'நிறுவனர் சின்னமுத்து வழிகாட்டுதலில், நிர்வாக இயக்குநர் ஜெயப்பிரகாஷ் தலைமையில் சுத்தமான முந்திரி மற்றும் குஜராத் விதை மணிலா விற்பனை.',
      sell_tag: 'எங்கள் தயாரிப்புகள் · What We Sell',
      sell_title: 'நாங்கள் விற்பனை செய்யும் இரு பிரிவுகள்',
      sell_lead:
        'எங்கள் இரு முக்கிய பிரிவுகள்: தரமாகப் பதப்படுத்தப்பட்ட முந்திரி வகைகள் மற்றும் விவசாயிகள் விதைப்பதற்கான G7 & K66 குஜராத் விதை மணிலா.',
      div1_badge: 'பிரிவு 01 · Cashew Division',
      div1_title: 'முந்திரி கொட்டை & பதப்படுத்தப்பட்ட பருப்புகள்',
      div1_desc: '1 மூட்டை = 80 கிலோ மொத்தப் பேக்கிங் மற்றும் தேவைக்கேற்ப கிலோ அளவுகளில் முழுப் பருப்பு, உடைத்த பருப்பு கிடைக்கும்.',
      div1_story_btn: 'முந்திரி செய்முறை பார்க்க ↓',
      card_whole_title: 'முழு வெள்ளை முந்திரி (Wholes)',
      prod_whole_desc: 'இனிப்பகங்கள், விசேஷங்கள் மற்றும் மொத்த விற்பனைக்கு ஏற்ற சுத்தமான முழு முந்திரிப் பருப்புகள்.',
      sub_badge: 'உடைத்த & வறுத்த',
      prod_splits_title: 'உடைத்த முந்திரி, LWP & வறுத்த வகைகள்',
      prod_splits_desc: 'பேக்கரி மற்றும் சமையல் தேவைகளுக்கான உடைத்த முந்திரி, LWP மற்றும் வறுத்த வகைகள்.',
      src_badge: 'கொட்டை முந்திரி',
      card_src_title: 'கொட்டை முந்திரி (உள்ளூர் & இறக்குமதி)',
      card_src_desc: 'உள்ளூர் கிராமங்கள், பிற மாவட்டங்கள் மற்றும் ஆப்பிரிக்காவிலிருந்து வரும் 80 கிலோ மூட்டை கொட்டை முந்திரி.',
      enquire_now: 'அளவு / மூட்டை விசாரிக்க →',
      div2_badge: 'பிரிவு 02 · நவ–டிச–ஜன குஜராத் சீசன்',
      div2_title: 'குஜராத் விதை மணிலா — G7 & K66 ரகங்கள்',
      div2_desc: 'குஜராத்திலிருந்து நேரடியாகக் கொண்டுவரப்பட்டு, தொழிலாளர்கள் மூலம் ஓடு நீக்கி சணல் மூட்டைகளில் விற்கப்படுகிறது.',
      div2_story_btn: 'மணிலா பயணம் பார்க்க ↓',
      g7_title: 'G7 விதை மணிலா',
      g7_desc: 'பருமனான பருப்பு, அதிக எண்ணெய்ச்சத்து மற்றும் உறுதியான பயிர் வளர்ச்சி தரும் குஜராத் விதை ரகம்.',
      g7_s1: 'குஜராத் அறுவடையிலிருந்து நேரடித் தேர்வு',
      g7_s2: 'விதைப்பிற்கான சணல் மூட்டைகளில் தனித்தனி தரம்',
      g7_cta: 'G7 விதை கேட்க →',
      k66_title: 'K66 விதை மணிலா',
      k66_desc: 'அதிக முளைப்புத்திறன், சீரான காய் பிடிப்பு மற்றும் அனைத்து மண்ணிலும் சிறந்த விளைச்சல் தரும் ரகம்.',
      k66_s1: 'அதிக முளைப்புத்திறன் கொண்ட தூய K66',
      k66_s2: 'சணல் மூட்டைகள் மற்றும் கிலோ அளவுகளில்',
      k66_cta: 'K66 விதை கேட்க →',
      cstory_tag: 'முந்திரி தயாரிப்புப் பயணம் · Cashew Process',
      cstory_title: 'கிராமம் & ஆப்பிரிக்காவிலிருந்து முழு முந்திரி வரை',
      cstory_lead:
        'ஒரு முந்திரிப் பருப்பு நம் கைகளுக்கு வர எவ்வளவு உழைப்பும் செய்முறையும் நடக்கிறது என்பதைக் கீழே ஸ்க்ரோல் செய்து காண்க.',
      cs1_title: 'கிராமங்கள், மாவட்டங்கள் & ஆப்பிரிக்காவிலிருந்து கொள்முதல்',
      cs1_desc:
        'உள்ளூர் கிராமங்கள், அருகிலுள்ள மாவட்டங்கள் மற்றும் ஆப்பிரிக்கா போன்ற வெளிநாடுகளிலிருந்து கொட்டை முந்திரி கொள்முதல் செய்யப்படுகிறது.',
      cs2_title: 'அதிக ஆவி அழுத்தத்தில் வேகவைத்து வெளி ஓடு உடைத்தல்',
      cs2_desc:
        'கடினமான வெளி ஓட்டை உடைப்பதற்காகக் கொட்டை முந்திரி அதிக ஆவி அழுத்த பாய்லரில் வேகவைக்கப்பட்டு, உள்ளிருக்கும் பருப்பு உடையாமல் ஓடு பிரிக்கப்படுகிறது.',
      cs3_title: 'மீண்டும் ஆவியில் வேகவைத்து தோல் உரித்தல்',
      cs3_desc:
        'ஓடு நீக்கிய பருப்பைச் சுற்றியுள்ள மெல்லிய சிவப்புத் தோலை நீக்க மீண்டும் பதமான ஆவியில் வேகவைத்து உலர்த்தி சுத்தமாக உரிக்கப்படுகிறது.',
      cs4_title: 'தரம் பிரித்து 80 கிலோ மூட்டைகளில் விற்பனை',
      cs4_desc:
        'உரித்த பருப்புகள் W180, W240, W320 மற்றும் உடைத்த வகைகளாகத் தனித்தனியே தரம் பிரிக்கப்பட்டு 80 கிலோ மூட்டைகளிலும் கிலோ கணக்கிலும் வழங்கப்படுகின்றன.',
      gstory_tag: 'குஜராத் மணிலா பயணம் · Groundnut Story',
      gstory_title: 'விமானம், லாரி, ஓடு உரிப்பு & சணல் மூட்டைகள்',
      gstory_lead:
        'ஒவ்வொரு நவம்பர்–டிசம்பர்–ஜனவரியிலும் விவசாயிகளுக்குத் தூய G7 & K66 விதை கிடைக்க மேற்கொள்ளப்படும் பயணம்.',
      gs1_title: 'நவ–டிச–ஜன மாதங்களில் குஜராத்திற்கு விமானப் பயணம்',
      gs1_desc:
        'ஒவ்வொரு சீசனிலும் விமானம் மூலம் குஜராத் சென்று, நேரடியாக விளைநிலங்கள் மற்றும் சந்தையில் தரமான விதை மணிலா கொள்முதல் செய்யப்படுகிறது.',
      gs2_title: 'லாரி மூலம் நமது ஊருக்குக் கொண்டுவருதல்',
      gs2_desc:
        'கொள்முதல் செய்த மணிலா மூட்டைகள் சரக்கு லாரிகள் மூலம் பாதுகாப்பாக நமது கிடங்கிற்குக் கொண்டுவரப்படுகின்றன.',
      gs3_title: 'கிராமத் தொழிலாளர்கள் மூலம் ஓடு நீக்கி தரம் பிரித்தல்',
      gs3_desc:
        'அனுபவமிக்க கிராமத் தொழிலாளர்கள் வெளி ஓட்டை நீக்கி, சேதமானவற்றை அகற்றி G7 மற்றும் K66 விதைகளைத் தனித்தனியாகப் பிரிக்கின்றனர்.',
      gs4_title: 'சணல் மூட்டைகளில் விற்பனைக்குத் தயார்',
      gs4_desc:
        'தரம் பிரிக்கப்பட்ட G7 & K66 விதை மணிலா சணல் மூட்டைகளில் கட்டப்பட்டு விவசாயிகள் விதைப்பதற்கு வழங்கப்படுகின்றன.',
      cdot_1: '1. கொள்முதல்',
      cdot_2: '2. ஆவி & உடைப்பு',
      cdot_3: '3. ஆவி & உரிப்பு',
      cdot_4: '4. தரம் பிரிப்பு',
      gdot_1: '1. விமானம்',
      gdot_2: '2. லாரி',
      gdot_3: '3. ஓடு நீக்கம்',
      gdot_4: '4. சணல் மூட்டை',
      contact_tag: 'நேரடி தொடர்புக்கு',
      contact_title: 'ஜெயப்பிரகாஷ் (MD)-ஐ தொடர்பு கொள்ள',
      contact_lead:
        'இன்றைய முந்திரி விலை, 80 கிலோ மூட்டைகள் அல்லது குஜராத் G7 & K66 விதை மணிலா முன்பதிவுக்கு உடனே அழைக்கவும் அல்லது WhatsApp செய்யவும்.',
      call_label: 'அழைக்க ஜெயப்பிரகாஷ் (MD)',
      wa_label: 'WhatsApp ஜெயப்பிரகாஷ் (MD)',
      form_title: 'விரைவு WhatsApp விசாரணை',
      form_sub:
        'முந்திரி அல்லது மணிலா தேர்வு செய்து, ரகம் மற்றும் மூட்டை (1 மூட்டை = 80 கிலோ) அல்லது கிலோ அளவை WhatsApp-ல் அனுப்புங்கள்.',
      form_cat_label: '1. பொருளைத் தேர்வு செய்க',
      cat_cashew: 'முந்திரி (Cashew)',
      cat_groundnut: 'மணிலா (Groundnut)',
      form_var_label: '2. ரகம் தேர்வு செய்க',
      form_qty_heading: '3. அளவு (1 மூட்டை = 80 கிலோ அல்லது கிலோ)',
      unit_sacks: 'மூட்டைகள் (1 மூட்டை = 80 கிலோ)',
      unit_kg: 'கிலோ (kg)',
      form_name_label: '4. உங்கள் பெயர் / ஊர்',
      form_submit: 'WhatsApp-ல் அனுப்புக'
    }
  };

  const langToggle = document.getElementById('lang-toggle');
  const applyLanguage = (lang) => {
    currentLang = lang;
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
    const dict = TRANSLATIONS[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && dict[key]) el.textContent = dict[key];
    });
    if (langToggle) {
      langToggle.querySelectorAll('.lang-pill').forEach((pill) => {
        pill.classList.toggle('is-active', pill.dataset.lang === lang);
      });
    }
    Object.keys(STORY_CONFIG).forEach((storyKey) => {
      const active = document.querySelector(`.lifecycle-step.is-active[data-story="${storyKey}"]`);
      if (active) setActiveStoryStep(storyKey, Number(active.dataset.step || 0));
    });
    updateQuantitySummary();
  };

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      applyLanguage(currentLang === 'en' ? 'ta' : 'en');
    });
  }
})();
