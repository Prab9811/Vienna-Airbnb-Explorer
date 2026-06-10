from flask import Flask, render_template, jsonify
import json
app = Flask(__name__)

# ensure that we can reload when we change the HTML / JS for debugging
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0
app.config['TEMPLATES_AUTO_RELOAD'] = True
# show german character
app.config['JSON_AS_ASCII'] = False




@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/apartments")
def apartments():

    with open(
        "Data/processed/vienna_listings_enriched.geojson",
        encoding="latin-1"
    ) as f:
        data = json.load(f)

    return jsonify(data)


@app.route("/api/neighbourhoods")
def neighbourhoods():

    with open(
        "Data/processed/vienna_neighbourhood_summary.geojson",
        encoding="utf-8"
    ) as f:
        data = json.load(f)

    return jsonify(data)

if __name__ == "__main__":
    app.run(debug=True)