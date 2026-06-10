/* ── Scatter Plot — Price vs Transport / POI with Brushing & Linking ── */
(function () {

  // ── INJECT HTML ──────────────────────────────────────────────────────────
  document.head.insertAdjacentHTML('beforeend',
    '<link rel="stylesheet" href="/static/scatterplot.css">'
  );

  document.body.insertAdjacentHTML('beforeend', `
    <button id="scatter-toggle-btn">📍 Price vs Transport/POI</button>

    <div id="scatter-panel">
      <div class="sc-header">
        <div>
          <h2>Price vs Transport / POI</h2>
          <p id="sc-subtitle">Each dot = one neighbourhood · Click to highlight on map · Click choropleth to highlight here</p>
        </div>
        <button class="sc-close" id="scatter-close">✕</button>
      </div>
      <div class="sc-body">
        <div class="sc-controls">
          <div class="sc-control-group">
            <label>Y Axis</label>
            <div class="sc-axis-btns">
              <button class="sc-axis-btn active" id="axisTransport">Transport</button>
              <button class="sc-axis-btn" id="axisPOI">POI Density</button>
            </div>
          </div>
          <div class="sc-control-group">
            <label>Selected</label>
            <div class="sc-selected-box" id="scSelectedBox">
              <span style="color:#aaa;font-size:0.78rem;">Click a dot or neighbourhood</span>
            </div>
          </div>
          <div class="sc-control-group">
            <label>Price filter synced with map</label>
            <div class="sc-stat-box" id="scStats"></div>
          </div>
          <div class="sc-legend" id="scLegend"></div>
        </div>
        <div class="sc-chart-area">
          <canvas id="scatterCanvas"></canvas>
          <div class="sc-axis-x">Median price per night (€)</div>
        </div>
      </div>
    </div>
  `);

  // ── DATA ──────────────────────────────────────────────────────────────────
  const NB_DATA = [
    {name:"Leopoldstadt",price:109,transport:39.6,poi:82.5,rating:4.77,value:0.318,listings:1130},
    {name:"Landstraße",price:104,transport:43.1,poi:63.3,rating:4.8,value:0.288,listings:847},
    {name:"Innere Stadt",price:191,transport:53.4,poi:279.7,rating:4.8,value:0.405,listings:433},
    {name:"Brigittenau",price:77,transport:44.2,poi:57.6,rating:4.77,value:0.324,listings:444},
    {name:"Floridsdorf",price:89,transport:20.7,poi:19.6,rating:4.79,value:0.154,listings:190},
    {name:"Donaustadt",price:97,transport:22.2,poi:16.1,rating:4.83,value:0.152,listings:354},
    {name:"Liesing",price:67,transport:19.5,poi:11.5,rating:4.755,value:0.236,listings:172},
    {name:"Alsergrund",price:96,transport:46.1,poi:103.0,rating:4.8,value:0.360,listings:435},
    {name:"Penzing",price:87,transport:29.3,poi:36.7,rating:4.85,value:0.260,listings:329},
    {name:"Mariahilf",price:114,transport:37.1,poi:161.6,rating:4.81,value:0.352,listings:367},
    {name:"Neubau",price:106,transport:57.5,poi:191.2,rating:4.86,value:0.401,listings:393},
    {name:"Simmering",price:81,transport:32.4,poi:28.1,rating:4.695,value:0.188,listings:195},
    {name:"Favoriten",price:87,transport:42.5,poi:55.7,rating:4.74,value:0.302,listings:1096},
    {name:"Hietzing",price:111,transport:19.6,poi:21.7,rating:4.86,value:0.148,listings:102},
    {name:"Meidling",price:80,transport:35.9,poi:49.0,rating:4.75,value:0.305,listings:547},
    {name:"Rudolfsheim-Fünfhaus",price:79,transport:42.5,poi:74.3,rating:4.79,value:0.292,listings:748},
    {name:"Margareten",price:79,transport:39.1,poi:93.4,rating:4.79,value:0.337,listings:513},
    {name:"Josefstadt",price:117,transport:51.5,poi:145.5,rating:4.86,value:0.370,listings:177},
    {name:"Wieden",price:119,transport:52.3,poi:133.2,rating:4.87,value:0.367,listings:306},
    {name:"Hernals",price:79,transport:33.3,poi:67.8,rating:4.78,value:0.242,listings:344},
    {name:"Ottakring",price:77,transport:39.6,poi:70.1,rating:4.8,value:0.273,listings:597},
    {name:"Döbling",price:84,transport:25.8,poi:22.2,rating:4.84,value:0.226,listings:189},
    {name:"Währing",price:87,transport:34.7,poi:56.1,rating:4.81,value:0.260,listings:257}
  ];

  const COLORS = [
    '#f0a500','#4ecdc4','#ff6b9d','#a78bfa','#34d399','#fb923c',
    '#60a5fa','#f472b6','#facc15','#38bdf8','#4ade80','#f87171',
    '#c084fc','#2dd4bf','#fbbf24','#818cf8','#86efac','#fca5a5',
    '#67e8f9','#a3e635','#fde68a','#bfdbfe','#ddd6fe'
  ];

  // ── STATE ─────────────────────────────────────────────────────────────────
  let yAxis = 'transport';
  let selectedNb = null;
  let maxPrice = 1000;
  let tooltip = null;

  // ── APPSTATE INTEGRATION ──────────────────────────────────────────────────
  if (!window.AppState) {
    window.AppState = { selectedNeighbourhood: null, maxPrice: 1000, listeners: [] };
  }

  window.AppState.listeners.push(() => {
    selectedNb = window.AppState.selectedNeighbourhood;
    maxPrice = window.AppState.maxPrice || 1000;
    drawChart();
    updateSelectedBox();
  });

  // sync price slider
  const priceSlider = document.getElementById('priceFilter');
  if (priceSlider) {
    priceSlider.addEventListener('input', () => {
      maxPrice = parseFloat(priceSlider.value);
      if (window.AppState) window.AppState.maxPrice = maxPrice;
      drawChart();
    });
  }

  // ── TOGGLE ────────────────────────────────────────────────────────────────
  const panel = document.getElementById('scatter-panel');
  document.getElementById('scatter-toggle-btn').addEventListener('click', () => {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) setTimeout(drawChart, 50);
  });
  document.getElementById('scatter-close').addEventListener('click', () => {
    panel.classList.remove('open');
  });

  // ── AXIS TOGGLE ───────────────────────────────────────────────────────────
  document.getElementById('axisTransport').addEventListener('click', () => {
    yAxis = 'transport';
    document.getElementById('axisTransport').classList.add('active');
    document.getElementById('axisPOI').classList.remove('active');
    drawChart();
  });
  document.getElementById('axisPOI').addEventListener('click', () => {
    yAxis = 'poi';
    document.getElementById('axisPOI').classList.add('active');
    document.getElementById('axisTransport').classList.remove('active');
    drawChart();
  });

  // ── LEGEND ────────────────────────────────────────────────────────────────
  function buildLegend() {
    const legend = document.getElementById('scLegend');
    legend.innerHTML = NB_DATA.map((d, i) =>
      `<div class="sc-legend-item" data-nb="${d.name}" style="cursor:pointer;" onclick="window._scSelectNb('${d.name}')">
        <span class="sc-legend-dot" style="background:${COLORS[i]}"></span>${d.name}
      </div>`
    ).join('');
  }

  window._scSelectNb = function(name) {
    selectedNb = selectedNb === name ? null : name;
    if (window.AppState) {
      window.AppState.selectedNeighbourhood = selectedNb;
      window.AppState.listeners.forEach(fn => fn());
    }
    drawChart();
    updateSelectedBox();
    flyToNeighbourhood(name);
  };

  function updateSelectedBox() {
    const box = document.getElementById('scSelectedBox');
    if (selectedNb) {
      const nb = NB_DATA.find(d => d.name === selectedNb);
      const i = NB_DATA.indexOf(nb);
      box.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;border-radius:50%;background:${COLORS[i]};flex-shrink:0;"></span>
          <strong style="font-size:0.82rem;">${selectedNb}</strong>
        </div>
        <div style="font-size:0.75rem;color:#555;margin-top:4px;">
          €${nb.price}/night · ⭐${nb.rating} · ${nb.listings} listings
        </div>
      `;
    } else {
      box.innerHTML = '<span style="color:#aaa;font-size:0.78rem;">Click a dot or neighbourhood</span>';
    }
  }

  // ── FLY MAP TO NEIGHBOURHOOD ──────────────────────────────────────────────
  const NB_BOUNDS = {
    "Leopoldstadt":{"minLat":48.165083,"maxLat":48.236342,"minLng":16.367451,"maxLng":16.498464},
    "Landstraße":{"minLat":48.175369,"maxLat":48.213175,"minLng":16.375044,"maxLng":16.43109},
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

  function flyToNeighbourhood(name) {
    if (typeof map === 'undefined' || !map.flyToBounds) return;
    const b = NB_BOUNDS[name];
    if (!b) return;
    map.flyToBounds([[b.minLat, b.minLng],[b.maxLat, b.maxLng]], { padding:[40,40], duration:1.2 });
  }

  // ── CANVAS DRAW ───────────────────────────────────────────────────────────
  function drawChart() {
    const canvas = document.getElementById('scatterCanvas');
    if (!canvas) return;

    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth - 20;
    canvas.height = parent.clientHeight - 60;

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const PAD = { top: 20, right: 30, bottom: 50, left: 60 };

    const filtered = NB_DATA.filter(d => d.price <= maxPrice);

    const xMin = 50, xMax = 210;
    const yVals = filtered.map(d => yAxis === 'transport' ? d.transport : d.poi);
    const yMin = 0;
    const yMax = Math.max(...yVals) * 1.15;

    function toX(v) { return PAD.left + (v - xMin) / (xMax - xMin) * (W - PAD.left - PAD.right); }
    function toY(v) { return H - PAD.bottom - (v - yMin) / (yMax - yMin) * (H - PAD.top - PAD.bottom); }

    ctx.clearRect(0, 0, W, H);

    // grid
    ctx.strokeStyle = 'rgba(0,0,0,0.07)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = PAD.top + (H - PAD.top - PAD.bottom) * i / 5;
      ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(W - PAD.right, y); ctx.stroke();
    }
    for (let x = 50; x <= 210; x += 25) {
      ctx.beginPath(); ctx.moveTo(toX(x), PAD.top); ctx.lineTo(toX(x), H - PAD.bottom); ctx.stroke();
    }

    // axis labels
    ctx.fillStyle = '#333';
    ctx.font = '11px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    for (let x = 50; x <= 200; x += 25) {
      ctx.fillText('€' + x, toX(x), H - PAD.bottom + 16);
    }
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const val = yMin + (yMax - yMin) * (1 - i / 5);
      ctx.fillText(val.toFixed(0), PAD.left - 6, PAD.top + (H - PAD.top - PAD.bottom) * i / 5 + 4);
    }

    // Y axis label
    ctx.save();
    ctx.translate(14, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#555';
    ctx.font = '11px DM Sans, sans-serif';
    ctx.fillText(yAxis === 'transport' ? 'Avg transport stops (500m)' : 'Avg POI count (500m)', 0, 0);
    ctx.restore();

    // dots
    filtered.forEach((d, i) => {
      const globalIdx = NB_DATA.indexOf(d);
      const x = toX(d.price);
      const y = toY(yAxis === 'transport' ? d.transport : d.poi);
      const isSelected = selectedNb === d.name;
      const isGreyed = selectedNb && !isSelected;
      const color = COLORS[globalIdx];
      const r = isSelected ? 12 : 8;

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = isGreyed ? 'rgba(200,200,200,0.4)' : color + (isSelected ? 'ff' : 'cc');
      ctx.fill();
      ctx.strokeStyle = isGreyed ? 'rgba(180,180,180,0.3)' : color;
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.stroke();

      // label for selected
      if (isSelected) {
        ctx.fillStyle = '#1a1a2e';
        ctx.font = '500 11px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.name, x, y - r - 6);
      }
    });

    // store for tooltip/click
    canvas._data = filtered;
    canvas._toX = toX;
    canvas._toY = toY;
    canvas._yAxis = yAxis;

    updateStats(filtered);
  }

  function updateStats(filtered) {
    const box = document.getElementById('scStats');
    if (!filtered.length) { box.innerHTML = ''; return; }
    const shown = filtered.length;
    const avgPrice = (filtered.reduce((s,d) => s+d.price, 0) / shown).toFixed(0);
    const avgY = yAxis === 'transport'
      ? (filtered.reduce((s,d) => s+d.transport, 0) / shown).toFixed(1)
      : (filtered.reduce((s,d) => s+d.poi, 0) / shown).toFixed(1);
    box.innerHTML = `
      <div class="sc-stat"><span>Showing</span><strong>${shown} neighbourhoods</strong></div>
      <div class="sc-stat"><span>Avg price</span><strong>€${avgPrice}</strong></div>
      <div class="sc-stat"><span>Avg ${yAxis === 'transport' ? 'transport' : 'POI'}</span><strong>${avgY}</strong></div>
    `;
  }

  // ── TOOLTIP & CLICK ───────────────────────────────────────────────────────
  function setupInteraction() {
    const canvas = document.getElementById('scatterCanvas');
    if (!canvas) return;

    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.className = 'sc-tooltip';
      document.body.appendChild(tooltip);
    }

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const data = canvas._data;
      if (!data) return;

      let found = null;
      for (const d of data) {
        const x = canvas._toX(d.price);
        const y = canvas._toY(canvas._yAxis === 'transport' ? d.transport : d.poi);
        const dist = Math.sqrt((mx-x)**2 + (my-y)**2);
        if (dist <= 14) { found = d; break; }
      }

      if (found) {
        canvas.style.cursor = 'pointer';
        tooltip.style.display = 'block';
        const ttW = 200, ttH = 100;
        const flipX = e.clientX + ttW + 12 > window.innerWidth;
        const flipY = e.clientY + ttH > window.innerHeight;
        tooltip.style.left = flipX ? (e.clientX - ttW - 12) + 'px' : (e.clientX + 12) + 'px';
        tooltip.style.top = flipY ? (e.clientY - ttH) + 'px' : (e.clientY - 10) + 'px';
        tooltip.innerHTML = `
          <strong>${found.name}</strong>
          <div>💰 €${found.price}/night</div>
          <div>🚇 Transport: ${found.transport.toFixed(1)}</div>
          <div>📍 POI: ${found.poi.toFixed(0)}</div>
          <div>⭐ ${found.rating} · ${found.listings} listings</div>
        `;
      } else {
        canvas.style.cursor = 'default';
        tooltip.style.display = 'none';
      }
    });

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const data = canvas._data;
      if (!data) return;

      for (const d of data) {
        const x = canvas._toX(d.price);
        const y = canvas._toY(canvas._yAxis === 'transport' ? d.transport : d.poi);
        const dist = Math.sqrt((mx-x)**2 + (my-y)**2);
        if (dist <= 14) {
          window._scSelectNb(d.name);
          return;
        }
      }
      // click on empty = deselect
      window._scSelectNb(selectedNb || '');
    });

    canvas.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.style.display = 'none';
      canvas.style.cursor = 'default';
    });
  }

  // ── INIT ──────────────────────────────────────────────────────────────────
  buildLegend();
  setupInteraction();
  window.addEventListener('resize', () => {
    if (panel.classList.contains('open')) drawChart();
  });

})();
