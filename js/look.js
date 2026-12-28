// Works out what is under the finger. Pure maths, so it can be tested.
(function (root) {
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ax, ay] = poly[i], [bx, by] = poly[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c;
    }
    return c;
  }
  // The LAST part in the list that holds the point wins, so small things go after big ones.
  function partAt(parts, x, y) {
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].shapes.some(s => inside(s, x, y))) return i;
    return -1;
  }
  function colour(r, g, b) {
    const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 510, s = M ? d / M : 0;
    let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
    if (l < .13) return { name: 'black', sound: 'dark', l };
    if (s < .13 || d < 18) return l > .8 ? { name: 'white', sound: 'soft', l } : { name: l < .4 ? 'dark grey' : 'grey', sound: 'wind', l };
    const shade = l < .3 ? 'dark ' : l > .72 ? 'light ' : '';
    if (h < 14 || h >= 345) return l > .72 ? { name: 'pink', sound: 'heart', l } : { name: shade + 'red', sound: 'heart', l };
    if (h < 42) return l < .42 || s < .45 ? { name: l < .3 ? 'dark brown' : l > .6 ? 'beige' : 'brown', sound: 'wood', l } : { name: 'orange', sound: 'sun', l };
    if (h < 68) return l < .3 ? { name: 'dark olive', sound: 'grass', l } : { name: shade + 'yellow', sound: 'sun', l };
    if (h < 165) return { name: shade + 'green', sound: 'leaves', l };
    if (h < 258) return { name: shade + 'blue', sound: 'water', l };
    return { name: l > .72 ? 'pink' : shade + 'purple', sound: 'bells', l };
  }
  // average colour of a small patch (rgba bytes)
  function patch(data, w, h, x, y, rad) {
    const cx = Math.round(x * (w - 1)), cy = Math.round(y * (h - 1)); let r = 0, g = 0, b = 0, n = 0;
    for (let j = Math.max(0, cy - rad); j <= Math.min(h - 1, cy + rad); j++) for (let i = Math.max(0, cx - rad); i <= Math.min(w - 1, cx + rad); i++) { const k = (j * w + i) * 4; r += data[k]; g += data[k + 1]; b += data[k + 2]; n++; }
    return [r / n, g / n, b / n];
  }
  function where(x, y) {
    const v = y < .34 ? 'top' : y > .66 ? 'bottom' : 'middle', h = x < .34 ? 'left' : x > .66 ? 'right' : '';
    return v === 'middle' ? (h || 'middle') : h ? v + ' ' + h : v;
  }
  const api = { inside, partAt, colour, patch, where };
  if (typeof module !== 'undefined') module.exports = api; else root.Look = api;
})(this);
