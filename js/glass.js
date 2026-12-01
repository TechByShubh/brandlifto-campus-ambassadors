/* Liquid glass.
   Every element with class "lg" gets a real refraction filter: a displacement map shaped like
   a rounded glass slab (flat in the middle, a curved bezel at the edge that bends what is behind it),
   split into red, green and blue at slightly different strengths for a touch of dispersion.
   Chromium renders SVG filters inside backdrop-filter; other browsers keep the frosted fallback in CSS. */
(function(){
  const NS = 'http://www.w3.org/2000/svg';
  const chromium = !!(navigator.userAgentData && navigator.userAgentData.brands && navigator.userAgentData.brands.some(b => /Chrom/.test(b.brand))) || (/Chrome\//.test(navigator.userAgent) && !/Edg\/|OPR\//.test(navigator.userAgent)) || /Edg\//.test(navigator.userAgent);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defs = () => document.querySelector('#lg-defs defs');
  const cache = new Map();
  let seq = 0;

  function radiusOf(el, w, h){
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    return Math.min(r, w / 2, h / 2);
  }

  /* signed distance to a rounded rectangle, positive inside */
  function mapFor(w, h, r, bezel){
    const key = w + 'x' + h + 'r' + r + 'b' + bezel;
    if (cache.has(key)) return cache.get(key);
    const k = Math.max(w, h) > 700 ? 3 : 2;           // render the map at reduced size; feImage scales it up
    const mw = Math.max(2, Math.ceil(w / k)), mh = Math.max(2, Math.ceil(h / k));
    const c = document.createElement('canvas'); c.width = mw; c.height = mh;
    const g = c.getContext('2d'), img = g.createImageData(mw, mh), d = img.data;
    const hx = w / 2, hy = h / 2;
    for (let j = 0; j < mh; j++) {
      for (let i = 0; i < mw; i++) {
        const x = (i + .5) * k - hx, y = (j + .5) * k - hy;
        const qx = Math.abs(x) - (hx - r), qy = Math.abs(y) - (hy - r);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
        const outside = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
        const dist = -outside;                          // distance from the edge, inward
        let nx = 0, ny = 0;
        if (qx > 0 && qy > 0) { const L = Math.hypot(qx, qy) || 1; nx = qx / L; ny = qy / L; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= Math.sign(x) || 1; ny *= Math.sign(y) || 1;
        let m = 0;
        if (dist < bezel && dist > -2) {
          const t = 1 - Math.max(0, dist) / bezel;      // 1 at the rim, 0 where the flat top starts
          m = Math.pow(t, 2.2);                         // convex squircle-ish profile
        }
        const p = (j * mw + i) * 4;
        d[p] = 128 + nx * m * 127; d[p + 1] = 128 + ny * m * 127; d[p + 2] = 128; d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    const url = c.toDataURL();
    cache.set(key, url);
    return url;
  }

  function el(tag, attrs, parent){
    const n = document.createElementNS(NS, tag);
    for (const a in attrs) n.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function build(node){
    const w = Math.round(node.offsetWidth), h = Math.round(node.offsetHeight);
    if (w < 8 || h < 8) return;
    const r = radiusOf(node, w, h);
    const strength = parseFloat(node.dataset.lgStrength || 1);
    const bezel = Math.max(8, Math.min(28, Math.min(w, h) * .32));
    const sig = w + ':' + h + ':' + r + ':' + strength;
    if (node._lgSig === sig) return;
    node._lgSig = sig;
    if (!node._lgId) node._lgId = 'lgf' + (++seq);
    const id = node._lgId;
    const old = document.getElementById(id); if (old) old.remove();
    const f = el('filter', { id, x:'0', y:'0', width:w, height:h, filterUnits:'userSpaceOnUse', primitiveUnits:'userSpaceOnUse', 'color-interpolation-filters':'sRGB' }, defs());
    el('feImage', { href: mapFor(w, h, r, bezel), x:0, y:0, width:w, height:h, preserveAspectRatio:'none', result:'map' }, f);
    const S = -bezel * 2.4 * strength;
    const chans = [['r', S, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'], ['g', S * 1.05, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'], ['b', S * 1.1, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']];
    chans.forEach(([c, s, m]) => {
      el('feDisplacementMap', { in:'SourceGraphic', in2:'map', scale:s.toFixed(1), xChannelSelector:'R', yChannelSelector:'G', result:'d' + c }, f);
      el('feColorMatrix', { in:'d' + c, type:'matrix', values:m, result:'c' + c }, f);
    });
    el('feBlend', { in:'cr', in2:'cg', mode:'screen', result:'rg' }, f);
    el('feBlend', { in:'rg', in2:'cb', mode:'screen' }, f);
    const blur = node.dataset.lgBlur || '1.5px';
    const v = 'url(#' + id + ') blur(' + blur + ') saturate(1.7) brightness(1.05)';
    node.style.backdropFilter = v;
    node.style.webkitBackdropFilter = v;
    node.classList.add('lg-on');
  }

  const ro = new ResizeObserver(entries => { for (const e of entries) build(e.target); });
  const seen = new WeakSet();

  window.Glass = {
    supported: chromium,
    scan(root){
      if (!chromium) return;
      (root || document).querySelectorAll('.lg').forEach(n => {
        if (seen.has(n)) return;
        seen.add(n); ro.observe(n); build(n);
      });
    }
  };

  /* the specular highlight follows the pointer across every pane near it */
  if (!reduce) {
    let px = -999, py = -999, queued = false;
    const paint = () => {
      queued = false;
      document.querySelectorAll('.lg').forEach(n => {
        const b = n.getBoundingClientRect();
        if (px < b.left - 260 || px > b.right + 260 || py < b.top - 260 || py > b.bottom + 260) return;
        n.style.setProperty('--mx', ((px - b.left) / b.width * 100).toFixed(1) + '%');
        n.style.setProperty('--my', ((py - b.top) / b.height * 100).toFixed(1) + '%');
      });
    };
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive:true });
  }
})();
