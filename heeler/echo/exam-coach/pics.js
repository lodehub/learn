/* Original line drawings for the lessons. Red is flow towards the probe, blue is away. */
(function () {
  var R = '#ff6a5c', B = '#6fb0ff', W = '#f4f7f9', G = '#8b99a4';
  function t(x, y, s, a, c) { return '<text x="' + x + '" y="' + y + '" fill="' + (c || W) + '" font-size="14" text-anchor="' + (a || 'middle') + '">' + s + '</text>'; }
  function p(d, c, w, f) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (c || W) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function c(x, y, r, s, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" stroke="' + s + '" stroke-width="3" fill="' + (f || 'none') + '"/>'; }
  function svg(label, h, body) { return '<svg class="pic" viewBox="0 0 340 ' + h + '" role="img" aria-label="' + label + '">' + body + '</svg>'; }
  window.ECHO_PICS = {
    angle: svg('Three beams at 0, 60 and 90 degrees to flow read 100, 50 and 0 percent of the true speed', 170,
      [[60, 0, 'In line', '100%'], [170, 60, '60° off', '50%'], [280, 90, 'Across', '0%']].map(function (k) {
        var r = k[1] * Math.PI / 180, x = Math.sin(r) * 38, y = Math.cos(r) * 38;
        return p('M' + k[0] + ' 30V118', G, 2) + p('M' + (k[0] - x) + ' ' + (74 + y) + 'L' + (k[0] + x) + ' ' + (74 - y) + 'm0 0', R, 6) + c(k[0] + x, 74 - y, 4, R, R) + '<rect x="' + (k[0] - 12) + '" y="16" width="24" height="12" rx="3" fill="' + W + '"/>' + t(k[0], 138, k[2]) + t(k[0], 158, 'reads ' + k[3], 0, R);
      }).join('')),
    alias: svg('A fast wave is cut off at the Nyquist limit and its top appears below the baseline', 180,
      p('M20 90H320', G, 1.5) + p('M20 40H320', G, 1.5) + p('M40 90C70 60 74 46 80 40M150 40C156 46 162 60 190 90', R, 4) + p('M80 40C95 10 135 10 150 40', G, 2) + p('M80 140C95 108 135 108 150 140', B, 4) + t(260, 32, 'Nyquist limit') + t(260, 84, 'baseline', 0, G) + t(230, 132, 'the top appears here', 0, B)),
    pipe: svg('Blood moves slowly in a wide pipe and fast in a narrow one; the volume is the same', 160,
      p('M10 35H130C160 35 165 62 195 62H330M10 125H130C160 125 165 98 195 98H330', W, 4) + p('M30 80H85m-10 -8l10 8l-10 8', R, 4) + p('M200 80H315m-10 -8l10 8l-10 8', R, 4) + t(75, 24, 'LVOT: wide, slow') + t(255, 50, 'valve: narrow, fast') + t(170, 150, 'same volume each beat', 0, G)),
    pisa: svg('Half-shells of flow speeding up towards a small hole; the radius runs from the hole to the colour change', 180,
      p('M20 110H155M185 110H320', W, 6) + '<path d="M110 110A60 60 0 0 1 230 110Z" fill="' + B + '"/><path d="M135 110A35 35 0 0 1 205 110Z" fill="' + R + '"/>' + p('M170 112L150 168M170 112L190 168M170 112V170', B, 3) + p('M170 108V77', W, 3) + t(176, 98, 'r', 'start') + p('M196 84L232 46', W, 1.5) + t(218, 38, 'colour flips here', 'start') + t(70, 134, 'valve')),
    geometry: svg('Four short-axis rings: normal, concentric remodelling, concentric hypertrophy, eccentric hypertrophy', 150,
      [[44, 25, 8, 'normal'], [128, 19, 13, 'concentric', 'remodelling'], [212, 21, 20, 'concentric', 'hypertrophy'], [296, 29, 9, 'eccentric', 'hypertrophy']].map(function (k) {
        return '<circle cx="' + k[0] + '" cy="55" r="' + (k[1] + k[2] / 2) + '" fill="#5b1f1b" stroke="' + R + '" stroke-width="' + k[2] + '"/>' + t(k[0], 118, k[3]) + (k[4] ? t(k[0], 136, k[4]) : '');
      }).join('')),
    filling: svg('E and A waves: normal, grade 1 with small E, grade 2 looks normal, grade 3 with very tall E and tiny A', 160,
      [[0, 60, 38, 'normal'], [84, 34, 58, 'grade 1'], [168, 62, 42, 'grade 2'], [252, 90, 24, 'grade 3']].map(function (k) {
        var x = k[0], w = k[0] === 252 ? 11 : 16;
        return p('M' + (x + 6) + ' 118H' + (x + 80), G, 1.5) + p('M' + (x + 14) + ' 118L' + (x + 14 + w) + ' ' + (118 - k[1]) + 'L' + (x + 14 + 2 * w) + ' 118', R, 3, '#5b1f1b') + p('M' + (x + 50) + ' 118L' + (x + 60) + ' ' + (118 - k[2]) + 'L' + (x + 70) + ' 118', B, 3, '#1a3556') + t(x + 14 + w, 112 - k[1], 'E', 0, R) + t(x + 60, 112 - k[2], 'A', 0, B) + t(x + 42, 142, k[3]);
      }).join('')),
    arteries: svg('Short axis at papillary level: LAD supplies the front and front septum, circumflex the side, right coronary the underside', 210,
      p('M170 45A60 60 0 0 1 222 75', R, 22) + p('M118 75A60 60 0 0 1 170 45', R, 22) + p('M118 75A60 60 0 0 0 112 118', R, 22) + p('M222 75A60 60 0 0 1 212 147', B, 22) + p('M112 118A60 60 0 0 0 212 147', '#ffd166', 22) + c(150, 125, 7, G) + c(196, 122, 7, G) + t(170, 22, 'LAD: front', 0, R) + t(246, 105, 'circumflex:', 'start', B) + t(246, 122, 'side', 'start', B) + t(165, 200, 'right coronary: underside', 0, '#ffd166') + t(48, 100, 'septum', 0, G)),
    pht: svg('A steep slope has a short half-time and a flat slope has a long half-time', 160,
      p('M25 130H155M190 130H320', G, 1.5) + p('M35 40L95 128', R, 5) + p('M200 40L315 88', B, 5) + t(90, 26, 'steep: short PHT', 0, R) + t(255, 26, 'flat: long PHT', 0, B) + t(90, 152, 'severe AR') + t(255, 152, 'severe MS')),
    septum: svg('Short axis: round when normal; D shape in diastole only means volume; D shape all the time means pressure', 170,
      [[60, 'normal', 0, 0], [170, 'volume', 1, 0], [280, 'pressure', 1, 1]].map(function (k) {
        function ring(y, d) { return d ? p('M' + (k[0] - 14) + ' ' + (y - 19) + 'V' + (y + 19) + 'A24 24 0 1 0 ' + (k[0] - 14) + ' ' + (y - 19) + 'Z', R, 5, '#5b1f1b') : c(k[0], y, 23, R, '#5b1f1b'); }
        return ring(34, k[2]) + ring(100, k[3]) + t(k[0], 152, k[1]);
      }).join('') + t(115, 38, 'diastole', 0, G) + t(115, 104, 'systole', 0, G))
  };
})();
