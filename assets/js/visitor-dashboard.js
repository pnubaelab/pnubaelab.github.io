(function () {
  const scriptEl =
    document.currentScript ||
    document.querySelector('script[data-feedpulse-site-id]');
  const root = document.querySelector('.fp-dashboard');
  const SITE_ID =
    (root && root.dataset.siteId) ||
    (scriptEl && scriptEl.dataset.feedpulseSiteId) ||
    '';
  const DOMAIN =
    (root && root.dataset.domain) ||
    (scriptEl && scriptEl.dataset.feedpulseDomain) ||
    location.hostname;
  const ORIGIN = 'https://feed-pulse.com';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  if (!SITE_ID) return;

  function trackVisit() {
    if (
      location.protocol === 'file:' ||
      /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(location.hostname)
    ) {
      return Promise.resolve();
    }

    let sessionId;
    try {
      sessionId = sessionStorage.getItem('_ltf_sid');
      if (!sessionId) {
        sessionId = Math.random().toString(36).slice(2, 14);
        sessionStorage.setItem('_ltf_sid', sessionId);
      }
    } catch (e) {
      sessionId = Math.random().toString(36).slice(2, 14);
    }

    return fetch(`${ORIGIN}/api/track/${SITE_ID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referrer: document.referrer || 'direct',
        landing_page: location.pathname || '/',
        title: (document.title || '').slice(0, 160),
        host: location.host,
        session_id: sessionId
      })
    }).catch(function () {});
  }

  function initDashboard() {
    if (!root) {
      trackVisit();
      return;
    }

    const stage = root.querySelector('.fp-globe__stage');
    const tooltipEl = root.querySelector('.fp-globe__tooltip');
    const onlineEl = root.querySelector('.fp-metric__online-value');
    const monthlyEl = root.querySelector('.fp-metric__monthly-value');
    const flagsListEl = root.querySelector('.fp-flags__list');
    const flagsCountEl = root.querySelector('.fp-flags__count');
    const trafficListEl = root.querySelector('.fp-traffic__list');
    const baseUrl = (root.dataset.baseurl || '').replace(/\/$/, '');

    if (!stage || typeof d3 === 'undefined' || !d3.geoOrthographic) {
      trackVisit();
      return;
    }

    const SIZE = 320;
    const PADDING = 10;

    // Initial rotation centered near Korea
    let rotation = [-128, -36, 0];
    let targetRotation = null;
    let isDragging = false;
    let isHoveringPin = false;
    let dragStart = null;
    let rotationStart = null;
    let landData = null;
    let visitorPins = [];
    let rafId = null;
    let lastTime = 0;

    const projection = d3
      .geoOrthographic()
      .rotate(rotation)
      .fitExtent(
        [
          [PADDING, PADDING],
          [SIZE - PADDING, SIZE - PADDING]
        ],
        { type: 'Sphere' }
      )
      .clipAngle(90);

    const pathGen = d3.geoPath(projection);
    const graticule = d3.geoGraticule10();

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Interactive 3D visitor globe');
    svg.classList.add('fp-globe__svg');

    function createSvgEl(tag, attrs, parent) {
      const el = document.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          el.setAttribute(k, attrs[k]);
        });
      }
      if (parent) parent.appendChild(el);
      return el;
    }

    const spherePath = createSvgEl(
      'path',
      { class: 'fp-globe__ocean', fill: 'none', 'stroke-width': '1.25' },
      svg
    );
    const graticulePath = createSvgEl(
      'path',
      { class: 'fp-globe__graticule', fill: 'none', 'stroke-width': '0.55' },
      svg
    );
    const landPath = createSvgEl(
      'path',
      { class: 'fp-globe__land', stroke: 'none' },
      svg
    );
    const pinsGroup = createSvgEl('g', { class: 'fp-globe__pins' }, svg);

    stage.appendChild(svg);

    function showTooltip(pin, clientX, clientY) {
      if (!tooltipEl) return;
      const flag = pin.flag ? `${pin.flag} ` : '';
      const unit = pin.count === 1 ? 'visit' : 'visits';
      tooltipEl.textContent = `${flag}${pin.name}: ${pin.count.toLocaleString()} ${unit}`;
      tooltipEl.hidden = false;

      const stageRect = stage.getBoundingClientRect();
      const x = clientX - stageRect.left;
      const y = clientY - stageRect.top;
      tooltipEl.style.left = `${x}px`;
      tooltipEl.style.top = `${Math.max(14, y - 12)}px`;
    }

    function hideTooltip() {
      if (tooltipEl) tooltipEl.hidden = true;
    }

    function rebuildPinNodes() {
      pinsGroup.replaceChildren();
      visitorPins.forEach(function (pin) {
        const g = createSvgEl('g', { class: 'fp-globe__pin' }, pinsGroup);
        const halo = createSvgEl(
          'circle',
          {
            class: 'fp-globe__pin-halo',
            r: (pin.radius * 2.2).toFixed(2)
          },
          g
        );
        const dot = createSvgEl(
          'circle',
          {
            class: 'fp-globe__pin-dot',
            r: pin.radius.toFixed(2),
            tabindex: '0',
            'aria-label': `${pin.name}: ${pin.count.toLocaleString()} ${
              pin.count === 1 ? 'visit' : 'visits'
            }`
          },
          g
        );

        g.addEventListener('pointerenter', function (ev) {
          isHoveringPin = true;
          showTooltip(pin, ev.clientX, ev.clientY);
        });
        g.addEventListener('pointermove', function (ev) {
          showTooltip(pin, ev.clientX, ev.clientY);
        });
        g.addEventListener('pointerleave', function () {
          isHoveringPin = false;
          hideTooltip();
        });
        dot.addEventListener('focus', function () {
          isHoveringPin = true;
          const rect = dot.getBoundingClientRect();
          showTooltip(pin, rect.left + rect.width / 2, rect.top);
        });
        dot.addEventListener('blur', function () {
          isHoveringPin = false;
          hideTooltip();
        });

        pin.el = g;
        pin.halo = halo;
        pin.dot = dot;
      });
    }

    function render() {
      projection.rotate(rotation);
      spherePath.setAttribute('d', pathGen({ type: 'Sphere' }) || '');
      graticulePath.setAttribute('d', pathGen(graticule) || '');
      if (landData) {
        landPath.setAttribute('d', pathGen(landData) || '');
      }

      const center = [-rotation[0], -rotation[1]];
      const halfPi = Math.PI / 2;

      visitorPins.forEach(function (pin) {
        if (!pin.el) return;
        const dist = d3.geoDistance([pin.lon, pin.lat], center);
        if (dist >= halfPi - 0.04) {
          pin.el.style.display = 'none';
          return;
        }
        const xy = projection([pin.lon, pin.lat]);
        if (!xy) {
          pin.el.style.display = 'none';
          return;
        }
        pin.el.style.display = '';
        const edgeFactor = Math.max(0.28, Math.min(1, (halfPi - dist) / 0.35));
        pin.el.style.opacity = edgeFactor.toFixed(2);
        pin.el.setAttribute(
          'transform',
          `translate(${xy[0].toFixed(2)},${xy[1].toFixed(2)})`
        );
      });
    }

    // The globe only turns while it is on screen.
    let onScreen = true;

    function animate(ts) {
      if (!onScreen) {
        rafId = null;
        lastTime = 0;
        return;
      }
      if (!lastTime) lastTime = ts;
      const dt = Math.min(50, ts - lastTime);
      lastTime = ts;

      if (targetRotation) {
        const dLon = ((targetRotation[0] - rotation[0] + 540) % 360) - 180;
        const dLat = targetRotation[1] - rotation[1];
        rotation[0] += dLon * 0.12;
        rotation[1] += dLat * 0.12;
        if (Math.abs(dLon) < 0.25 && Math.abs(dLat) < 0.25) {
          rotation[0] = targetRotation[0];
          rotation[1] = targetRotation[1];
          targetRotation = null;
        }
        render();
      } else if (!isDragging && !isHoveringPin) {
        rotation[0] = (rotation[0] + dt * 0.006) % 360;
        render();
      }

      rafId = requestAnimationFrame(animate);
    }

    function focusCountry(lon, lat) {
      targetRotation = [-lon, Math.max(-60, Math.min(60, -lat)), 0];
    }

    svg.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      isDragging = true;
      targetRotation = null;
      dragStart = [ev.clientX, ev.clientY];
      rotationStart = [rotation[0], rotation[1]];
      svg.classList.add('is-dragging');
      if (svg.setPointerCapture) {
        try {
          svg.setPointerCapture(ev.pointerId);
        } catch (e) {}
      }
    });

    svg.addEventListener('pointermove', function (ev) {
      if (!isDragging || !dragStart) return;
      const dx = ev.clientX - dragStart[0];
      const dy = ev.clientY - dragStart[1];
      const sensitivity = 0.45;
      rotation[0] = rotationStart[0] + dx * sensitivity;
      rotation[1] = Math.max(
        -70,
        Math.min(70, rotationStart[1] - dy * sensitivity)
      );
      render();
    });

    function endDrag(ev) {
      if (!isDragging) return;
      isDragging = false;
      dragStart = null;
      svg.classList.remove('is-dragging');
      if (svg.releasePointerCapture && ev && ev.pointerId !== undefined) {
        try {
          svg.releasePointerCapture(ev.pointerId);
        } catch (e) {}
      }
    }

    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);

    function renderFlagCounter(pins) {
      if (!flagsListEl) return;
      flagsListEl.replaceChildren();
      if (flagsCountEl) {
        flagsCountEl.textContent = `${pins.length} ${
          pins.length === 1 ? 'country' : 'countries'
        }`;
      }

      if (!pins.length) {
        const empty = document.createElement('div');
        empty.className = 'fp-panel__empty';
        empty.textContent = 'Waiting for first visitors…';
        flagsListEl.appendChild(empty);
        return;
      }

      pins.slice(0, 8).forEach(function (pin) {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'fp-flag-row';
        row.title = `Focus ${pin.name} on globe`;

        const left = document.createElement('span');
        left.className = 'fp-flag-row__left';

        const flagSpan = document.createElement('span');
        flagSpan.className = 'fp-flag-row__flag';
        flagSpan.textContent = pin.flag || '🌐';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'fp-flag-row__name';
        nameSpan.textContent = pin.name;

        left.append(flagSpan, nameSpan);

        const countSpan = document.createElement('span');
        countSpan.className = 'fp-flag-row__count';
        countSpan.textContent = pin.count.toLocaleString();

        row.append(left, countSpan);
        row.addEventListener('click', function () {
          focusCountry(pin.lon, pin.lat);
        });
        flagsListEl.appendChild(row);
      });
    }

    function renderLiveTraffic(visits) {
      if (!trafficListEl) return;
      trafficListEl.replaceChildren();

      const validVisits = (Array.isArray(visits) ? visits : []).filter(
        function (v) {
          return v && !v.is_bot;
        }
      );

      if (!validVisits.length) {
        const empty = document.createElement('div');
        empty.className = 'fp-panel__empty';
        empty.textContent = 'No recent visits yet.';
        trafficListEl.appendChild(empty);
        return;
      }

      validVisits.slice(0, 6).forEach(function (v) {
        const item = document.createElement('div');
        item.className = 'fp-traffic-row';

        const flag = document.createElement('span');
        flag.className = 'fp-traffic-row__flag';
        flag.textContent = v.country_flag || '🌐';

        const body = document.createElement('div');
        body.className = 'fp-traffic-row__body';

        const top = document.createElement('div');
        top.className = 'fp-traffic-row__country';
        top.textContent = v.country_name || v.country_code || 'Visitor';

        const meta = document.createElement('div');
        meta.className = 'fp-traffic-row__meta';
        const page = v.landing_page || '/';
        meta.textContent = page.length > 26 ? `${page.slice(0, 25)}…` : page;
        meta.title = page;

        body.append(top, meta);

        const time = document.createElement('span');
        time.className = 'fp-traffic-row__time';
        time.textContent = v.relative_time || 'just now';

        item.append(flag, body, time);
        trafficListEl.appendChild(item);
      });
    }

    let centroidsCache = null;

    async function refreshStats() {
      try {
        const requests = [
          fetch(`${ORIGIN}/api/public/site/${DOMAIN}`, { cache: 'no-store' }),
          fetch(`${ORIGIN}/api/widget/traffic/${SITE_ID}`, {
            cache: 'no-store'
          })
        ];
        if (!centroidsCache) {
          requests.push(
            fetch(`${baseUrl}/assets/maps/visitor-country-centroids.json`)
          );
        }
        if (!landData) {
          requests.push(fetch(`${baseUrl}/assets/maps/world-land.geojson`));
        }

        const responses = await Promise.all(requests);
        let idx = 0;
        const statsRes = responses[idx++];
        const trafficRes = responses[idx++];
        const centroidsRes = !centroidsCache ? responses[idx++] : null;
        const landRes = !landData ? responses[idx++] : null;

        if (landRes && landRes.ok) {
          landData = await landRes.json();
        }
        if (centroidsRes && centroidsRes.ok) {
          centroidsCache = await centroidsRes.json();
        }

        if (statsRes && statsRes.ok && centroidsCache) {
          const stats = await statsRes.json();
          const countries = Array.isArray(stats.countries)
            ? stats.countries
            : [];

          visitorPins = countries
            .map(function (c) {
              const coords = centroidsCache[c.country_code];
              if (!coords) return null;
              const count = Number(c.count) || 0;
              return {
                code: c.country_code,
                name: c.country_name || c.country_code,
                flag: c.country_flag || '',
                count: count,
                lon: coords[0],
                lat: coords[1],
                radius: Math.min(8, 3.6 + Math.sqrt(count) * 0.7)
              };
            })
            .filter(Boolean)
            .sort(function (a, b) {
              return b.count - a.count;
            });

          rebuildPinNodes();
          renderFlagCounter(visitorPins);

          if (onlineEl) {
            onlineEl.textContent = (
              Number(stats.online_now) || 0
            ).toLocaleString();
          }
          if (monthlyEl) {
            monthlyEl.textContent = (
              Number(stats.total_visits) || 0
            ).toLocaleString();
          }
        }

        if (trafficRes && trafficRes.ok) {
          const traffic = await trafficRes.json();
          renderLiveTraffic(traffic.visits);
        }
      } catch (err) {
        if (flagsListEl && !flagsListEl.childElementCount) {
          flagsListEl.innerHTML =
            '<div class="fp-panel__empty">Temporarily unavailable</div>';
        }
        if (trafficListEl && !trafficListEl.childElementCount) {
          trafficListEl.innerHTML =
            '<div class="fp-panel__empty">Temporarily unavailable</div>';
        }
      }

      render();
    }

    render();
    rafId = requestAnimationFrame(animate);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        if (onScreen && rafId === null) rafId = requestAnimationFrame(animate);
      }).observe(svg);
    }
    trackVisit().finally(refreshStats);

    // Poll live stats & traffic every 30s while tab is visible
    setInterval(function () {
      if (document.visibilityState === 'visible') {
        refreshStats();
      }
    }, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard, { once: true });
  } else {
    initDashboard();
  }
})();
