/* Matière : un relief est peint au pinceau, puis éclairé en WebGL.
   Le fini (mat, satin, gloss) change la réponse à la lumière, pas la couleur. */
(function () {
  const VS = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}";
  const FS = `precision mediump float;varying vec2 v;uniform sampler2D c,h;uniform vec2 px;uniform vec2 lum;uniform float spec,dur;
  float H(vec2 o){vec2 q=v+o*px;return (texture2D(h,q).r*2.+texture2D(h,q+vec2(px.x,0.)).r+texture2D(h,q+vec2(0.,px.y)).r)*.25;}
  void main(){vec4 k=texture2D(c,v);if(k.a<.02){gl_FragColor=vec4(0.);return;}
  vec3 col=k.rgb/k.a;float e=1.6;
  vec3 n=normalize(vec3((H(vec2(-e,0.))-H(vec2(e,0.)))*3.4,(H(vec2(0.,-e))-H(vec2(0.,e)))*3.4,1.));
  vec3 l=normalize(vec3(lum.x-v.x,lum.y-v.y,.62));
  float d=max(dot(n,l),0.);vec3 r=reflect(-l,n);float s=pow(max(r.z,0.),dur)*spec;
  float s2=pow(max(dot(n,normalize(vec3(.55,.5,.7))),0.),dur*.8)*spec*.35;
  vec3 o=col*(.42+.72*d)+vec3(s+s2);
  float a=smoothstep(.02,.5,k.a);gl_FragColor=vec4(min(o,1.)*a,a);}`;
  const FINIS = { mat: [.05, 5], satin: [.3, 16], gloss: [.95, 52] };

  // Profil d'un coup de pinceau : creux au centre, bourrelets sur les bords, stries de poils.
  // "usure" retire des poils : sert à effilocher le début et la fin du geste.
  function profil(hex, graine, usure = 0) {
    const N = 128, ch = document.createElement("canvas"), cc = document.createElement("canvas");
    ch.width = cc.width = 3; ch.height = cc.height = N;
    const a = ch.getContext("2d"), b = cc.getContext("2d"), [r, g, bl] = Couleur.rgb(hex);
    let s = graine * 9301 + 7; const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const str = Array.from({ length: 34 }, al);
    for (let y = 0; y < N; y++) {
      const t = y / (N - 1), bord = Math.min(t, 1 - t), u = t * 33, i = u | 0, f = u - i, k = f * f * (3 - 2 * f);
      const strie = str[i] * (1 - k) + (str[i + 1] || 0) * k;
      const relief = .34 + .34 * strie + .32 * Math.exp(-Math.pow((bord - .075) / .045, 2));
      const alpha = Math.min(1, bord / .05) * (bord < .16 && strie < .2 ? .35 : 1) * Math.max(0, Math.min(1, (strie + .12 - usure * 1.15) * 9)), v = relief * 255 | 0;
      a.fillStyle = `rgba(${v},${v},${v},${alpha})`; a.fillRect(0, y, 3, 1);
      const m = .93 + .1 * strie;
      b.fillStyle = `rgba(${Math.min(255, r * m) | 0},${Math.min(255, g * m) | 0},${Math.min(255, bl * m) | 0},${alpha})`; b.fillRect(0, y, 3, 1);
    }
    return { ch, cc };
  }

  class Toile {
    constructor(canvas, w, h) {
      this.el = canvas; this.gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true });
      this.H = document.createElement("canvas"); this.C = document.createElement("canvas");
      this.xh = this.H.getContext("2d"); this.xc = this.C.getContext("2d"); this.lum = [.25, .1]; this.fini = "satin"; this.graine = 1;
      if (this.gl) this.prepare(); else this.x2 = canvas.getContext("2d");
      this.taille(w, h);
    }
    prepare() {
      const g = this.gl, p = g.createProgram();
      [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); });
      g.linkProgram(p); g.useProgram(p); this.p = p;
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const a = g.getAttribLocation(p, "p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      ["c", "h"].forEach((nom, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(k => g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE)); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach(k => g.texParameteri(g.TEXTURE_2D, k, g.LINEAR)); g.uniform1i(g.getUniformLocation(p, nom), i); });
      this.u = n => g.getUniformLocation(p, n);
    }
    taille(w, h) { [this.el, this.H, this.C].forEach(c => { c.width = w; c.height = h; }); this.w = w; this.h = h; this.neuf = true; this.rendu(); }
    efface() { this.xh.clearRect(0, 0, this.w, this.h); this.xc.clearRect(0, 0, this.w, this.h); this.neuf = true; this.rendu(); }
    pinceau(hex, larg) { ++this.graine; this.prs = Array.from({ length: 28 }, (_, i) => profil(hex, this.graine, i / 27)); this.dist = 0; this.larg = larg; this.der = null; }
    vers(x, y, charge = 1, reste = 1e9) {
      const d = this.der; if (!d) { this.der = { x, y, a: null }; return; }
      const dx = x - d.x, dy = y - d.y, L = Math.hypot(dx, dy); if (L < 2) return;
      const cible = Math.atan2(dy, dx); let a = d.a == null ? cible : d.a, e = Math.atan2(Math.sin(cible - a), Math.cos(cible - a)); const n = Math.ceil(L);
      for (let i = 1; i <= n; i++) {
        const an = a + e * Math.min(1, i / n) * .6, W = this.larg * charge, bout = Math.min(this.dist += L / n, reste - L * i / n) / (this.larg * .42), pr = this.prs[Math.max(0, Math.min(27, Math.round((1 - bout) * 27)))];
        for (const [ctx, im] of [[this.xh, pr.ch], [this.xc, pr.cc]]) { ctx.save(); ctx.translate(d.x + dx * i / n, d.y + dy * i / n); ctx.rotate(an); ctx.drawImage(im, 0, 0, 3, 128, -1.6, -W / 2, 3.2, W); ctx.restore(); }
      }
      this.der = { x, y, a: a + e * .6 }; this.neuf = true;
    }
    // Fin du geste : le pinceau se décharge dans la direction du mouvement.
    fin() {
      const d = this.der; if (!d || d.a == null) return;
      const l = Math.min(this.larg * .42, this.dist), n = 8; for (let i = 1; i <= n; i++) this.vers(d.x + Math.cos(d.a) * l * i / n, d.y + Math.sin(d.a) * l * i / n, 1, l * (1 - (i - 1) / n));
      this.der = null; this.rendu();
    }
    rendu() {
      if (!this.gl) { this.x2.clearRect(0, 0, this.w, this.h); this.x2.drawImage(this.C, 0, 0); return; }
      const g = this.gl, [s, k] = FINIS[this.fini];
      if (this.neuf) { [this.C, this.H].forEach((c, i) => { g.activeTexture(g.TEXTURE0 + i); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); }); this.neuf = false; }
      g.viewport(0, 0, this.w, this.h); g.uniform2f(this.u("px"), 1 / this.w, 1 / this.h); g.uniform2f(this.u("lum"), ...this.lum); g.uniform1f(this.u("spec"), s); g.uniform1f(this.u("dur"), k);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
    }
  }
  // Tracé en forme de tilde, le signe de la marque.
  const tilde = (t, x, y, w, h) => [x + w * t, y - Math.sin(t * Math.PI * 2) * h];

  let atelier;
  window.Matiere = {
    Toile, tilde,
    // Renvoie l'image d'une trace : sert aux nuanciers et aux fiches.
    trace(hex, fini = "satin", w = 420, h = 200) {
      atelier = atelier || new Toile(document.createElement("canvas"), w, h);
      const T = atelier; T.taille(w, h); T.xh.clearRect(0, 0, w, h); T.xc.clearRect(0, 0, w, h); T.fini = fini; T.graine = parseInt(hex.slice(1, 4), 16) % 60; T.pinceau(hex, Math.min(h * .44, w * .2));
      for (let i = 0; i <= 60; i++) T.vers(...tilde(i / 60, w * .06, h * .5, w * .74, h * .2), i < 6 ? .7 + i * .05 : 1);
      T.fin(); return T.el.toDataURL();
    }
  };
})();
