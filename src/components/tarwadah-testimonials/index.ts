import { localizedString, language } from '../../shared/locale';
import { css, html } from 'lit';
import { TarwadahElement, sharedStyles } from '../../shared/base';
import { watchScene, springChannel, refreshScenes } from '../../shared/motion';
export default class TarwadahTestimonials extends TarwadahElement {
  protected section='testimonials' as const;
  private stop?:()=>void;
  private channels:Array<ReturnType<typeof springChannel>>=[];
  private resizeRows?:ResizeObserver;
  static styles=[sharedStyles,css`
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
  protected startMotion(){
    this.stop?.();this.resizeRows?.disconnect();this.channels.forEach(c=>c.destroy());this.channels=[];
    const writes:Array<()=>void>=[];
    this.renderRoot.querySelectorAll<HTMLElement>('.track').forEach((track,i)=>{
      const viewport=track.parentElement!;let progress=0;
      const write=()=>{
        const travel=Math.max(0,track.scrollWidth-viewport.clientWidth);
        const rtl=getComputedStyle(track.firstElementChild!).direction==='rtl';
        const fraction=(Boolean(i)!==rtl)?1-progress:progress;
        const x=-travel*fraction;
        track.style.transform=`translateX(${x}px)`;
      };
      writes.push(write);this.channels.push(springChannel(0,p=>{progress=p;write();},160,60));
    });
    this.resizeRows=new ResizeObserver(()=>{writes.forEach(write=>write());refreshScenes();});
    this.renderRoot.querySelectorAll('.viewport,.track').forEach(row=>this.resizeRows!.observe(row));
    this.stop=watchScene(this,()=>{
      let top=0,bottom=innerHeight;
      for(let parent=this.parentElement;parent&&parent!==document.body;parent=parent.parentElement){
        if(!/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowY))continue;
        const rect=parent.getBoundingClientRect();const edge=rect.top+parent.clientTop;
        top=Math.max(top,edge);bottom=Math.min(bottom,edge+parent.clientHeight);
      }
      const height=Math.max(1,bottom-top);
      this.renderRoot.querySelectorAll<HTMLElement>('.viewport').forEach((row,i)=>{
        const box=row.getBoundingClientRect();
        // Keep the first and last cards in place while the row enters/leaves.
        // Scrub only through the interval in which the whole row is visible.
        const travel=box.height<height?(bottom-box.bottom)/(height-box.height):(bottom-box.top)/(height+box.height);
        const p=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(0,Math.min(1,travel));
        this.channels[i]?.set(p);if(!i)this.dataset.motionProgress=p.toFixed(3);
      });
    });
  }
  disconnectedCallback(){this.stop?.();this.resizeRows?.disconnect();this.channels.forEach(c=>c.destroy());super.disconnectedCallback();}
  render(){const s=this.settings;const middle=Math.ceil(s.items.length * 4/7);return html`<section class="section" aria-label=${localizedString(s.eyebrow)}><header class="heading"><p class="eyebrow">${localizedString(s.eyebrow)}</p><h2>${localizedString(s.title)}</h2></header><div class="rows">${[s.items.slice(0,middle),s.items.slice(middle)].filter(items=>items.length).map((items:any[],row:number)=>html`<div class="viewport ${row?'reverse':''}"><div class="track"><div style="display:flex;gap:24px" dir=${language()==='ar'?'rtl':'ltr'}>${items.map(item=>html`<figure class="quote" dir="auto"><svg class="quote-icon" aria-hidden="true" viewBox="0 0 20 14"><path d="M1.429 14H5.714L8.571 8.4V0H0V8.4H4.286ZM12.857 14H17.143L20 8.4V0H11.429V8.4H15.714Z" fill="currentColor"/></svg><blockquote>${localizedString(item.quote)}</blockquote><figcaption>— ${localizedString(item.author)}</figcaption></figure>`)}</div></div></div>`)}</div><p class="caption mono">${localizedString(s.caption)}</p></section>`;}
}
