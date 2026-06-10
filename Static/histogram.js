/* ── Stacked Histogram — Price Distribution by Room Type ── */
(function () {

  // ── INJECT HTML ──────────────────────────────────────────────────────────
  document.head.insertAdjacentHTML('beforeend',
    '<link rel="stylesheet" href="/static/histogram.css">'
  );

  document.body.insertAdjacentHTML('beforeend', `
    <button id="hist-toggle-btn">📊 Price Distribution</button>

    <div id="hist-panel">
      <div class="hc-header">
        <div>
          <h2>Price Distribution by Room Type</h2>
          <p>How listings are distributed across price ranges · Stacked by room type</p>
        </div>
        <button class="hc-close" id="hist-close">✕</button>
      </div>
      <div class="hc-body">
        <div class="hc-controls">
          <div class="hc-control-group">
            <label>View Mode</label>
            <div class="hc-mode-btns">
              <button class="hc-mode-btn active" id="modeStacked">Stacked</button>
              <button class="hc-mode-btn" id="modeGrouped">Grouped</button>
              <button class="hc-mode-btn" id="modePct">100% Stacked</button>
            </div>
          </div>
          <div class="hc-control-group">
            <label>Room Types</label>
            <div id="hcRoomToggles"></div>
          </div>
          <div class="hc-control-group">
            <label>Filter by Neighbourhood</label>
            <select id="hcNbSelect">
              <option value="all">All Vienna</option>
            </select>
          </div>
          <div class="hc-stat-box" id="hcStats"></div>
          <div class="hc-legend" id="hcLegend"></div>
        </div>
        <div class="hc-chart-area">
          <canvas id="histCanvas"></canvas>
          <div class="hc-axis-x">Price per night (€)</div>
        </div>
      </div>
    </div>
  `);

  // ── DATA ─────────────────────────────────────────────────────────────────
  const BINS_DATA = [{"price_bin":"0-50","Entire home/apt":475,"Hotel room":0,"Private room":532,"Shared room":42},{"price_bin":"50-100","Entire home/apt":4180,"Hotel room":7,"Private room":395,"Shared room":18},{"price_bin":"100-150","Entire home/apt":2246,"Hotel room":7,"Private room":101,"Shared room":0},{"price_bin":"150-200","Entire home/apt":1052,"Hotel room":5,"Private room":43,"Shared room":0},{"price_bin":"200-250","Entire home/apt":428,"Hotel room":0,"Private room":15,"Shared room":0},{"price_bin":"250-300","Entire home/apt":219,"Hotel room":1,"Private room":14,"Shared room":0},{"price_bin":"300-350","Entire home/apt":132,"Hotel room":1,"Private room":11,"Shared room":0},{"price_bin":"350-400","Entire home/apt":66,"Hotel room":0,"Private room":7,"Shared room":0},{"price_bin":"400-450","Entire home/apt":50,"Hotel room":1,"Private room":8,"Shared room":0},{"price_bin":"450-500","Entire home/apt":25,"Hotel room":0,"Private room":4,"Shared room":0},{"price_bin":"500-550","Entire home/apt":22,"Hotel room":0,"Private room":0,"Shared room":0},{"price_bin":"550-600","Entire home/apt":15,"Hotel room":0,"Private room":1,"Shared room":0},{"price_bin":"600-650","Entire home/apt":9,"Hotel room":0,"Private room":1,"Shared room":0},{"price_bin":"650-700","Entire home/apt":9,"Hotel room":0,"Private room":2,"Shared room":0},{"price_bin":"700-750","Entire home/apt":4,"Hotel room":0,"Private room":0,"Shared room":0},{"price_bin":"750-800","Entire home/apt":2,"Hotel room":0,"Private room":0,"Shared room":0},{"price_bin":"800-850","Entire home/apt":10,"Hotel room":0,"Private room":1,"Shared room":0},{"price_bin":"850-900","Entire home/apt":4,"Hotel room":0,"Private room":0,"Shared room":0}];

  const NB_DETAIL = [{"neighbourhood_cleansed": "Alsergrund", "price_bin": "0-50", "Entire home/apt": 12.0, "Hotel room": 0.0, "Private room": 7.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "100-150", "Entire home/apt": 88.0, "Hotel room": 0.0, "Private room": 6.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "150-200", "Entire home/apt": 52.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "200-250", "Entire home/apt": 23.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "250-300", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "300-350", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "350-400", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "400-450", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "50-100", "Entire home/apt": 184.0, "Hotel room": 1.0, "Private room": 23.0, "Shared room": 4.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Alsergrund", "price_bin": "550-600", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "0-50", "Entire home/apt": 19.0, "Hotel room": 0.0, "Private room": 32.0, "Shared room": 1.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "100-150", "Entire home/apt": 89.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "150-200", "Entire home/apt": 26.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "200-250", "Entire home/apt": 8.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "250-300", "Entire home/apt": 5.0, "Hotel room": 1.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "300-350", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "350-400", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "400-450", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "50-100", "Entire home/apt": 238.0, "Hotel room": 0.0, "Private room": 11.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "550-600", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "600-650", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Brigittenau", "price_bin": "800-850", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "0-50", "Entire home/apt": 16.0, "Hotel room": 0.0, "Private room": 21.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "100-150", "Entire home/apt": 82.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "150-200", "Entire home/apt": 41.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "200-250", "Entire home/apt": 7.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "250-300", "Entire home/apt": 7.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "300-350", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "350-400", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "400-450", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "450-500", "Entire home/apt": 0.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "50-100", "Entire home/apt": 145.0, "Hotel room": 0.0, "Private room": 12.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "500-550", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "550-600", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "600-650", "Entire home/apt": 0.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "700-750", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Donaustadt", "price_bin": "800-850", "Entire home/apt": 0.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "0-50", "Entire home/apt": 8.0, "Hotel room": 0.0, "Private room": 11.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "100-150", "Entire home/apt": 43.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "150-200", "Entire home/apt": 10.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "200-250", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "250-300", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "300-350", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "350-400", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "50-100", "Entire home/apt": 84.0, "Hotel room": 0.0, "Private room": 14.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Döbling", "price_bin": "800-850", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "0-50", "Entire home/apt": 46.0, "Hotel room": 0.0, "Private room": 37.0, "Shared room": 5.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "100-150", "Entire home/apt": 290.0, "Hotel room": 2.0, "Private room": 11.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "150-200", "Entire home/apt": 78.0, "Hotel room": 2.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "200-250", "Entire home/apt": 21.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "250-300", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "300-350", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "350-400", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "50-100", "Entire home/apt": 549.0, "Hotel room": 0.0, "Private room": 32.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "550-600", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "600-650", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "650-700", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "700-750", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Favoriten", "price_bin": "800-850", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "0-50", "Entire home/apt": 13.0, "Hotel room": 0.0, "Private room": 36.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "100-150", "Entire home/apt": 35.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "150-200", "Entire home/apt": 16.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "200-250", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "250-300", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "300-350", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "400-450", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "50-100", "Entire home/apt": 68.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Floridsdorf", "price_bin": "650-700", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "0-50", "Entire home/apt": 34.0, "Hotel room": 0.0, "Private room": 26.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "100-150", "Entire home/apt": 54.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "150-200", "Entire home/apt": 19.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "200-250", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "250-300", "Entire home/apt": 12.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "300-350", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "50-100", "Entire home/apt": 160.0, "Hotel room": 0.0, "Private room": 22.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "750-800", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hernals", "price_bin": "850-900", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "0-50", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 6.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "100-150", "Entire home/apt": 21.0, "Hotel room": 1.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "150-200", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "200-250", "Entire home/apt": 12.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "250-300", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "300-350", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "350-400", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "400-450", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Hietzing", "price_bin": "50-100", "Entire home/apt": 34.0, "Hotel room": 0.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "0-50", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 1.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "100-150", "Entire home/apt": 80.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "150-200", "Entire home/apt": 102.0, "Hotel room": 1.0, "Private room": 6.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "200-250", "Entire home/apt": 56.0, "Hotel room": 0.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "250-300", "Entire home/apt": 59.0, "Hotel room": 0.0, "Private room": 6.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "300-350", "Entire home/apt": 26.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "350-400", "Entire home/apt": 8.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "400-450", "Entire home/apt": 15.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "450-500", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "50-100", "Entire home/apt": 24.0, "Hotel room": 0.0, "Private room": 6.0, "Shared room": 5.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "500-550", "Entire home/apt": 7.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "550-600", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "600-650", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "750-800", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Innere Stadt", "price_bin": "800-850", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "0-50", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "100-150", "Entire home/apt": 45.0, "Hotel room": 0.0, "Private room": 6.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "150-200", "Entire home/apt": 18.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "200-250", "Entire home/apt": 11.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "250-300", "Entire home/apt": 10.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "300-350", "Entire home/apt": 7.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "350-400", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "400-450", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "450-500", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "50-100", "Entire home/apt": 51.0, "Hotel room": 0.0, "Private room": 11.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Josefstadt", "price_bin": "800-850", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "0-50", "Entire home/apt": 22.0, "Hotel room": 0.0, "Private room": 31.0, "Shared room": 8.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "100-150", "Entire home/apt": 211.0, "Hotel room": 0.0, "Private room": 7.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "150-200", "Entire home/apt": 128.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "200-250", "Entire home/apt": 44.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "250-300", "Entire home/apt": 16.0, "Hotel room": 0.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "300-350", "Entire home/apt": 10.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "350-400", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "400-450", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "450-500", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "50-100", "Entire home/apt": 308.0, "Hotel room": 0.0, "Private room": 33.0, "Shared room": 1.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "550-600", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Landstraße", "price_bin": "650-700", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "0-50", "Entire home/apt": 30.0, "Hotel room": 0.0, "Private room": 43.0, "Shared room": 9.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "100-150", "Entire home/apt": 304.0, "Hotel room": 0.0, "Private room": 7.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "150-200", "Entire home/apt": 154.0, "Hotel room": 0.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "200-250", "Entire home/apt": 67.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "250-300", "Entire home/apt": 27.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "300-350", "Entire home/apt": 24.0, "Hotel room": 0.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "350-400", "Entire home/apt": 8.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "400-450", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 5.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "450-500", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "50-100", "Entire home/apt": 369.0, "Hotel room": 0.0, "Private room": 46.0, "Shared room": 3.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "550-600", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "650-700", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "700-750", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "800-850", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Leopoldstadt", "price_bin": "850-900", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Liesing", "price_bin": "0-50", "Entire home/apt": 17.0, "Hotel room": 0.0, "Private room": 46.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Liesing", "price_bin": "100-150", "Entire home/apt": 20.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Liesing", "price_bin": "150-200", "Entire home/apt": 7.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Liesing", "price_bin": "200-250", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Liesing", "price_bin": "250-300", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Liesing", "price_bin": "50-100", "Entire home/apt": 68.0, "Hotel room": 0.0, "Private room": 6.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "0-50", "Entire home/apt": 29.0, "Hotel room": 0.0, "Private room": 49.0, "Shared room": 8.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "100-150", "Entire home/apt": 103.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "150-200", "Entire home/apt": 52.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "200-250", "Entire home/apt": 17.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "250-300", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "300-350", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "350-400", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "50-100", "Entire home/apt": 205.0, "Hotel room": 0.0, "Private room": 33.0, "Shared room": 5.0}, {"neighbourhood_cleansed": "Margareten", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "0-50", "Entire home/apt": 11.0, "Hotel room": 0.0, "Private room": 10.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "100-150", "Entire home/apt": 99.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "150-200", "Entire home/apt": 63.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "200-250", "Entire home/apt": 24.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "250-300", "Entire home/apt": 12.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "300-350", "Entire home/apt": 3.0, "Hotel room": 1.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "350-400", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "400-450", "Entire home/apt": 4.0, "Hotel room": 1.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "50-100", "Entire home/apt": 102.0, "Hotel room": 0.0, "Private room": 19.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "500-550", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "600-650", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Mariahilf", "price_bin": "650-700", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "0-50", "Entire home/apt": 40.0, "Hotel room": 0.0, "Private room": 11.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "100-150", "Entire home/apt": 111.0, "Hotel room": 0.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "150-200", "Entire home/apt": 22.0, "Hotel room": 0.0, "Private room": 3.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "200-250", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "250-300", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "300-350", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "350-400", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "400-450", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "50-100", "Entire home/apt": 304.0, "Hotel room": 0.0, "Private room": 24.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "600-650", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Meidling", "price_bin": "850-900", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "0-50", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 10.0, "Shared room": 1.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "100-150", "Entire home/apt": 103.0, "Hotel room": 4.0, "Private room": 10.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "150-200", "Entire home/apt": 54.0, "Hotel room": 2.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "200-250", "Entire home/apt": 20.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "250-300", "Entire home/apt": 10.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "300-350", "Entire home/apt": 12.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "350-400", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "400-450", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "50-100", "Entire home/apt": 130.0, "Hotel room": 6.0, "Private room": 18.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Neubau", "price_bin": "600-650", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "0-50", "Entire home/apt": 70.0, "Hotel room": 0.0, "Private room": 42.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "100-150", "Entire home/apt": 98.0, "Hotel room": 0.0, "Private room": 6.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "150-200", "Entire home/apt": 39.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "200-250", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "250-300", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "300-350", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "350-400", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "50-100", "Entire home/apt": 307.0, "Hotel room": 0.0, "Private room": 16.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Ottakring", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "0-50", "Entire home/apt": 13.0, "Hotel room": 0.0, "Private room": 26.0, "Shared room": 1.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "100-150", "Entire home/apt": 67.0, "Hotel room": 0.0, "Private room": 11.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "150-200", "Entire home/apt": 22.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "200-250", "Entire home/apt": 14.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "250-300", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "300-350", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "350-400", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "50-100", "Entire home/apt": 146.0, "Hotel room": 0.0, "Private room": 16.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "500-550", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "600-650", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Penzing", "price_bin": "650-700", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "0-50", "Entire home/apt": 66.0, "Hotel room": 0.0, "Private room": 26.0, "Shared room": 7.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "100-150", "Entire home/apt": 123.0, "Hotel room": 0.0, "Private room": 13.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "150-200", "Entire home/apt": 56.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "200-250", "Entire home/apt": 18.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "250-300", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "300-350", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "350-400", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "400-450", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "450-500", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "50-100", "Entire home/apt": 397.0, "Hotel room": 0.0, "Private room": 23.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "500-550", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Rudolfsheim-Fünfhaus", "price_bin": "550-600", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Simmering", "price_bin": "0-50", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 23.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Simmering", "price_bin": "100-150", "Entire home/apt": 41.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Simmering", "price_bin": "150-200", "Entire home/apt": 13.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Simmering", "price_bin": "200-250", "Entire home/apt": 9.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Simmering", "price_bin": "250-300", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Simmering", "price_bin": "400-450", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Simmering", "price_bin": "50-100", "Entire home/apt": 97.0, "Hotel room": 0.0, "Private room": 4.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "0-50", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 19.0, "Shared room": 1.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "100-150", "Entire home/apt": 83.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "150-200", "Entire home/apt": 60.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "200-250", "Entire home/apt": 22.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "250-300", "Entire home/apt": 10.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "300-350", "Entire home/apt": 5.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "350-400", "Entire home/apt": 6.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "400-450", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "450-500", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "50-100", "Entire home/apt": 76.0, "Hotel room": 0.0, "Private room": 9.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "550-600", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "650-700", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 2.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Wieden", "price_bin": "700-750", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "0-50", "Entire home/apt": 4.0, "Hotel room": 0.0, "Private room": 19.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "100-150", "Entire home/apt": 56.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "150-200", "Entire home/apt": 14.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "200-250", "Entire home/apt": 12.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "250-300", "Entire home/apt": 2.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "300-350", "Entire home/apt": 3.0, "Hotel room": 0.0, "Private room": 1.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "50-100", "Entire home/apt": 134.0, "Hotel room": 0.0, "Private room": 10.0, "Shared room": 0.0}, {"neighbourhood_cleansed": "Währing", "price_bin": "550-600", "Entire home/apt": 1.0, "Hotel room": 0.0, "Private room": 0.0, "Shared room": 0.0}];

  const ROOM_TYPES = ['Entire home/apt', 'Private room', 'Hotel room', 'Shared room'];
  const ROOM_COLORS = {
    'Entire home/apt': '#4ecdc4',
    'Private room':    '#f0a500',
    'Hotel room':      '#a78bfa',
    'Shared room':     '#f87171'
  };

  const NEIGHBOURHOODS = [...new Set(NB_DETAIL.map(d => d.neighbourhood_cleansed))].sort();
  const PRICE_BINS = BINS_DATA.map(d => d.price_bin);

  // ── STATE ─────────────────────────────────────────────────────────────────
  let activeRooms = new Set(ROOM_TYPES);
  let selectedNb = 'all';
  let mode = 'stacked'; // stacked | grouped | pct
  let tooltip = null;

  // ── TOGGLE ────────────────────────────────────────────────────────────────
  const panel = document.getElementById('hist-panel');
  document.getElementById('hist-toggle-btn').addEventListener('click', () => {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) setTimeout(drawChart, 50);
  });
  document.getElementById('hist-close').addEventListener('click', () => {
    panel.classList.remove('open');
  });

  // ── BUILD UI ──────────────────────────────────────────────────────────────
  function buildControls() {
    // Room toggles
    const container = document.getElementById('hcRoomToggles');
    ROOM_TYPES.forEach(rt => {
      const btn = document.createElement('button');
      btn.className = 'hc-room-btn active';
      btn.style.borderColor = ROOM_COLORS[rt];
      btn.style.color = ROOM_COLORS[rt];
      btn.innerHTML = `<span class="hc-room-dot" style="background:${ROOM_COLORS[rt]}"></span>${rt}`;
      btn.onclick = () => {
        if (activeRooms.has(rt)) {
          if (activeRooms.size > 1) { activeRooms.delete(rt); btn.classList.remove('active'); btn.style.opacity = '0.4'; }
        } else {
          activeRooms.add(rt); btn.classList.add('active'); btn.style.opacity = '1';
        }
        drawChart();
      };
      container.appendChild(btn);
    });

    // Neighbourhood dropdown
    const sel = document.getElementById('hcNbSelect');
    NEIGHBOURHOODS.forEach(nb => {
      const opt = document.createElement('option');
      opt.value = nb;
      opt.textContent = nb;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => { selectedNb = sel.value; drawChart(); updateStats(); });

    // Mode buttons
    document.getElementById('modeStacked').onclick = () => { mode = 'stacked'; setActiveMode('modeStacked'); drawChart(); };
    document.getElementById('modeGrouped').onclick = () => { mode = 'grouped'; setActiveMode('modeGrouped'); drawChart(); };
    document.getElementById('modePct').onclick    = () => { mode = 'pct';     setActiveMode('modePct');     drawChart(); };

    // Legend
    buildLegend();
  }

  function setActiveMode(id) {
    ['modeStacked','modeGrouped','modePct'].forEach(i => {
      document.getElementById(i).classList.toggle('active', i === id);
    });
  }

  function buildLegend() {
    const legend = document.getElementById('hcLegend');
    legend.innerHTML = '';
    ROOM_TYPES.forEach(rt => {
      const item = document.createElement('div');
      item.className = 'hc-legend-item';
      item.innerHTML = `<span class="hc-legend-dot" style="background:${ROOM_COLORS[rt]}"></span>${rt}`;
      legend.appendChild(item);
    });
  }

  // ── GET DATA ──────────────────────────────────────────────────────────────
  function getData() {
    if (selectedNb === 'all') {
      return PRICE_BINS.map((bin, i) => {
        const row = { bin };
        ROOM_TYPES.forEach(rt => row[rt] = BINS_DATA[i][rt] || 0);
        return row;
      });
    } else {
      return PRICE_BINS.map(bin => {
        const row = { bin };
        ROOM_TYPES.forEach(rt => row[rt] = 0);
        const match = NB_DETAIL.filter(d => d.neighbourhood_cleansed === selectedNb && d.price_bin === bin);
        match.forEach(d => {
          ROOM_TYPES.forEach(rt => { row[rt] += d[rt] || 0; });
        });
        return row;
      });
    }
  }

  // ── DRAW ──────────────────────────────────────────────────────────────────
  function drawChart() {
    const canvas = document.getElementById('histCanvas');
    if (!canvas) return;

    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth - 20;
    canvas.height = parent.clientHeight - 60;

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const PAD = { top: 30, right: 20, bottom: 50, left: 60 };

    const data = getData();
    const activeRoomList = ROOM_TYPES.filter(rt => activeRooms.has(rt));

    // compute max Y
    let maxY = 0;
    data.forEach(row => {
      if (mode === 'grouped') {
        maxY = Math.max(maxY, ...activeRoomList.map(rt => row[rt]));
      } else if (mode === 'pct') {
        maxY = 100;
      } else {
        maxY = Math.max(maxY, activeRoomList.reduce((s, rt) => s + row[rt], 0));
      }
    });

    const chartW = W - PAD.left - PAD.right;
    const chartH = H - PAD.top - PAD.bottom;
    const binW = chartW / data.length;
    const barPad = 4;

    ctx.clearRect(0, 0, W, H);

    // grid
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = PAD.top + chartH * (1 - i / 5);
      ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(W - PAD.right, y); ctx.stroke();
      ctx.fillStyle = '#333333';
      ctx.font = '11px DM Sans, sans-serif';
      ctx.textAlign = 'right';
      const label = mode === 'pct' ? `${(maxY * i / 5).toFixed(0)}%` : Math.round(maxY * i / 5).toLocaleString();
      ctx.fillText(label, PAD.left - 6, y + 4);
    }

    // bars
    data.forEach((row, bi) => {
      const x0 = PAD.left + bi * binW + barPad / 2;
      const bw = binW - barPad;

      if (mode === 'grouped') {
        const gw = bw / activeRoomList.length;
        activeRoomList.forEach((rt, ri) => {
          const val = row[rt];
          const bh = (val / maxY) * chartH;
          const bx = x0 + ri * gw;
          const by = PAD.top + chartH - bh;
          ctx.fillStyle = ROOM_COLORS[rt] + 'cc';
          ctx.fillRect(bx, by, gw - 1, bh);
        });
      } else {
        const total = activeRoomList.reduce((s, rt) => s + row[rt], 0);
        let yOff = 0;
        activeRoomList.forEach(rt => {
          const val = row[rt];
          const pct = mode === 'pct' ? (total > 0 ? val / total * 100 : 0) : val;
          const bh = (pct / maxY) * chartH;
          const by = PAD.top + chartH - yOff - bh;
          ctx.fillStyle = ROOM_COLORS[rt] + 'cc';
          ctx.fillRect(x0, by, bw, bh);
          yOff += bh;
        });
      }

      // x label every 2 bins
      if (bi % 2 === 0) {
        ctx.fillStyle = '#333333';
        ctx.font = '10px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('€' + row.bin.split('-')[0], PAD.left + bi * binW + binW / 2, H - PAD.bottom + 16);
      }
    });

    // Y axis label
    ctx.save();
    ctx.translate(14, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#333333';
    ctx.font = '11px DM Sans, sans-serif';
    ctx.fillText(mode === 'pct' ? 'Share (%)' : 'Number of Listings', 0, 0);
    ctx.restore();

    // store for tooltip
    canvas._data = data;
    canvas._PAD = PAD;
    canvas._binW = binW;
    canvas._chartH = chartH;
    canvas._maxY = maxY;
    canvas._activeRooms = activeRoomList;

    updateStats();
  }

  function updateStats() {
    const data = getData();
    const activeRoomList = ROOM_TYPES.filter(rt => activeRooms.has(rt));
    const total = data.reduce((s, row) => s + activeRoomList.reduce((ss, rt) => ss + row[rt], 0), 0);
    const peakBin = data.reduce((best, row) => {
      const count = activeRoomList.reduce((s, rt) => s + row[rt], 0);
      return count > best.count ? { bin: row.bin, count } : best;
    }, { bin: '', count: 0 });

    document.getElementById('hcStats').innerHTML = `
      <div class="hc-stat"><span>Total Listings</span><strong>${total.toLocaleString()}</strong></div>
      <div class="hc-stat"><span>Peak Range</span><strong>€${peakBin.bin}</strong></div>
      <div class="hc-stat"><span>Peak Count</span><strong>${peakBin.count.toLocaleString()}</strong></div>
    `;
  }

  // ── TOOLTIP ───────────────────────────────────────────────────────────────
  function setupTooltip() {
    const canvas = document.getElementById('histCanvas');
    if (!canvas) return;

    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.className = 'hc-tooltip';
      document.body.appendChild(tooltip);
    }

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const data = canvas._data;
      const PAD = canvas._PAD;
      const binW = canvas._binW;
      if (!data || !PAD) return;

      const bi = Math.floor((mx - PAD.left) / binW);
      if (bi < 0 || bi >= data.length) { tooltip.style.display = 'none'; return; }

      const row = data[bi];
      const activeRoomList = canvas._activeRooms || [];
      const total = activeRoomList.reduce((s, rt) => s + row[rt], 0);

      tooltip.style.display = 'block';
      tooltip.style.left = (e.clientX + 12) + 'px';
      tooltip.style.top = (e.clientY - 10) + 'px';

      let html = `<strong>€${row.bin}/night</strong><div class="hc-tt-total">Total: ${total.toLocaleString()}</div>`;
      activeRoomList.forEach(rt => {
        const pct = total > 0 ? (row[rt] / total * 100).toFixed(1) : 0;
        html += `<div class="hc-tt-row"><span class="hc-tt-dot" style="background:${ROOM_COLORS[rt]}"></span>${rt}: ${row[rt].toLocaleString()} (${pct}%)</div>`;
      });
      tooltip.innerHTML = html;
    });

    canvas.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.style.display = 'none';
    });
  }

  // ── INIT ──────────────────────────────────────────────────────────────────
  buildControls();
  setupTooltip();
  window.addEventListener('resize', () => {
    if (panel.classList.contains('open')) drawChart();
  });

})();
