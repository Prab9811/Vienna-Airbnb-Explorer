# # InfoVis VU 2026 – Vienna Airbnb Explorer

An interactive geospatial visualization dashboard for exploring Vienna Airbnb listings, built with Flask, Leaflet.js, and D3.js.



## Project Overview

This project analyzes Airbnb listings in Vienna and presents the results through multiple interactive visualizations.

The dashboard integrates:

- Interactive map
- Scatter plot
- Radar chart
- Neighbourhood analysis

Users can explore relationships between price, location, reviews, transportation accessibility, and nearby points of interest.

---

##  Objectives

The goal of this project is to:

- Analyze Vienna Airbnb data
- Explore spatial patterns of listings
- Compare neighbourhood characteristics
- Support accommodation decision making
---
## Setup Instructions
### 1. Create a Virtual Environment
Windows:

```bash
python -m venv venv
venv\Scripts\activate
```

### 2. Start the Application

```bash
python app.py
```
---
##  Project Structure
```text
.
├── Data
│   ├── raw
│   │   ├── calendar.csv.gz
│   │   ├── listings.csv.gz
│   │   ├── neighbourhoods.geojson
│   │   ├── reviews.csv
│   │   ├── Vienna_poi.geojson
│   │   └── Vienna_transport.geojson
│   │
│   └── processed
│       ├── vienna_listings_enriched.csv
│       ├── vienna_listings_enriched.geojson
│       ├── vienna_neighbourhood_summary.geojson
│       ├── vienna_poi_clean.geojson
│       └── vienna_transport_clean.geojson
│
├── Static
│   ├── map.js
│   ├── scatterplot.js
│   ├── radar.js
│   ├── histogram.js
│   ├── style.css
│   ├── scatterplot.css
│   ├── radar.css
│   └── histogram.css
│
├── templates
│   └── index.html
│
├── app.py
├── process_data.py
├── Getmap.py
├── check_encoding.py
└── README.md


