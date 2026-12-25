// Shared by architecture.html and credits.html: draws the body from the same picture layers as the map.
// Each layer in img/ is not a normal picture. Red holds the light, green the bright edge and blue the shine,
// so the page can paint it in any color. app.js does the same thing (tintBase).
const BODY = {
  colors: { integumentary: '#1c4668', skeletal: '#d7e1ec', respiratory: '#4fc6ff', digestive: '#ff9d3c', urinary: '#ffd166', reproductive: '#ff7ac8', endocrine: '#58e39b', immune: '#c6f25a', circulatory: '#ff4d61', nervous: '#b48cff', sensory: '#e6f0ff' },
  rgb: h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  cache: {},
  image(id) {
    return this.cache[id] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/' + id + '.webp'; });
  },
  async layer(id, painted = true) { // one layer on its own canvas, painted or as stored
    const im = await this.image(id), c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    if (!painted) return c;
    const p = x.getImageData(0, 0, c.width, c.height), d = p.data, skin = id === 'integumentary', base = this.rgb(this.colors[id]), rim = skin ? [120, 215, 255] : base.map(v => v + (255 - v) * .5);
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const light = .22 + .78 * d[i] / 255, edge = d[i + 1] / 255, shine = d[i + 2] / 255 * (skin ? 0 : 110);
      for (let k = 0; k < 3; k++) d[i + k] = base[k] * light * (1 - edge * .6) + rim[k] * edge * .6 + shine;
      if (skin) d[i + 3] *= .16 + .84 * edge;
    }
    x.putImageData(p, 0, 0); return c;
  },
  async draw(canvas, ids, painted) {
    const layers = await Promise.all(ids.map(id => this.layer(id, painted))), x = canvas.getContext('2d');
    for (const l of layers) x.drawImage(l, 0, 0, canvas.width, canvas.height);
  },
};
