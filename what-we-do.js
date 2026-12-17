/* What We Do | ZECO: page behaviour (state, menus, carousels, video). Mounted by js/runtime.js. */
(function () {
class Component extends ZECO.PageLogic {
  state = { w: null, open: null, scrolled: false, menuOpen: false, mAbout: false, mServices: false, rot: 0, dragging: false };
  svcs = [
    { hash: 'corporate', name: 'Corporate & Business Events' },
    { hash: 'conferences', name: 'Conferences & Learning Events' },
    { hash: 'networking', name: 'Networking & Community Events' },
    { hash: 'virtual', name: 'Virtual & Hybrid Events' }
  ];
  drag = null;
  cardW() {
    const w = this.state.w || 1200;
    const inner = Math.min(w, 1320) - 2 * Math.min(56, Math.max(20, w * 0.04));
    if (w < 960) return Math.min(200, inner / 3.2);
    const gap = Math.min(112, Math.max(64, w * 0.07));
    const col = (inner - gap) * 1.25 / 2.25;
    return Math.min(230, col / 3.1);
  }
  activeIdx(rot) { const r = rot == null ? this.state.rot : rot; return ((Math.round(-r / 90) % 4) + 4) % 4; }
  goTo = (i) => {
    const cur = this.state.rot; let t = -i * 90;
    while (t - cur > 180) t -= 360;
    while (t - cur < -180) t += 360;
    this.setState({ rot: t, dragging: false });
  };
  ringStep = (d) => this.setState(s => ({ rot: Math.round(s.rot / 90) * 90 - d * 90, dragging: false }));
  fromHash = () => {
    const h = (window.location.hash || '').slice(1);
    const i = this.svcs.findIndex(x => x.hash === h);
    if (i >= 0) this.goTo(i);
  };
  rootRef = ZECO.createRef();
  navRef = ZECO.createRef();
  hoverAt = 0;
  toggle = (k) => () => {
    if (this.state.open === k && Date.now() - this.hoverAt < 500) return;
    this.setState(p => ({ open: p.open === k ? null : k }));
  };
  videoRef = ZECO.createRef();
  componentDidMount() {
    this.onScroll = () => {
      const r = this.rootRef.current; if (!r) return;
      const sc = r.getBoundingClientRect().top < -12;
      if (sc !== this.state.scrolled) this.setState({ scrolled: sc });
    };
    window.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
    this.onKey = (e) => { if (e.key === 'Escape' && (this.state.open || this.state.menuOpen)) this.setState({ open: null, menuOpen: false }); };
    document.addEventListener('keydown', this.onKey);
    this.onDown = (e) => { if (this.state.open && this.navRef.current && !this.navRef.current.contains(e.target)) this.setState({ open: null }); };
    document.addEventListener('pointerdown', this.onDown);
    window.addEventListener('hashchange', this.fromHash);
    this.fromHash();
    const el = this.rootRef.current;
    if (!el) return;
    this.ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (w !== this.state.w) this.setState({ w });
    });
    this.ro.observe(el);
  }
  componentWillUnmount() { window.removeEventListener('scroll', this.onScroll, true); document.removeEventListener('keydown', this.onKey); document.removeEventListener('pointerdown', this.onDown); window.removeEventListener('hashchange', this.fromHash); this.ro && this.ro.disconnect(); }
  blob(style, dur, delay) {
    const motion = (this.props.motion ?? true) !== false;
    return ZECO.h('div', { style: Object.assign({ position: 'absolute', willChange: 'transform', animation: motion ? 'zdrift ' + dur + 's ease-in-out ' + delay + 's infinite alternate' : 'none' }, style) });
  }
  renderVals() {
    const s = this.state;
    const isMobile = s.w != null && s.w < 960;
    const glow = this.props.glow ?? 'Standard';
    const cw = this.cardW();
    const R = cw * 1.6;
    const act = this.activeIdx();
    const card = (i) => {
      const n = ((((i * 90 + s.rot) % 360) + 540) % 360) - 180;
      const rad = n * Math.PI / 180;
      const c = Math.cos(rad);
      const x = R * Math.sin(rad);
      const z = R * (c - 1);
      const k = (c + 1) / 2;
      return {
        t: 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(1) + 'px) rotateY(' + (n * 0.5).toFixed(1) + 'deg) scale(' + (1 + Math.pow(k, 6)).toFixed(3) + ')',
        o: (0.2 + 0.8 * Math.pow(k, 1.6)).toFixed(3),
        f: 'brightness(' + (0.45 + 0.55 * k).toFixed(3) + ')',
        side: i !== act,
        go: () => { if (this.drag && this.drag.moved) return; this.goTo(i); }
      };
    };
    return {
      cardW: Math.round(cw) + 'px',
      stageH: Math.round(cw * 3) + 'px',
      svcCols: isMobile ? 'minmax(0,1fr)' : 'minmax(0,1.25fr) minmax(0,1fr)',
      floorW: Math.round(cw * 2.9) + 'px',
      floorH: Math.round(cw * 0.42) + 'px',
      panelMinH: isMobile ? '0px' : '520px',
      ringTr: s.dragging ? 'none' : 'transform .8s cubic-bezier(.65,0,.35,1),opacity .8s ease,filter .8s ease',
      ringCursor: s.dragging ? 'grabbing' : 'grab',
      c0: card(0), c1: card(1), c2: card(2), c3: card(3),
      a0: act === 0, a1: act === 1, a2: act === 2, a3: act === 3,
      ringPrev: () => this.ringStep(-1),
      ringNext: () => this.ringStep(1),
      svcTabs: this.svcs.map((x, i) => ({
        num: '0' + (i + 1), name: x.name, on: i === act,
        line: i === act ? '#DA272F' : 'rgba(255,255,255,.14)',
        color: i === act ? '#fff' : '#AEAEAE',
        numColor: i === act ? '#fff' : '#AEAEAE',
        go: () => this.goTo(i)
      })),
      ringDown: (e) => {
        if (e.button != null && e.button !== 0) return;
        this.drag = { x: e.clientX, rot: this.state.rot, moved: false, id: e.pointerId, el: e.currentTarget };
      },
      ringMove: (e) => {
        const d = this.drag; if (!d) return;
        const dx = e.clientX - d.x;
        if (!d.moved) {
          if (Math.abs(dx) < 6) return;
          d.moved = true;
          try { d.el.setPointerCapture(d.id); } catch (err) {}
        }
        this.setState({ dragging: true, rot: d.rot + dx * (90 / (cw * 1.1)) });
      },
      ringUp: () => {
        const d = this.drag; if (!d) return;
        if (d.moved) {
          this.setState(st => ({ dragging: false, rot: Math.round(st.rot / 90) * 90 }));
          setTimeout(() => { this.drag = null; }, 0);
        } else { this.drag = null; }
      },
      rootRef: this.rootRef,
      videoRef: this.videoRef,
      navRef: this.navRef,
      hdrBg: s.menuOpen ? '#000' : s.scrolled ? 'rgba(0,0,0,.72)' : 'rgba(0,0,0,0)',
      hdrBlur: s.scrolled || s.menuOpen ? 'blur(16px)' : 'blur(0px)',
      hdrLine: s.scrolled || s.menuOpen ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,0)',
      aboutDeco: s.open === 'about' ? '#DA272F' : 'transparent',
      servicesDeco: s.open === 'services' ? '#DA272F' : 'transparent',
      aboutChev: s.open === 'about' ? 'translateY(2px) rotate(225deg)' : 'translateY(-2px) rotate(45deg)',
      servicesChev: s.open === 'services' ? 'translateY(2px) rotate(225deg)' : 'translateY(-2px) rotate(45deg)',
      menuLabel: s.menuOpen ? 'Close menu' : 'Open menu',
      blurMenu: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) this.setState({ open: null }); },
      isDesktop: !isMobile,
      isMobile,
      glowOpacity: glow === 'Subtle' ? 0.55 : glow === 'Vivid' ? 1 : 0.8,
      aboutOpen: s.open === 'about',
      servicesOpen: s.open === 'services',
      menuOpen: s.menuOpen,
      menuClosed: !s.menuOpen,
      mAbout: s.mAbout,
      mServices: s.mServices,
      mAboutSign: s.mAbout ? '−' : '+',
      mServicesSign: s.mServices ? '−' : '+',
      openAbout: () => { this.hoverAt = Date.now(); this.setState({ open: 'about' }); },
      openServices: () => { this.hoverAt = Date.now(); this.setState({ open: 'services' }); },
      closeMenus: () => this.setState({ open: null }),
      toggleAbout: this.toggle('about'),
      toggleServices: this.toggle('services'),
      toggleMenu: () => this.setState(p => ({ menuOpen: !p.menuOpen })),
      toggleMAbout: () => this.setState(p => ({ mAbout: !p.mAbout })),
      toggleMServices: () => this.setState(p => ({ mServices: !p.mServices })),
      goTop: (e) => { e.preventDefault(); this.setState({ open: null, menuOpen: false }); window.scrollTo({ top: 0, behavior: 'smooth' }); },
      noop: (e) => e.preventDefault(),
      closeAll: () => this.setState({ open: null, menuOpen: false }),
      heroGlow: ZECO.h(ZECO.Fragment, null,
        this.blob({ left: '-14%', top: '-30%', width: '60%', height: '110%', background: 'radial-gradient(closest-side,rgba(218,39,47,.2),rgba(58,58,58,.25) 55%,rgba(0,0,0,0))', filter: 'blur(90px)' }, 28, 0),
        this.blob({ right: '-12%', bottom: '-40%', width: '55%', height: '100%', background: 'radial-gradient(closest-side,rgba(218,39,47,.14),rgba(0,0,0,0))', filter: 'blur(90px)' }, 34, -12)
      ),
      ctaGlow: ZECO.h(ZECO.Fragment, null,
        this.blob({ left: '-12%', top: '-60%', width: '55%', height: '200%', background: 'radial-gradient(closest-side,rgba(218,39,47,.3),rgba(0,0,0,0))', filter: 'blur(70px)' }, 24, 0),
        this.blob({ right: '-10%', bottom: '-70%', width: '45%', height: '180%', background: 'radial-gradient(closest-side,rgba(218,39,47,.18),rgba(0,0,0,0))', filter: 'blur(70px)' }, 30, -10)
      )
    };
  }
}
ZECO.mount(Component);
})();
