const metricConfig = {
    median_price: {
        label: "Median Price (€)",
        colors: ["#fff5f0", "#fc8a6a", "#cb181d"],
        decimals: 0,
        tickStep: 10
    },
    median_rating: {
        label: "Median Rating",
        colors: ["#f2f0f7", "#9e9ac8", "#3f007d"],
        decimals: 2,
        tickStep: 0.05
    },
    median_transport_distance_m: {
        label: "Transport Distance (m)",
        colors: ["#fff5eb", "#fd8d3c", "#8c2d04"],
        decimals: 0,
        tickStep: 10
    },
    avg_poi_count_500m: {
        label: "POI Count (500m)",
        colors: ["#f7fbff", "#6baed6", "#084594"],
        decimals: 1,
        tickStep: 25
    }
};

let neighbourhoodData = null;
let choroplethLayer = null;

function getColor(value, min, max, colors) {
    const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
    const [c0, c1, c2] = colors.map(hexToRgb);
    let r, g, b;
    if (t < 0.5) {
        const s = t / 0.5;
        r = Math.round(c0.r + s * (c1.r - c0.r));
        g = Math.round(c0.g + s * (c1.g - c0.g));
        b = Math.round(c0.b + s * (c1.b - c0.b));
    } else {
        const s = (t - 0.5) / 0.5;
        r = Math.round(c1.r + s * (c2.r - c1.r));
        g = Math.round(c1.g + s * (c2.g - c1.g));
        b = Math.round(c1.b + s * (c2.b - c1.b));
    }
    return `rgb(${r},${g},${b})`;
}

function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
}


//
const legend = L.control({ position: "bottomright" });
legend.onAdd = function () {
    const div = L.DomUtil.create("div", "choropleth-legend");
    div.style.cssText = `
        background: white;
        padding: 10px 12px;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        font-size: 12px;
        font-family: Arial;
        display: none;
        min-width: 150px;
    `;
    return div;
};
legend.addTo(map);

//
function updateLegend(metric, min, max) {
    const config = metricConfig[metric];
    const div = document.querySelector(".choropleth-legend");

    //
    const gradientStops = [];
    for (let i = 0; i <= 30; i++) {
        const t = i / 30;
        const val = min + (max - min) * t;
        gradientStops.push(getColor(val, min, max, config.colors));
    }
    const gradient = `linear-gradient(to top, ${gradientStops.join(", ")})`;

    //
    const barHeight = 120; //
    const tickStep = config.tickStep ?? calcTickStep(min, max);
    const tickMin = Math.ceil(min / tickStep) * tickStep;
    const tickMax = Math.floor(max / tickStep) * tickStep;

    let ticksHtml = "";
    for (let v = tickMax; v >= tickMin - tickStep * 0.5; v -= tickStep) {
        //
        const pct = 100 - ((v - min) / (max - min)) * 100;
        ticksHtml += `
            <div style="
                position: absolute;
                top: ${pct}%;
                left: 0;
                transform: translateY(-50%);
                display: flex;
                align-items: center;
                gap: 4px;
                white-space: nowrap;
            ">
                <span style="
                    display: inline-block;
                    width: 6px;
                    height: 1px;
                    background: #888;
                "></span>
                <span style="font-size:11px; color:#333;">
                    ${v.toFixed(config.decimals)}
                </span>
            </div>`;
    }

    div.innerHTML = `
        <b style="display:block; margin-bottom:8px;">${config.label}</b>
        <div style="display:flex; gap:0; align-items:stretch;">
            <div style="
                width: 16px;
                height: ${barHeight}px;
                background: ${gradient};
                border: 1px solid #aaa;
                border-radius: 3px;
                flex-shrink: 0;
            "></div>
            <div style="
                position: relative;
                height: ${barHeight}px;
                width: 60px;
                margin-left: 4px;
            ">
                ${ticksHtml}
            </div>
        </div>
    `;
    div.style.display = "block";
}

function hideLegend() {
    const div = document.querySelector(".choropleth-legend");
    if (div) div.style.display = "none";
}

function updateChoropleth() {
    if (choroplethLayer) {
        map.removeLayer(choroplethLayer);
        choroplethLayer = null;
    }

    const show = document.getElementById("choroplethToggle").checked;

    if (typeof markers !== "undefined") {
        if (show) {
            map.removeLayer(markers);
        } else {
            if (!map.hasLayer(markers)) {
                map.addLayer(markers);
            }
        }
    }

    if (!show || !neighbourhoodData) {
        hideLegend();
        return;
    }

    const metric = document.getElementById("choroplethMetric").value;
    const config = metricConfig[metric];

    const values = neighbourhoodData.features
        .map(f => f.properties[metric])
        .filter(v => v != null && !isNaN(v));

    if (values.length === 0) {
        hideLegend();
        return;
    }

    const min = Math.min(...values);
    const max = Math.max(...values);

    choroplethLayer = L.geoJSON(neighbourhoodData, {
        style: function (feature) {
            const val = feature.properties[metric];
            return {
                fillColor: (val != null && !isNaN(val))
                    ? getColor(val, min, max, config.colors)
                    : "#ccc",
                fillOpacity: 0.70,
                color: "#555",
                weight: 1,
                opacity: 1
            };
        },
        onEachFeature: function (feature, layer) {
            const p = feature.properties;
            const val = (p[metric] != null && !isNaN(p[metric]))
                ? p[metric].toFixed(config.decimals)
                : "N/A";

            layer.bindTooltip(
                `<b>${p.neighbourhood}</b><br>${config.label}: ${val}`,
                { sticky: true }
            );

            layer.on("mouseover", function (e) {
                layer.setStyle({
                    weight: 2.5,
                    color: "#222",
                    fillOpacity: 0.90
                });
                layer.bringToFront();
            });

            layer.on("mouseout", function (e) {
                choroplethLayer.resetStyle(layer);
            });
        }
    }).addTo(map);

    choroplethLayer.bringToBack();
    updateLegend(metric, min, max);
}

fetch('/api/neighbourhoods')
    .then(r => r.json())
    .then(data => {
        neighbourhoodData = data;
        console.log("neighbourhoodData loaded:", neighbourhoodData);
        if (document.getElementById("choroplethToggle").checked) {
            updateChoropleth();
        }
    })
    .catch(err => console.error("Failed to load neighbourhood data:", err));

document.getElementById("choroplethToggle")
    .addEventListener("change", updateChoropleth);

document.getElementById("choroplethMetric")
    .addEventListener("change", updateChoropleth);