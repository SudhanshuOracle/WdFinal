(function (global) {
  'use strict';

  var AlBaik = global.AlBaik;
  if (!AlBaik) return;

  var BUSINESS_INFO = AlBaik.BUSINESS_INFO;
  var SPICE_STYLES = AlBaik.SPICE_STYLES;
  var SHOWCASE_STAGES = AlBaik.SHOWCASE_STAGES;
  var MENU_CATEGORIES = AlBaik.MENU_CATEGORIES;
  var MENU_DISHES = AlBaik.MENU_DISHES;

  var state = {
    theme: 'light',
    style: 'classic',
    category: 'shawarma',
    dishId: MENU_DISHES[0].id,
    portionIdx: 1,
    activeStage: 0,
    splitPct: 50,
    bag: [],
    drawerOpen: false,
    receipt: null,
  };

  var stageTimer = null;
  var isDragging = false;
  var frameNodes = [];

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Resilient image error fallback matching original ResilientImg component
  function attachImageFallback(img) {
    if (!img || img.dataset.fallbackBound === '1') return;
    img.dataset.fallbackBound = '1';
    img.addEventListener('error', function () {
      var title = img.dataset.fallback || img.alt || BUSINESS_INFO.name;
      var fallback = document.createElement('div');
      fallback.className = 'media-fallback ' + (img.className || '');
      fallback.setAttribute('role', 'img');
      fallback.setAttribute('aria-label', img.alt || title);
      fallback.innerHTML =
        '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">' +
        '<path d="M14 4V24M9.5 10C9.5 8 11.5 6.5 14 6.5C16.5 6.5 18.5 8 18.5 10C18.5 14 17 19.5 14 21.5C11 19.5 9.5 14 9.5 10Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
        '<span>' +
        escapeHtml(title) +
        '</span>';
      if (img.parentNode) {
        img.parentNode.replaceChild(fallback, img);
      }
    });
  }

  function initImageFallbacks() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      attachImageFallback(imgs[i]);
    }
  }

  // Theme Toggle
  function initThemeToggle() {
    var btn = $('theme-toggle');
    document.documentElement.setAttribute('data-theme', state.theme);
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', state.theme);
    });
  }

  // Hero Flavor Swatches
  function renderHeroSwatches() {
    var container = $('hero-swatches');
    if (!container) return;
    container.innerHTML = '';

    Object.keys(SPICE_STYLES).forEach(function (key) {
      var meta = SPICE_STYLES[key];
      var isActive = state.style === key;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.className = 'swatch-btn' + (isActive ? ' is-active' : '');
      btn.dataset.style = key;
      btn.setAttribute('aria-checked', String(isActive));
      btn.setAttribute('aria-label', meta.name + ' style');
      btn.innerHTML =
        '<span class="swatch-dot" style="background:' +
        meta.dot +
        '"></span>' +
        '<span class="swatch-label">' +
        escapeHtml(meta.name) +
        '</span>';

      btn.addEventListener('click', function () {
        setSpiceStyle(key);
      });
      container.appendChild(btn);
    });
  }

  function setSpiceStyle(nextStyle) {
    state.style = nextStyle;
    var heroImg = $('hero-dish-img');
    if (heroImg) heroImg.setAttribute('data-style', nextStyle);
    renderHeroSwatches();
    renderConfigurator();
  }

  // Showcase (Section 2)
  function initShowcase() {
    var framesWrap = $('showcase-frames');
    var dotsWrap = $('showcase-dots');
    if (!framesWrap || !dotsWrap) return;

    framesWrap.innerHTML = '';
    dotsWrap.innerHTML = '';
    frameNodes = [];

    SHOWCASE_STAGES.forEach(function (stage, idx) {
      var fig = document.createElement('figure');
      fig.className = 'showcase-frame' + (idx === 0 ? ' is-active' : '');
      fig.dataset.index = String(idx);

      var img = document.createElement('img');
      img.src = stage.src;
      img.alt = stage.alt;
      img.className = 'showcase-img';
      img.dataset.fallback = stage.title;
      img.referrerPolicy = 'no-referrer';
      attachImageFallback(img);

      fig.appendChild(img);
      framesWrap.appendChild(fig);
      frameNodes.push(fig);

      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(idx === 0));
      dot.className = 'stage-dot' + (idx === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Scene ' + (idx + 1) + ': ' + stage.title);
      dot.addEventListener('click', function () {
        selectStage(idx, true);
      });
      dotsWrap.appendChild(dot);
    });

    syncShowcaseCaption(0);
  }

  function syncShowcaseCaption(idx) {
    var titleEl = $('caption-title');
    var subEl = $('caption-sub');
    var stage = SHOWCASE_STAGES[idx];
    if (titleEl && stage) titleEl.textContent = stage.title;
    if (subEl && stage) subEl.textContent = stage.sub;

    var dots = document.querySelectorAll('.stage-dot');
    for (var i = 0; i < dots.length; i++) {
      var active = i === idx;
      dots[i].classList.toggle('is-active', active);
      dots[i].setAttribute('aria-selected', String(active));
    }
  }

  function selectStage(idx, updateClips) {
    state.activeStage = idx;
    var caption = $('showcase-caption');
    if (caption) caption.classList.add('is-blurring');
    if (stageTimer !== null) window.clearTimeout(stageTimer);
    stageTimer = window.setTimeout(function () {
      stageTimer = null;
      syncShowcaseCaption(idx);
      if (caption) caption.classList.remove('is-blurring');
    }, 105);

    if (updateClips) {
      frameNodes.forEach(function (frame, i) {
        frame.style.clipPath =
          i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
      });
    }
  }

  // Interactive Split Comparison Slider (Section 3)
  function initComparisonSlider() {
    var wrap = $('comparison-wrap');
    var leftLayer = $('comparison-left');
    var handle = $('comparison-handle');
    var segSpit = $('seg-spit');
    var segBroast = $('seg-broast');
    if (!wrap || !leftLayer || !handle) return;

    function updateSplit(pct, animate) {
      var clamped = Math.max(0, Math.min(100, pct));
      state.splitPct = clamped;

      leftLayer.style.transition = animate
        ? 'clip-path 380ms var(--ease-out)'
        : 'none';
      leftLayer.style.clipPath = 'inset(0 ' + (100 - clamped) + '% 0 0)';

      handle.style.transition = animate
        ? 'left 380ms var(--ease-out)'
        : 'none';
      handle.style.left = 'clamp(22px, ' + clamped + '%, calc(100% - 22px))';
      handle.setAttribute('aria-valuenow', String(Math.round(clamped)));
      handle.classList.toggle('is-edge', clamped <= 2 || clamped >= 98);

      if (segSpit) {
        var isSpit = clamped >= 98;
        segSpit.classList.toggle('is-active', isSpit);
        segSpit.setAttribute('aria-selected', String(isSpit));
      }
      if (segBroast) {
        var isBroast = clamped <= 2;
        segBroast.classList.toggle('is-active', isBroast);
        segBroast.setAttribute('aria-selected', String(isBroast));
      }
    }

    wrap.addEventListener('pointerdown', function (e) {
      isDragging = true;
      wrap.setPointerCapture(e.pointerId);
      var rect = wrap.getBoundingClientRect();
      updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
    });

    wrap.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var rect = wrap.getBoundingClientRect();
      updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
    });

    function stopDrag() {
      isDragging = false;
    }

    wrap.addEventListener('pointerup', stopDrag);
    wrap.addEventListener('pointercancel', stopDrag);

    handle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') updateSplit(state.splitPct - 8, true);
      if (e.key === 'ArrowRight') updateSplit(state.splitPct + 8, true);
    });

    if (segSpit) {
      segSpit.addEventListener('click', function () {
        updateSplit(100, true);
      });
    }
    if (segBroast) {
      segBroast.addEventListener('click', function () {
        updateSplit(0, true);
      });
    }

    updateSplit(50, false);
  }

  // Menu Configurator (Section 5)
  function getActiveDish() {
    for (var i = 0; i < MENU_DISHES.length; i++) {
      if (MENU_DISHES[i].id === state.dishId) return MENU_DISHES[i];
    }
    return MENU_DISHES[0];
  }

  function renderConfigurator() {
    var categoryDishes = MENU_DISHES.filter(function (d) {
      return d.category === state.category;
    });
    var activeDish = getActiveDish();
    var safeIdx = Math.min(state.portionIdx, activeDish.portions.length - 1);
    var activePortion = activeDish.portions[safeIdx];
    var activeStyle = SPICE_STYLES[state.style];
    var unitPrice = activePortion.price + activeStyle.priceDelta;

    var dishImg = $('order-dish-img');
    if (dishImg) {
      dishImg.src = activeDish.image;
      dishImg.alt = activeDish.imageAlt;
      dishImg.dataset.fallback = activeDish.name;
      dishImg.setAttribute('data-style', state.style);
    }

    var dishFrame = $('order-dish-frame');
    if (dishFrame) {
      dishFrame.style.transform = 'scale(' + activePortion.scale + ')';
    }

    var titleEl = $('order-dish-title');
    if (titleEl) titleEl.textContent = activeDish.name;

    var priceEl = $('order-price');
    if (priceEl) priceEl.textContent = '₹' + unitPrice;

    var styleLabel = $('order-style-label');
    if (styleLabel) {
      styleLabel.textContent = 'Spice & Glaze — ' + activeStyle.note;
    }

    var specMarinade = $('spec-marinade');
    var specPrep = $('spec-preparation');
    var specPairing = $('spec-pairing');
    if (specMarinade) specMarinade.textContent = activeDish.specs.marinade;
    if (specPrep) specPrep.textContent = activeDish.specs.preparation;
    if (specPairing) specPairing.textContent = activeDish.specs.pairing;

    var addLabel = $('add-to-bag-label');
    if (addLabel) addLabel.textContent = 'Add to Order — ₹' + unitPrice;

    // Category tabs
    var tabsEl = $('category-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = '';
      MENU_CATEGORIES.forEach(function (cat) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        var isActive = state.category === cat.id;
        btn.setAttribute('aria-selected', String(isActive));
        btn.className = 'category-tab' + (isActive ? ' is-active' : '');
        btn.textContent = cat.label;
        btn.addEventListener('click', function () {
          state.category = cat.id;
          var first = MENU_DISHES.find(function (d) {
            return d.category === cat.id;
          });
          if (first) {
            state.dishId = first.id;
            state.portionIdx = 1;
          }
          renderConfigurator();
        });
        tabsEl.appendChild(btn);
      });
    }

    // Dish options
    var dishRow = $('order-dish-row');
    if (dishRow) {
      dishRow.innerHTML = '';
      categoryDishes.forEach(function (dish) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'pill-option' + (activeDish.id === dish.id ? ' is-active' : '');
        btn.textContent = dish.name;
        btn.addEventListener('click', function () {
          state.dishId = dish.id;
          state.portionIdx = 1;
          renderConfigurator();
        });
        dishRow.appendChild(btn);
      });
    }

    // Spice style options
    var styleRow = $('order-style-row');
    if (styleRow) {
      styleRow.innerHTML = '';
      Object.keys(SPICE_STYLES).forEach(function (key) {
        var meta = SPICE_STYLES[key];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'pill-option' + (state.style === key ? ' is-active' : '');
        btn.innerHTML =
          '<span class="dot" style="background:' +
          meta.dot +
          '"></span>' +
          escapeHtml(meta.name) +
          (meta.priceDelta > 0 ? ' (+₹' + meta.priceDelta + ')' : '');
        btn.addEventListener('click', function () {
          setSpiceStyle(key);
        });
        styleRow.appendChild(btn);
      });
    }

    // Portion options
    var sizeRow = $('order-size-row');
    if (sizeRow) {
      sizeRow.innerHTML = '';
      activeDish.portions.forEach(function (opt, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-option' + (safeIdx === idx ? ' is-active' : '');
        btn.textContent = opt.label;
        btn.addEventListener('click', function () {
          state.portionIdx = idx;
          renderConfigurator();
        });
        sizeRow.appendChild(btn);
      });
    }
  }

  // Order Bag & Slide-Over Drawer
  function setDrawerOpen(open) {
    state.drawerOpen = open;
    var backdrop = $('drawer-backdrop');
    var drawer = $('bag-drawer');
    if (backdrop) backdrop.hidden = !open;
    if (drawer) drawer.hidden = !open;
  }

  function addToOrder() {
    state.receipt = null;
    var dish = getActiveDish();
    var safeIdx = Math.min(state.portionIdx, dish.portions.length - 1);
    var portion = dish.portions[safeIdx];
    var unitPrice = portion.price + SPICE_STYLES[state.style].priceDelta;
    var key = dish.id + '-' + state.style + '-' + portion.label;

    var existing = state.bag.find(function (item) {
      return item.key === key;
    });
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        key: key,
        dishId: dish.id,
        dishName: dish.name,
        image: dish.image,
        style: state.style,
        portionLabel: portion.label,
        unitPrice: unitPrice,
        qty: 1,
      });
    }

    renderDrawer();
    setDrawerOpen(true);
  }

  function updateBagQty(idx, delta) {
    var item = state.bag[idx];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.bag.splice(idx, 1);
    }
    renderDrawer();
  }

  function placePickupOrder() {
    if (state.bag.length === 0) return;
    var total = state.bag.reduce(function (sum, item) {
      return sum + item.unitPrice * item.qty;
    }, 0);
    var code = Math.floor(100 + Math.random() * 899);
    var now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    state.receipt = {
      ticketId: 'ABW-' + code,
      items: state.bag.slice(),
      total: total,
      placedAt: now,
    };
    state.bag = [];
    renderDrawer();
  }

  function renderDrawer() {
    var body = $('drawer-body');
    var footer = $('drawer-footer');
    var titleEl = $('drawer-title');
    var countEl = $('bag-count');
    var totalEl = $('drawer-total');

    var totalQty = state.bag.reduce(function (s, i) {
      return s + i.qty;
    }, 0);
    var totalPrice = state.bag.reduce(function (s, i) {
      return s + i.unitPrice * i.qty;
    }, 0);

    if (countEl) countEl.textContent = String(totalQty);
    if (totalEl) totalEl.textContent = '₹' + totalPrice;
    if (!body) return;

    if (state.receipt) {
      if (titleEl) titleEl.textContent = 'Pickup Confirmed';
      if (footer) footer.hidden = true;

      var linesHtml = state.receipt.items
        .map(function (item) {
          return (
            '<div class="receipt-line">' +
            '<span>' +
            item.qty +
            '× ' +
            escapeHtml(item.dishName) +
            ' (' +
            escapeHtml(item.portionLabel) +
            ', ' +
            escapeHtml(SPICE_STYLES[item.style].name) +
            ')</span>' +
            '<span class="receipt-line-price">₹' +
            item.unitPrice * item.qty +
            '</span>' +
            '</div>'
          );
        })
        .join('');

      body.innerHTML =
        '<div class="receipt-card" id="order-receipt">' +
        '<div>' +
        '<p class="receipt-meta">Ticket #' +
        escapeHtml(state.receipt.ticketId) +
        ' · Placed ' +
        escapeHtml(state.receipt.placedAt) +
        ' · Ready in ~15 mins</p>' +
        '<h3 class="receipt-heading">Order queued at the spit.</h3>' +
        '</div>' +
        '<p class="receipt-copy">Show ticket <strong>#' +
        escapeHtml(state.receipt.ticketId) +
        '</strong> at the counter when you arrive for fresh pickup.</p>' +
        '<div class="receipt-list">' +
        linesHtml +
        '<div class="receipt-line"><strong>Total at Pickup</strong><strong class="receipt-line-price">₹' +
        state.receipt.total +
        '</strong></div>' +
        '</div>' +
        '<div class="receipt-address"><strong>' +
        escapeHtml(BUSINESS_INFO.name) +
        '</strong>' +
        escapeHtml(BUSINESS_INFO.addressFull) +
        '</div>' +
        '<div class="receipt-actions">' +
        '<a href="' +
        BUSINESS_INFO.mapsUrl +
        '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-full">Get Directions on Google Maps</a>' +
        '<button type="button" class="btn btn-ghost btn-full" id="start-new-order-btn">Start New Order</button>' +
        '</div>' +
        '</div>';

      var newOrderBtn = $('start-new-order-btn');
      if (newOrderBtn) {
        newOrderBtn.addEventListener('click', function () {
          state.receipt = null;
          renderDrawer();
          setDrawerOpen(false);
        });
      }
      return;
    }

    if (titleEl) titleEl.textContent = 'Your Order';

    if (state.bag.length === 0) {
      if (footer) footer.hidden = true;
      body.innerHTML =
        '<div class="drawer-empty" id="drawer-empty">' +
        '<p>Your order bag is empty.</p>' +
        '<a href="#order" class="btn btn-primary btn-sm" id="drawer-empty-cta">Browse Menu</a>' +
        '</div>';
      var browseBtn = $('drawer-empty-cta');
      if (browseBtn) {
        browseBtn.addEventListener('click', function () {
          setDrawerOpen(false);
        });
      }
      return;
    }

    if (footer) footer.hidden = false;
    body.innerHTML = '';

    var itemsWrap = document.createElement('div');
    itemsWrap.className = 'drawer-items';
    itemsWrap.id = 'drawer-items';

    state.bag.forEach(function (item, idx) {
      var row = document.createElement('div');
      row.className = 'bag-item';

      var thumb = document.createElement('img');
      thumb.src = item.image;
      thumb.alt = item.dishName;
      thumb.className = 'bag-item-thumb';
      thumb.setAttribute('data-style', item.style);
      thumb.dataset.fallback = item.dishName;
      thumb.referrerPolicy = 'no-referrer';
      attachImageFallback(thumb);

      var info = document.createElement('div');
      info.className = 'bag-item-info';
      info.innerHTML =
        '<div class="bag-item-name">' +
        escapeHtml(item.dishName) +
        '</div>' +
        '<div class="bag-item-meta">' +
        escapeHtml(SPICE_STYLES[item.style].name) +
        ' · ' +
        escapeHtml(item.portionLabel) +
        ' (₹' +
        item.unitPrice +
        ')</div>';

      var qtyRow = document.createElement('div');
      qtyRow.className = 'bag-qty-row';

      var decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'qty-btn';
      decBtn.setAttribute('aria-label', 'Decrease quantity');
      decBtn.textContent = '-';
      decBtn.addEventListener('click', function () {
        updateBagQty(idx, -1);
      });

      var qtyVal = document.createElement('span');
      qtyVal.className = 'bag-qty';
      qtyVal.textContent = String(item.qty);

      var incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'qty-btn';
      incBtn.setAttribute('aria-label', 'Increase quantity');
      incBtn.textContent = '+';
      incBtn.addEventListener('click', function () {
        updateBagQty(idx, 1);
      });

      qtyRow.appendChild(decBtn);
      qtyRow.appendChild(qtyVal);
      qtyRow.appendChild(incBtn);
      info.appendChild(qtyRow);

      row.appendChild(thumb);
      row.appendChild(info);
      itemsWrap.appendChild(row);
    });

    body.appendChild(itemsWrap);
  }

  function initDrawerControls() {
    var bagTrigger = $('bag-trigger');
    var drawerClose = $('drawer-close');
    var backdrop = $('drawer-backdrop');
    var addBtn = $('add-to-bag-btn');
    var checkoutBtn = $('checkout-btn');

    if (bagTrigger) {
      bagTrigger.addEventListener('click', function () {
        setDrawerOpen(true);
      });
    }
    if (drawerClose) {
      drawerClose.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    }
    if (addBtn) {
      addBtn.addEventListener('click', addToOrder);
    }
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', placePickupOrder);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.drawerOpen) {
        setDrawerOpen(false);
      }
    });
  }

  // Hero 3D Pointer Spring Tilt, Lenis Smooth Scroll & GSAP ScrollTrigger
  function initMotion() {
    var prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    AlBaik.initHeroCanvas($('hero-gl-canvas'));
    AlBaik.initSpecsCanvas($('specs-gl-canvas'));

    if (prefersReduced) return;

    // 3D Spring Tilt on Hero Dish
    var heroStage = $('hero-stage');
    var tiltWrap = $('dish-tilt-wrap');
    var shadowEl = $('dish-shadow');

    if (heroStage && tiltWrap) {
      var targetRotX = 0;
      var targetRotY = 0;
      var curRotX = 0;
      var curRotY = 0;
      var velX = 0;
      var velY = 0;

      heroStage.addEventListener('pointermove', function (e) {
        var rect = heroStage.getBoundingClientRect();
        var nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        var ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        targetRotY = nx * 14;
        targetRotX = -ny * 10;
      });

      heroStage.addEventListener('pointerleave', function () {
        targetRotX = 0;
        targetRotY = 0;
      });

      (function animateTilt() {
        var ax = (targetRotX - curRotX) * 0.08;
        var ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;

        tiltWrap.style.transform =
          'rotateX(' +
          curRotX.toFixed(2) +
          'deg) rotateY(' +
          curRotY.toFixed(2) +
          'deg)';

        if (shadowEl) {
          shadowEl.style.transform =
            'translateX(' +
            (-curRotY * 1.4).toFixed(1) +
            'px) scale(' +
            (1 - Math.abs(curRotX) * 0.01).toFixed(3) +
            ')';
        }
        requestAnimationFrame(animateTilt);
      })();
    }

    // Optional GSAP + ScrollTrigger + Lenis choreography
    if (global.gsap && global.ScrollTrigger) {
      global.gsap.registerPlugin(global.ScrollTrigger);

      if (global.Lenis) {
        var lenis = new global.Lenis({
          duration: 1.05,
          easing: function (t) {
            return Math.min(1, 1.001 - Math.pow(2, -10 * t));
          },
          smoothWheel: true,
        });
        lenis.on('scroll', global.ScrollTrigger.update);
        global.gsap.ticker.add(function (time) {
          lenis.raf(time * 1000);
        });
        global.gsap.ticker.lagSmoothing(0);
      }

      var showcaseEl = $('showcase');
      if (showcaseEl && frameNodes.length === 4) {
        var tl = global.gsap.timeline({
          scrollTrigger: {
            trigger: showcaseEl,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: function (self) {
              var t = self.progress * 3.5;
              var nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== state.activeStage) {
                selectStage(nextIdx, false);
              }
            },
          },
        });

        var wipeStarts = [0.25, 1.3, 2.35];
        frameNodes.forEach(function (frame, i) {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      var bentoGrid = $('bento-grid');
      if (bentoGrid) {
        global.gsap.from('.reveal-tile', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGrid,
            start: 'top 82%',
            once: true,
          },
        });
      }
    }
  }

  // Boot application
  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initImageFallbacks();
    renderHeroSwatches();
    initShowcase();
    initComparisonSlider();
    renderConfigurator();
    renderDrawer();
    initDrawerControls();
    initMotion();
  });
})(window);
