const emptyGlassColor = "#e7edf3";  // Fichier réalisé par ChatGPT, y compris le dessin des silhouettes.
const glassShapes = {  // Silhouettes des verres dessinées dans un repère de 100 × 100.
  beerLager: {
    capacity: 312,  // Hauteur de la silhouette, exprimée en unités de l’axe.
    body: new Path2D("M 4 3 Q 4 1 8 1 H 89 Q 94 1 94 3 L 91 91 Q 91 100 81 100 H 16 Q 7 100 7 91 Z"),
    handle: new Path2D("M 93 21 C 110 18 120 27 119 42 C 118 62 112 74 92 77 L 92 69 C 104 66 110 57 110 43 C 110 31 104 27 93 29 Z"),
  },
  otherDrinks: {
    capacity: 310,
    maxWidth: 68,
    body: new Path2D("M 5 1 H 95 L 83 94 Q 82 100 73 100 H 27 Q 18 100 17 94 Z"),
  },
  wine: {
    capacity: 225,
    body: new Path2D("M 25 2 H 75 L 93 59 C 99 73 92 82 80 88 L 59 97 Q 54 99 50 100 Q 46 99 41 97 L 20 88 C 8 82 1 73 7 59 Z"),
    stem: true,
  },
  cider: {
    capacity: 100,
    maxWidth: 52,
    body: new Path2D("M 18 2 H 82 C 82 19 95 30 91 50 Q 88 74 76 93 Q 73 100 65 100 H 35 Q 27 100 24 93 Q 12 74 9 50 C 5 30 18 19 18 2 Z"),
  },
  spirits: {
    capacity: 110,
    maxWidth: 56,
    body: new Path2D("M 6 3 Q 6 1 10 1 H 90 Q 94 1 94 3 L 88 90 Q 87 100 76 100 H 24 Q 13 100 12 90 Z"),
    base: new Path2D("M 16 86 Q 50 94 84 86"),
  },
  other: {
    capacity: 84,
    maxWidth: 46,
    body: new Path2D("M 18 1 H 82 L 75 93 Q 74 100 67 100 H 33 Q 26 100 25 93 Z"),
  },
};

function positionGlassPath(path, transform) {  // Convertit un tracé de la silhouette en coordonnées du canvas.
  const positioned = new Path2D();
  positioned.addPath(path, transform);
  return positioned;
}

function drawBasketGlasses(chart, opacity) {  // Dessine les verres et leur remplissage à partir des barres de Chart.js.
  if (opacity === 0) return;  // Saute le dessin au milieu du fondu.

  const { ctx } = chart;
  const scale = chart.scales.y;
  const baseline = scale.getPixelForValue(0);  // Tous les liquides partent du même niveau zéro.
  const stacks = new Map();

  chart.data.datasets.forEach(({ stack }, index) => {  // Regroupe les segments qui appartiennent au même verre.
    const bars = stacks.get(stack) ?? [];
    bars.push(chart.getDatasetMeta(index).data[0]);
    stacks.set(stack, bars);
  });

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = "#4b5b68";
  ctx.lineJoin = "round";
  ctx.lineWidth = 1.5;

  for (const [stack, bars] of stacks) {
    const shape = glassShapes[stack];
    const { x, width: barWidth } = bars[0];
    const width = Math.min(shape.maxWidth ?? barWidth, barWidth);
    const highestFill = Math.min(...bars.map(bar => bar.y));
    const top = Math.max(2, Math.min(scale.getPixelForValue(shape.capacity), highestFill - 4));  // Laisse une marge au-dessus du liquide.
    const left = x - width / 2;
    const transform = new DOMMatrix().translate(left, top).scale(width / 100, (baseline - top) / 100);  // Ajuste le contour à la largeur et à la hauteur du verre en pixels.
    const body = positionGlassPath(shape.body, transform);
    ctx.fillStyle = emptyGlassColor;

    if (shape.handle) {  // Dessine l’anse derrière le corps de la chope.
      const handle = positionGlassPath(shape.handle, transform);
      ctx.fill(handle);
      ctx.stroke(handle);
    }

    ctx.fill(body);
    ctx.save();
    ctx.clip(body);  // Découpe les rectangles de liquide selon le contour du verre.
    for (const bar of bars) {
      ctx.fillStyle = bar.options.backgroundColor;
      ctx.fillRect(left, bar.y, width, bar.base - bar.y);  // Reprend la hauteur et la position du segment calculées par Chart.js.
    }
    if (shape.handle) drawMugBase(ctx, left, width, baseline);
    if (shape.base) {  // Dessine le reflet du fond du verre à whisky.
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.stroke(positionGlassPath(shape.base, transform));
    }
    ctx.restore();
    ctx.stroke(body);

    if (shape.stem) {  // Dessine le pied du verre à vin sous le niveau zéro.
      const foot = baseline + 27;
      ctx.beginPath();
      ctx.moveTo(x, baseline);
      ctx.lineTo(x, foot - 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, foot, width * 0.34, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawMugBase(ctx, left, width, baseline) {  // Trace le reflet qui souligne le fond de la chope.
  ctx.strokeStyle = "rgba(255, 255, 255, 0.29)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left + width * 0.13, baseline - 6);
  ctx.lineTo(left + width * 0.83, baseline - 6);
  ctx.stroke();
}
