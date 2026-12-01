import { T as x, s as u, c as w, r as b, w as v, l, f as y } from "./base-GF4YC-ia.js";
import { css as k, html as m } from "lit";
const f = class f extends x {
  constructor() {
    super(...arguments), this.section = "testimonials", this.channels = [];
  }
  startMotion() {
    var r, a;
    (r = this.stop) == null || r.call(this), (a = this.resizeRows) == null || a.disconnect(), this.channels.forEach((e) => e.destroy()), this.channels = [];
    const i = [];
    this.renderRoot.querySelectorAll(".track").forEach((e, n) => {
      const p = e.parentElement;
      let t = 0;
      const s = () => {
        const o = Math.max(0, e.scrollWidth - p.clientWidth), g = getComputedStyle(e.firstElementChild).direction === "rtl", c = !!n !== g ? 1 - t : t, h = -o * c;
        e.style.transform = `translateX(${h}px)`;
      };
      i.push(s), this.channels.push(w(0, (o) => {
        t = o, s();
      }, 160, 60));
    }), this.resizeRows = new ResizeObserver(() => {
      i.forEach((e) => e()), b();
    }), this.renderRoot.querySelectorAll(".viewport,.track").forEach((e) => this.resizeRows.observe(e)), this.stop = v(this, () => {
      let e = 0, n = innerHeight;
      for (let t = this.parentElement; t && t !== document.body; t = t.parentElement) {
        if (!/(auto|scroll|hidden|clip)/.test(getComputedStyle(t).overflowY)) continue;
        const o = t.getBoundingClientRect().top + t.clientTop;
        e = Math.max(e, o), n = Math.min(n, o + t.clientHeight);
      }
      const p = Math.max(1, n - e);
      this.renderRoot.querySelectorAll(".viewport").forEach((t, s) => {
        var h;
        const o = t.getBoundingClientRect(), g = o.height < p ? (n - o.bottom) / (p - o.height) : (n - o.top) / (p + o.height), c = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.max(0, Math.min(1, g));
        (h = this.channels[s]) == null || h.set(c), s || (this.dataset.motionProgress = c.toFixed(3));
      });
    });
  }
  disconnectedCallback() {
    var i, r;
    (i = this.stop) == null || i.call(this), (r = this.resizeRows) == null || r.disconnect(), this.channels.forEach((a) => a.destroy()), super.disconnectedCallback();
  }
  render() {
    const i = this.settings, r = Math.ceil(i.items.length * 4 / 7);
    return m`<section class="section" aria-label=${l(i.eyebrow)}><header class="heading"><p class="eyebrow">${l(i.eyebrow)}</p><h2>${l(i.title)}</h2></header><div class="rows">${[i.items.slice(0, r), i.items.slice(r)].filter((a) => a.length).map((a, e) => m`<div class="viewport ${e ? "reverse" : ""}"><div class="track"><div style="display:flex;gap:24px" dir=${y() === "ar" ? "rtl" : "ltr"}>${a.map((n) => m`<figure class="quote" dir="auto"><svg class="quote-icon" aria-hidden="true" viewBox="0 0 20 14"><path d="M1.429 14H5.714L8.571 8.4V0H0V8.4H4.286ZM12.857 14H17.143L20 8.4V0H11.429V8.4H15.714Z" fill="currentColor"/></svg><blockquote>${l(n.quote)}</blockquote><figcaption>— ${l(n.author)}</figcaption></figure>`)}</div></div></div>`)}</div><p class="caption mono">${l(i.caption)}</p></section>`;
  }
};
f.styles = [u, k`
    .section{position:relative;padding-block:180px 160px;overflow:hidden}.heading{max-width:516px;margin:auto;text-align:center}.eyebrow{font-family:'TW Instrument',serif;font-size:20px;line-height:24px;letter-spacing:-.02em;margin-bottom:4px;color:#bfbfbf}h2{font-size:48px;letter-spacing:-.06em;line-height:1;font-weight:500}.rows{margin-block:32px;position:relative;height:568px}.viewport{position:absolute;top:33px;inset-inline:0;height:240px;overflow:hidden;direction:ltr;mask-image:linear-gradient(to right,transparent,#000 6%,#000 94%,transparent)}.track{display:flex;width:max-content;gap:24px;will-change:transform}.viewport.reverse{top:297px;display:flex;justify-content:flex-end}.reverse .track{margin-right:-27px}.quote{width:409px;height:240px;border:1px solid #ffffff20;border-radius:2px;padding:40px;display:flex;flex-direction:column;background:#000}.quote-icon{display:block;width:20px;height:14px;flex:none;margin-bottom:28px;color:var(--tw-accent)}.quote blockquote{font-family:'TW Roboto Mono',monospace;font-size:18px;letter-spacing:-.02em;line-height:1.4;color:#bfbfbf}.quote figcaption{font-family:'TW Instrument',serif;font-size:20px;line-height:24px;letter-spacing:-.02em;color:#bfbfbf;margin-top:32px}.caption{text-align:end;padding-inline:56px;color:#bbb;font-family:'TW Roboto Mono',monospace;font-size:14px}
    @media(max-width:809px){.section{padding-block:180px 168px}.heading{padding-inline:20px;max-width:390px}h2{font-size:32px}.caption{padding-inline:20px}}
    :host{container-type:inline-size}
    .rows{height:auto;display:grid;gap:24px;padding-block:33px 31px}
    .viewport,.viewport.reverse{position:relative;top:auto;display:block;height:auto;min-height:240px}
    .reverse .track{margin-right:0;margin-left:auto}:host([dir=rtl]) .track{margin-left:auto}:host([dir=rtl]) .reverse .track{margin-left:0}
    .quote{width:min(409px,calc(100cqw - 40px));height:auto;min-height:240px;flex:none;text-align:start;overflow-wrap:anywhere}
    @media(prefers-reduced-motion:reduce){
      .section{padding-block:64px}.rows{height:auto;padding-inline:20px;max-width:1200px;margin-inline:auto;display:grid;gap:24px}
      .viewport,.viewport.reverse{position:static;display:block;height:auto;overflow:visible;mask-image:none}
      .track,.reverse .track{width:100%;margin:0;transform:none!important}
      .track>div{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))}
      .quote{width:100%;height:auto;min-height:220px}.quote blockquote{overflow-wrap:anywhere}
    }
    @media(prefers-reduced-motion:reduce) and (max-width:809px){.track>div{grid-template-columns:1fr}.quote{padding:28px}}
  `];
let d = f;
typeof d < "u" && d.registerSallaComponent("salla-tarwadah-testimonials");
export {
  d as default
};
