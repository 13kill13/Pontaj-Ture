/* Oracol Flow — intrare clară, context de lună și acțiuni legate de funcțiile existente. */
(() => {
  'use strict';
  if(document.getElementById('oc-universe-root'))return;

  const $ = id => document.getElementById(id);
  const views = {
    calendar: {
      label: 'ACUM',
      title: 'Timpul tău, în clar.',
      description: 'Vezi pontajul lunii, zilele libere și următoarea tură. Apasă o zi pentru detalii.'
    },
    program: {
      label: 'PLAN',
      title: 'Așază ce urmează.',
      description: 'Construiește rotații, planifică absențe și verifică schimbările înainte să le aplici.'
    },
    calcule: {
      label: 'REZULTATE',
      title: 'Înțelege ce rezultă.',
      description: 'Ore, sold, sporuri și estimări legate de calendarul pe care îl folosești.'
    },
    resurse: {
      label: 'BIBLIOTECĂ',
      title: 'Găsește explicația potrivită.',
      description: 'Ghiduri și referințe grupate după subiect, cu instrumentele la îndemână când ai nevoie.'
    },
    operativ: {
      label: 'OPERATIV',
      title: 'Lucrează cu pași clari.',
      description: 'Procedurile, actele și verificările au un spațiu dedicat și legături către context.'
    }
  };

  function mount() {
    const intro = $('oracol-intro') || document.querySelector('.oracol-intro');
    if (!intro || intro.dataset.flowMounted === 'true') return;
    intro.dataset.flowMounted = 'true';
    intro.classList.add('of-hero');
    intro.innerHTML = `
      <div class="of-hero-copy">
        <div class="of-systemline">
          <span class="of-orbit-mark" aria-hidden="true"><i></i><b></b></span>
          <span>ORACOL</span><span class="of-system-slash">/</span>
          <span id="of-section-label">ACUM</span>
          <span class="of-system-spacer"></span>
          <span class="of-live"><i aria-hidden="true"></i> PLAN ACTIV</span>
        </div>
        <div class="of-date" id="oracol-live-date"></div>
        <h1 id="oracol-page-title">Timpul tău, în clar.</h1>
        <p id="oracol-page-description">Vezi pontajul lunii, zilele libere și următoarea tură. Apasă o zi pentru detalii.</p>
        <div class="of-actions">
          <button type="button" class="of-action of-action-primary" data-of-action="mark">
            <span class="of-action-symbol" aria-hidden="true">＋</span>
            <span>Marchează o tură</span>
            <span class="of-action-arrow" aria-hidden="true">↗</span>
          </button>
          <button type="button" class="of-action of-action-secondary" data-of-action="ask">
            <span class="of-spark" aria-hidden="true">✦</span>
            <span>Întreabă Oracol</span>
          </button>
        </div>
      </div>
      <aside class="of-context" aria-label="Rezumatul calendarului activ">
        <div class="of-context-head">
          <span class="of-context-kicker">REPERE ACTIVE</span>
          <span class="of-context-signal"><i aria-hidden="true"></i> LOCAL</span>
        </div>
        <div class="of-context-period" id="of-period">Luna activă</div>
        <div class="of-context-calendar" id="of-calendar">Calendarul activ</div>
        <div class="of-context-stats">
          <div class="of-stat">
            <span>ZILE MARCATE</span>
            <strong id="of-days">0</strong>
          </div>
          <div class="of-stat">
            <span>ORE ÎNREGISTRATE</span>
            <strong><span id="of-hours">0</span><small> h</small></strong>
          </div>
        </div>
        <div class="of-next">
          <span>URMĂTOAREA ZI PLANIFICATĂ</span>
          <strong id="of-next">Nicio tură viitoare</strong>
        </div>
        <div class="of-context-foot"><span class="of-context-pulse" aria-hidden="true"></span> Datele rămân legate de calendarul selectat</div>
        <div class="of-orbit" aria-hidden="true"><i></i><b></b><em></em></div>
      </aside>`;
    document.querySelectorAll('#nav-track [data-view]').forEach(link => {
      link.setAttribute('aria-label', (views[link.dataset.view] || views.calendar).label);
    });
    sync();
  }

  function activeView() {
    return views[document.body.dataset.activeView] ? document.body.dataset.activeView : 'calendar';
  }

  function syncView() {
    const view = activeView();
    const meta = views[view];
    const label = $('of-section-label');
    const title = $('oracol-page-title');
    const description = $('oracol-page-description');
    if (label) label.textContent = meta.label;
    if (title) title.textContent = meta.title;
    if (description) description.textContent = meta.description;
    const nav = $('nav-track');
    if (nav) {
      nav.querySelectorAll('[data-view]').forEach(link => {
        const name = link.dataset.view;
        const text = link.querySelector('span:not(.nav-ico)');
        if (text) text.textContent = (views[name] || views.calendar).label === 'ACUM' ? 'Acum' :
          (views[name] || views.calendar).label === 'BIBLIOTECĂ' ? 'Bibliotecă' :
          (views[name] || views.calendar).label.charAt(0) + (views[name] || views.calendar).label.slice(1).toLowerCase();
        const icons = {calendar:'◷',program:'↗',calcule:'∿',resurse:'⌕',operativ:'⬡'};
        const icon = link.querySelector('.nav-ico');
        if (icon) icon.textContent = icons[name] || '◷';
      });
    }
  }

  function assignmentIds(c, year, month, day) {
    const assignments = c && c.assignments || {};
    const dateKey = typeof key === 'function' ? key(year, month, day) : (year + '-' + (month + 1) + '-' + day);
    const raw = assignments[dateKey];
    return Array.isArray(raw) ? raw : (raw == null || raw === '' ? [] : [raw]);
  }

  function nextPlanned(c) {
    if (!c || !Number.isFinite(Number(c.year)) || !Number.isFinite(Number(c.month))) return 'Nicio tură viitoare';
    const y = Number(c.year), m = Number(c.month);
    const dim = typeof daysInMonth === 'function' ? daysInMonth(y, m) : new Date(y, m + 1, 0).getDate();
    const today = new Date();
    const first = new Date(y, m, 1);
    const monthStart = new Date(first.getFullYear(), first.getMonth(), first.getDate());
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (monthStart < todayStart && (y !== today.getFullYear() || m !== today.getMonth())) return 'Nicio tură viitoare în luna aceasta';
    const startDay = y === today.getFullYear() && m === today.getMonth() ? today.getDate() : 1;
    for (let d = startDay; d <= dim; d++) {
      const ids = assignmentIds(c, y, m, d);
      if (!ids.length) continue;
      const date = new Date(y, m, d);
      const dayLabel = new Intl.DateTimeFormat('ro-RO', {weekday:'short', day:'numeric', month:'short'}).format(date);
      const codes = ids.map(item => {
        const id = typeof item === 'string' ? item : (item && (item.typeId || item.type || item.id));
        const type = id && typeof typeById === 'function' ? typeById(c, id) : null;
        return type && (type.code || type.name);
      }).filter(Boolean).slice(0, 2);
      return dayLabel + (codes.length ? ' · ' + codes.join(' / ') : '');
    }
    return 'Nicio tură viitoare în luna aceasta';
  }

  function syncSummary() {
    const period = $('of-period');
    const calendar = $('of-calendar');
    const days = $('of-days');
    const hours = $('of-hours');
    const next = $('of-next');
    if (!period || typeof cal !== 'function') return;
    try {
      const c = cal();
      const y = Number(c.year), m = Number(c.month);
      period.textContent = new Intl.DateTimeFormat('ro-RO', {month:'long', year:'numeric'}).format(new Date(y, m, 1));
      calendar.textContent = String(c.name || c.profession || 'Calendar activ');
      let marked = 0;
      const count = typeof daysInMonth === 'function' ? daysInMonth(y, m) : new Date(y, m + 1, 0).getDate();
      for (let d = 1; d <= count; d++) if (assignmentIds(c, y, m, d).length) marked++;
      if (days) days.textContent = String(marked);
      const month = typeof computeMonth === 'function' ? computeMonth() : null;
      const value = Number(month && (month.worked ?? month.total)) || 0;
      if (hours) hours.textContent = value.toLocaleString('ro-RO', {maximumFractionDigits:1});
      if (next) next.textContent = nextPlanned(c);
    } catch (error) {
      if (period) period.textContent = 'Calendarul activ';
      if (calendar) calendar.textContent = 'Rezumatul va apărea după încărcare';
      if (days) days.textContent = '—';
      if (hours) hours.textContent = '—';
      if (next) next.textContent = 'Deschide calendarul pentru detalii';
    }
  }

  function syncDate() {
    const date = $('oracol-live-date');
    if (date) date.textContent = new Intl.DateTimeFormat('ro-RO', {weekday:'long', day:'numeric', month:'long'}).format(new Date());
  }

  function sync() {
    syncView();
    syncDate();
    syncSummary();
  }

  function bindActions() {
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-of-action]');
      if (!button) return;
      if (button.dataset.ofAction === 'mark') {
        const paint = $('paint-fab');
        if (paint) paint.click();
        $('cal')?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'center'});
      }
      if (button.dataset.ofAction === 'ask') {
        const launcher = $('oracol-ai-launcher');
        if (launcher) launcher.click();
        else window.OracolAI?.open?.();
      }
    });
  }

  function init() {
    mount();
    sync();
    bindActions();
    const observer = new MutationObserver(() => window.requestAnimationFrame(syncSummary));
    const calendar = $('cal');
    if (calendar) observer.observe(calendar, {childList:true, subtree:true});
    const label = $('month-label');
    if (label) observer.observe(label, {childList:true, characterData:true, subtree:true});
    const navObserver = new MutationObserver(syncView);
    navObserver.observe(document.body, {attributes:true, attributeFilter:['data-active-view']});
    window.addEventListener('storage', () => window.requestAnimationFrame(syncSummary));
    window.OracolFlow = {refresh:sync, updateSummary:syncSummary};
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
