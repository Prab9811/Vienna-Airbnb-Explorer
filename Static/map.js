
    const map = L.map('map', {
        zoomControl: false
    }).setView([48.2082, 16.3738], 12);

    L.control.zoom({
        position: 'bottomright'
    }).addTo(map);

    let apartmentData;
    let markers;

    L.control.scale({
        metric: true,
        imperial: false,
        position: 'bottomleft'
    }).addTo(map);


    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    fetch('/api/apartments')
        .then(response => response.json())
        .then(data => {

            markers = L.markerClusterGroup({
                iconCreateFunction: function (cluster) {
                    const count = cluster.getChildCount();

                    let size = 40;
                    let color = "#2b8cff";

                    if (count < 10) {
                        size = 35;
                        color = "#2ecc71";
                    } else if (count < 50) {
                        size = 45;
                        color = "#f39c12";
                    } else if (count < 100) {
                        size = 55;
                        color = "#e67e22";
                    } else {
                        size = 65;
                        color = "#e74c3c";
                    }

                    return L.divIcon({
                        html: `
                            <div style="
                                width:${size}px;
                                height:${size}px;
                                background:${color};
                                border-radius:50%;
                                display:flex;
                                align-items:center;
                                justify-content:center;
                                color:white;
                                font-weight:bold;
                                border:3px solid white;
                                box-shadow:0 2px 10px rgba(0,0,0,0.3);
                                font-size:14px;
                            ">${count}</div>
                        `,
                        className: "custom-cluster",
                        iconSize: L.point(size, size)
                    });
                }
            });

            apartmentData = data;
            updateMap();
        });

    const minSlider =
        document.getElementById(
            "minpriceFilter"
        );

    const maxSlider =
        document.getElementById(
            "priceFilter"
        );

    const minLabel =
        document.getElementById(
            "minpriceValue"
        );

    const maxLabel =
        document.getElementById(
            "priceValue"
        );

    minSlider.addEventListener(
        "input",
        function () {

            let min =
                parseInt(minSlider.value);

            let max =
                parseInt(maxSlider.value);

            // Prevent crossing
            if (min > max) {
                maxSlider.value = min;
                max = min;
            }

            minLabel.textContent = min;
            maxLabel.textContent = max;

            updateMap();
        }
    );

    maxSlider.addEventListener(
        "input",
        function () {

            let min =
                parseInt(minSlider.value);

            let max =
                parseInt(maxSlider.value);

            // Prevent crossing
            if (max < min) {
                minSlider.value = max;
                min = max;
            }

            minLabel.textContent = min;
            maxLabel.textContent = max;

            updateMap();
        }
    );

    function updateMap() {

        markers.clearLayers();

        const transport = document.getElementById("transportFilter").checked;
        const maxTransportDistance = parseFloat(document.getElementById("transportDistance").value);

        const supermarket = document.getElementById("supermarketFilter").checked;
        const maxSupermarketDistance = parseFloat(document.getElementById("supermarketDistance").value);

        const pharmacy = document.getElementById("pharmacyFilter").checked;
        const minPharmacyCount = parseInt(document.getElementById("pharmacyCount").value);

        const cafe = document.getElementById("cafeFilter").checked;
        const minCafeCount = parseInt(document.getElementById("cafeCount").value);

        const bar = document.getElementById("barFilter").checked;
        const minBarCount = parseInt(document.getElementById("barCount").value);

        const home = document.getElementById("homeFilter").checked;
        const room = document.getElementById("roomFilter").checked;



        const minPrice = parseInt(minSlider.value);
        const maxPrice = parseInt(maxSlider.value);
    	const minRating = parseFloat(document.getElementById("ratingFilter").value);

        const rev = document.getElementById("revFilter").checked;
        const minRevNum = parseInt(document.getElementById("revCount").value);

        const filteredFeatures = apartmentData.features.filter(feature => {

            const p = feature.properties;

            if (transport && p.nearest_transport_m > maxTransportDistance)
                return false;

            if (supermarket && p.nearest_supermarket_m > maxSupermarketDistance)
                return false;

            if (pharmacy && p.pharmacy_count_500m < minPharmacyCount)
                return false;

            if (cafe && p.restaurant_cafe_count_500m < minCafeCount)
                return false;

            if (bar && p.bar_pub_count_500m <= minCafeCount)
            	return false;

            if (home && p.is_entire_home != 1)
                return false;

            if (room && p.is_private_room != 1)
                return false;

            if (p.price < minPrice || p.price > maxPrice)
                return false;

            if (p.review_scores_rating < minRating)
            	return false;

            if (rev && p.number_of_reviews <= minRevNum)
            	return false;

            return true;
        });

        const filteredLayer = L.geoJSON({
            type: "FeatureCollection",
            features: filteredFeatures
        }, {
            onEachFeature: function(feature, layer) {
                const p = feature.properties;
                layer.bindPopup(`
                <b>${p.name}</b><br>
                Price: €${p.price}<br>
                Price per person: €${p.price_per_person != null ? p.price_per_person.toFixed(2) : "N/A"}<br>
                Rating: ${p.review_scores_rating}<br>
                Minimum nights: ${p.minimum_nights}<br>
                POI count in 500m radius: ${p.poi_count_500m}<br>
                Nearest Transport: ${Math.round(p.nearest_transport_m)}m<br>
                `);
            }
        });

        markers.addLayer(filteredLayer);

        if (!map.hasLayer(markers)) {
            map.addLayer(markers);
        }
    }

    document.querySelectorAll('#controls input:not(#choroplethToggle), #controls input[type="range"], #controls input[type="number"], #controls input[type="checkbox"]:not(#choroplethToggle)').forEach(input => {
        input.addEventListener('change', updateMap);
        input.addEventListener('input', updateMap);
    });



    document.getElementById('ratingFilter').addEventListener('input', function() {
    	document.getElementById('ratingValue').textContent = this.value;
    });