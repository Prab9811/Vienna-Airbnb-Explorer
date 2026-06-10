import osmnx as ox
from flask import Flask, render_template, jsonify
import json
app = Flask(__name__)

# ensure that we can reload when we change the HTML / JS for debugging
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0
app.config['TEMPLATES_AUTO_RELOAD'] = True

place = "Vienna, Austria"

tags_transport = {
    "highway": "bus_stop",
    "railway": ["station", "tram_stop"],
    "public_transport": "platform"
}

transport = ox.features_from_place(place, tags_transport)
transport.to_file("Vienna_transport.geojson", driver="GeoJSON")

tags_poi = {
    "shop": "supermarket",
    "amenity": ["restaurant", "cafe", "pharmacy", "bar", "pub"],
    "tourism": ["attraction", "museum"],
    "leisure": "park"
}

poi = ox.features_from_place(place, tags_poi)
poi.to_file("Vienna_poi.geojson", driver="GeoJSON")

