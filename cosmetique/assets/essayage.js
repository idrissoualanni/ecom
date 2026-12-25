/* Essayage : recolore les lèvres d'un portrait en gardant ses reliefs et ses reflets. */
(function () {
  const cache = {};
  const charge = cle => cache[cle] || (cache[cle] = new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
      const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), L = new Float32Array(d.data.length / 4);
      let s = 0, w = 0;
      for (let i = 0, j = 0; i < d.data.length; i += 4, j++) { L[j] = (.3 * d.data[i] + .59 * d.data[i + 1] + .11 * d.data[i + 2]) / 255; const a = d.data[i + 3]; s += L[j] * a; w += a; }
      ok({ d, L, moy: s / w, w: c.width, h: c.height });
    };
    im.onerror = ko; im.src = LEVRES[cle].src;
  }));

  window.Essayage = async function (canvas, cle, hex, fini = "satin") {
    const jeton = canvas._jeton = (canvas._jeton || 0) + 1, z = LEVRES[cle], { d, L, moy, w, h } = await charge(cle);
    if (jeton !== canvas._jeton) return;
    Object.assign(canvas.style, { left: z.x * 100 + "%", top: z.y * 100 + "%", width: z.w * 100 + "%", height: z.h * 100 + "%" });
    canvas.width = w; canvas.height = h;
    const out = new ImageData(w, h), [r, g, b] = Couleur.rgb(hex), refl = { mat: .12, satin: .42, gloss: .8 }[fini];
    for (let i = 0, j = 0; j < L.length; i += 4, j++) {
      const a = d.data[i + 3]; if (!a) continue;
      const t = L[j] / moy, corps = Math.min(1.16, .2 + .86 * Math.pow(t, .72)), s = Math.max(0, t - 1.32) * refl * 210;
      out.data[i] = r * corps + s; out.data[i + 1] = g * corps + s; out.data[i + 2] = b * corps + s;
      out.data[i + 3] = a * .93;
    }
    canvas.getContext("2d").putImageData(out, 0, 0);
  };
})();
