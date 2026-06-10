/* ── Radar Chart — Neighbourhood Comparison Panel ── */
(function () {

  // ── INJECT HTML ────────────────────────────────────────────────────────────
  document.head.insertAdjacentHTML('beforeend',
    '<link rel="stylesheet" href="/static/radar.css">'
  );

  document.body.insertAdjacentHTML('beforeend', `
    <button id="radar-toggle-btn">🕸️ Neighbourhood Radar</button>

    <div id="radar-panel">
      <div class="rc-header">
        <div>
          <h2>Neighbourhood Radar</h2>
          <p>Compare neighbourhoods across 5 dimensions. Select up to 4.</p>
        </div>
        <button class="rc-close" id="radar-close">✕</button>
      </div>
      <div class="rc-body">
        <div class="rc-list-wrap">
          <h3>Neighbourhoods</h3>
          <div class="rc-nb-list" id="rcNbList"></div>
        </div>
        <div class="rc-chart-area">
          <canvas id="radarCanvas" width="540" height="460"></canvas>
          <div class="rc-legend" id="rcLegend"></div>
          <div class="rc-axis-pills">
            <span class="rc-axis-pill">💰 Price</span>
            <span class="rc-axis-pill">⭐ Rating</span>
            <span class="rc-axis-pill">🚇 Transport</span>
            <span class="rc-axis-pill">📍 POI Density</span>
            <span class="rc-axis-pill">💎 Value Score</span>
          </div>
          <p class="rc-hint">All axes normalized 0–1 · Price inverted: lower price = higher score</p>
        </div>
      </div>
    </div>
  `);

  // ── TOGGLE ─────────────────────────────────────────────────────────────────
  const panel = document.getElementById('radar-panel');
  document.getElementById('radar-toggle-btn').addEventListener('click', () => {
    panel.classList.toggle('open');
  });
  document.getElementById('radar-close').addEventListener('click', () => {
    panel.classList.remove('open');
    if (typeof map !== 'undefined' && map.flyTo) {
      map.flyTo([48.2082, 16.3738], 12, { duration: 1.2 });
    }
  });

  // ── DATA ───────────────────────────────────────────────────────────────────
  const RAW_DATA = [
    {"name":"Leopoldstadt","listing_count":1130,"median_price":109.0,"median_rating":4.77,"avg_transport_count_500m":39.6,"avg_poi_count_500m":82.48,"avg_value_score":0.3184},
    {"name":"Landstraße","listing_count":847,"median_price":104.0,"median_rating":4.8,"avg_transport_count_500m":43.11,"avg_poi_count_500m":63.31,"avg_value_score":0.2883},
    {"name":"Innere Stadt","listing_count":433,"median_price":191.0,"median_rating":4.8,"avg_transport_count_500m":53.37,"avg_poi_count_500m":279.73,"avg_value_score":0.4045},
    {"name":"Brigittenau","listing_count":444,"median_price":77.0,"median_rating":4.77,"avg_transport_count_500m":44.19,"avg_poi_count_500m":57.57,"avg_value_score":0.3243},
    {"name":"Floridsdorf","listing_count":190,"median_price":88.5,"median_rating":4.79,"avg_transport_count_500m":20.69,"avg_poi_count_500m":19.62,"avg_value_score":0.1539},
    {"name":"Donaustadt","listing_count":354,"median_price":97.0,"median_rating":4.83,"avg_transport_count_500m":22.16,"avg_poi_count_500m":16.07,"avg_value_score":0.1519},
    {"name":"Liesing","listing_count":172,"median_price":66.5,"median_rating":4.755,"avg_transport_count_500m":19.52,"avg_poi_count_500m":11.45,"avg_value_score":0.2355},
    {"name":"Alsergrund","listing_count":435,"median_price":96.0,"median_rating":4.8,"avg_transport_count_500m":46.13,"avg_poi_count_500m":102.98,"avg_value_score":0.3597},
    {"name":"Penzing","listing_count":329,"median_price":87.0,"median_rating":4.85,"avg_transport_count_500m":29.33,"avg_poi_count_500m":36.66,"avg_value_score":0.2602},
    {"name":"Mariahilf","listing_count":367,"median_price":114.0,"median_rating":4.81,"avg_transport_count_500m":37.11,"avg_poi_count_500m":161.56,"avg_value_score":0.3515},
    {"name":"Neubau","listing_count":393,"median_price":106.0,"median_rating":4.86,"avg_transport_count_500m":57.50,"avg_poi_count_500m":191.18,"avg_value_score":0.4012},
    {"name":"Simmering","listing_count":195,"median_price":81.0,"median_rating":4.695,"avg_transport_count_500m":32.41,"avg_poi_count_500m":28.13,"avg_value_score":0.1876},
    {"name":"Favoriten","listing_count":1096,"median_price":87.0,"median_rating":4.74,"avg_transport_count_500m":42.47,"avg_poi_count_500m":55.65,"avg_value_score":0.3022},
    {"name":"Hietzing","listing_count":102,"median_price":111.0,"median_rating":4.86,"avg_transport_count_500m":19.59,"avg_poi_count_500m":21.70,"avg_value_score":0.1481},
    {"name":"Meidling","listing_count":547,"median_price":80.0,"median_rating":4.75,"avg_transport_count_500m":35.89,"avg_poi_count_500m":48.98,"avg_value_score":0.3050},
    {"name":"Rudolfsheim-Fünfhaus","listing_count":748,"median_price":78.5,"median_rating":4.79,"avg_transport_count_500m":42.49,"avg_poi_count_500m":74.30,"avg_value_score":0.2924},
    {"name":"Margareten","listing_count":513,"median_price":79.0,"median_rating":4.79,"avg_transport_count_500m":39.07,"avg_poi_count_500m":93.36,"avg_value_score":0.3367},
    {"name":"Josefstadt","listing_count":177,"median_price":117.0,"median_rating":4.86,"avg_transport_count_500m":51.50,"avg_poi_count_500m":145.46,"avg_value_score":0.3702},
    {"name":"Wieden","listing_count":306,"median_price":118.5,"median_rating":4.87,"avg_transport_count_500m":52.33,"avg_poi_count_500m":133.21,"avg_value_score":0.3674},
    {"name":"Hernals","listing_count":344,"median_price":79.0,"median_rating":4.78,"avg_transport_count_500m":33.34,"avg_poi_count_500m":67.84,"avg_value_score":0.2415},
    {"name":"Ottakring","listing_count":597,"median_price":77.0,"median_rating":4.8,"avg_transport_count_500m":39.63,"avg_poi_count_500m":70.10,"avg_value_score":0.2728},
    {"name":"Döbling","listing_count":189,"median_price":84.0,"median_rating":4.84,"avg_transport_count_500m":25.83,"avg_poi_count_500m":22.20,"avg_value_score":0.2255},
    {"name":"Währing","listing_count":257,"median_price":87.0,"median_rating":4.81,"avg_transport_count_500m":34.69,"avg_poi_count_500m":56.14,"avg_value_score":0.2597}
  ];

  const AXES = [
    { key: 'median_price',             label: 'Price',       invert: true  },
    { key: 'median_rating',            label: 'Rating',      invert: false },
    { key: 'avg_transport_count_500m', label: 'Transport',   invert: false },
    { key: 'avg_poi_count_500m',       label: 'POI Density', invert: false },
    { key: 'avg_value_score',          label: 'Value Score', invert: false },
  ];

  const PALETTE = [
    '#f0a500', '#4ecdc4', '#ff6b9d', '#a78bfa',
    '#34d399', '#fb923c', '#60a5fa', '#f472b6'
  ];

  function getMinMax(key) {
    const vals = RAW_DATA.map(d => d[key]);
    return { min: Math.min(...vals), max: Math.max(...vals) };
  }

  function normalize(val, key, invert) {
    const { min, max } = getMinMax(key);
    const n = (val - min) / (max - min);
    return invert ? 1 - n : n;
  }

  const DATA = RAW_DATA.map(d => ({
    ...d,
    normalized: AXES.map(a => normalize(d[a.key], a.key, a.invert))
  }));

  let selected = ['Innere Stadt', 'Neubau', 'Favoriten'];

  // ── CANVAS ─────────────────────────────────────────────────────────────────
  const canvas = document.getElementById('radarCanvas');
  const ctx = canvas.getContext('2d');
  const CX = canvas.width / 2;
  const CY = canvas.height / 2;
  const R = 170;
  const N = AXES.length;

  function angleFor(i) {
    return (Math.PI * 2 * i / N) - Math.PI / 2;
  }

  function polarToXY(angle, r) {
    return [CX + r * Math.cos(angle), CY + r * Math.sin(angle)];
  }

  function drawGrid() {
    const levels = 5;
    for (let l = 1; l <= levels; l++) {
      const r = R * (l / levels);
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const [x, y] = polarToXY(angleFor(i), r);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = l === levels ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (l < levels) {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.font = '11px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((l / levels * 100).toFixed(0) + '%', CX, CY - r + 4);
      }
    }

    for (let i = 0; i < N; i++) {
      const [x, y] = polarToXY(angleFor(i), R);
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawAxisLabels() {
    ctx.font = '500 12px DM Sans, sans-serif';
    for (let i = 0; i < N; i++) {
      const angle = angleFor(i);
      const [x, y] = polarToXY(angle, R + 26);
      ctx.fillStyle = '#1a1a2e';
      ctx.textAlign = Math.abs(Math.cos(angle)) < 0.1 ? 'center' :
                      Math.cos(angle) > 0 ? 'left' : 'right';
      ctx.textBaseline = Math.sin(angle) > 0.3 ? 'top' :
                         Math.sin(angle) < -0.3 ? 'bottom' : 'middle';
      ctx.fillText(AXES[i].label, x, y);
    }
  }

  function drawShape(normalizedValues, color) {
    const points = normalizedValues.map((v, i) => polarToXY(angleFor(i), v * R));

    ctx.beginPath();
    points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color + '28';
    ctx.fill();

    ctx.beginPath();
    points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    points.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#f8f9fa';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawAxisLabels();
    DATA.filter(d => selected.includes(d.name))
        .forEach(d => drawShape(d.normalized, PALETTE[selected.indexOf(d.name) % PALETTE.length]));
  }

  // ── NEIGHBOURHOOD BOUNDS ───────────────────────────────────────────────────
  const NB_BOUNDS = {
    "Leopoldstadt":{"minLat":48.165083,"maxLat":48.236342,"minLng":16.367451,"maxLng":16.498464},
    "Landstra\u00a7e":{"minLat":48.175369,"maxLat":48.213175,"minLng":16.375044,"maxLng":16.43109},
    "Innere Stadt":{"minLat":48.199521,"maxLat":48.218489,"minLng":16.35519,"maxLng":16.384892},
    "Brigittenau":{"minLat":48.225101,"maxLat":48.262718,"minLng":16.361102,"maxLng":16.398126},
    "Floridsdorf":{"minLat":48.236342,"maxLat":48.32266,"minLng":16.355951,"maxLng":16.474701},
    "Donaustadt":{"minLat":48.135214,"maxLat":48.293526,"minLng":16.398126,"maxLng":16.577504},
    "Liesing":{"minLat":48.119441,"maxLat":48.162683,"minLng":16.209851,"maxLng":16.377109},
    "Alsergrund":{"minLat":48.213805,"maxLat":48.236303,"minLng":16.340872,"maxLng":16.370143},
    "Penzing":{"minLat":48.187173,"maxLat":48.264203,"minLng":16.185161,"maxLng":16.320535},
    "Mariahilf":{"minLat":48.188303,"maxLat":48.202655,"minLng":16.337312,"maxLng":16.365997},
    "Neubau":{"minLat":48.195872,"maxLat":48.208578,"minLng":16.336887,"maxLng":16.361533},
    "Simmering":{"minLat":48.137973,"maxLat":48.187276,"minLng":16.395273,"maxLng":16.513779},
    "Favoriten":{"minLat":48.117898,"maxLat":48.18817,"minLng":16.331955,"maxLng":16.437013},
    "Hietzing":{"minLat":48.149458,"maxLat":48.207046,"minLng":16.181823,"maxLng":16.320132},
    "Meidling":{"minLat":48.155396,"maxLat":48.18846,"minLng":16.291829,"maxLng":16.349727},
    "Rudolfsheim-Fünfhaus":{"minLat":48.183709,"maxLat":48.207225,"minLng":16.310687,"maxLng":16.339393},
    "Margareten":{"minLat":48.179214,"maxLat":48.19692,"minLng":16.341734,"maxLng":16.368832},
    "Josefstadt":{"minLat":48.206311,"maxLat":48.215362,"minLng":16.338439,"maxLng":16.356504},
    "Wieden":{"minLat":48.183824,"maxLat":48.200715,"minLng":16.359361,"maxLng":16.381127},
    "Hernals":{"minLat":48.212142,"maxLat":48.258319,"minLng":16.24938,"maxLng":16.341987},
    "Ottakring":{"minLat":48.202861,"maxLat":48.227031,"minLng":16.253621,"maxLng":16.339252},
    "Döbling":{"minLat":48.231897,"maxLat":48.290471,"minLng":16.285066,"maxLng":16.37238},
    "Währing":{"minLat":48.21724,"maxLat":48.250971,"minLng":16.282357,"maxLng":16.353757}
  };

  function flyMapToSelected() {
    if (typeof map === 'undefined' || !map.fitBounds) return;
    if (selected.length === 0) return;
    let minLat = Infinity, maxLat = -Infinity;
    let minLng = Infinity, maxLng = -Infinity;
    selected.forEach(name => {
      const b = NB_BOUNDS[name];
      if (!b) return;
      minLat = Math.min(minLat, b.minLat);
      maxLat = Math.max(maxLat, b.maxLat);
      minLng = Math.min(minLng, b.minLng);
      maxLng = Math.max(maxLng, b.maxLng);
    });
    map.flyToBounds(
      [[minLat, minLng], [maxLat, maxLng]],
      { padding: [40, 40], duration: 1.2 }
    );
  }

  // ── UI ─────────────────────────────────────────────────────────────────────
  function buildList() {
    const container = document.getElementById('rcNbList');
    container.innerHTML = '';
    DATA.forEach((d, i) => {
      const color = PALETTE[i % PALETTE.length];
      const btn = document.createElement('button');
      btn.className = 'rc-nb-btn' + (selected.includes(d.name) ? ' active' : '');
      btn.innerHTML = `<span class="rc-nb-dot" style="background:${color}"></span>${d.name}`;
      btn.onclick = () => {
        if (selected.includes(d.name)) {
          selected = selected.filter(s => s !== d.name);
        } else {
          if (selected.length >= 4) selected.shift();
          selected.push(d.name);
        }
        buildList();
        buildLegend();
        draw();
        flyMapToSelected();
      };
      container.appendChild(btn);
    });
  }

  function buildLegend() {
    const legend = document.getElementById('rcLegend');
    legend.innerHTML = '';
    selected.forEach(name => {
      const color = PALETTE[selected.indexOf(name) % PALETTE.length];
      const item = document.createElement('div');
      item.className = 'rc-legend-item';
      item.innerHTML = `<div class="rc-legend-line" style="background:${color}"></div>${name}`;
      legend.appendChild(item);
    });
  }

  buildList();
  buildLegend();
  draw();

})();
