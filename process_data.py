from pathlib import Path
import warnings

import geopandas as gpd
import numpy as np
import pandas as pd

warnings.filterwarnings("ignore", category=UserWarning)

BASE_DIR = Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "Data" / "raw"
OUT_DIR = BASE_DIR / "Data" / "processed"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Vienna lies in UTM zone 33N. Distances are in meters after projection.
WGS84 = "EPSG:4326"
METRIC_CRS = "EPSG:32633"

LISTINGS_FILE = RAW_DIR / "listings.csv.gz"
REVIEWS_FILE = RAW_DIR / "reviews.csv"
NEIGHBOURHOODS_FILE = RAW_DIR / "neighbourhoods.geojson"
TRANSPORT_FILE = RAW_DIR / "Vienna_transport.geojson"
POI_FILE = RAW_DIR / "Vienna_poi.geojson"


def clean_price(series: pd.Series) -> pd.Series:
    return (
        series.astype(str)
        .str.replace("$", "", regex=False)
        .str.replace(",", "", regex=False)
        .str.strip()
        .replace({"nan": np.nan, "": np.nan})
        .astype(float)
    )


def read_listings() -> gpd.GeoDataFrame:
    usecols = [
        "id",
        "name",
        "host_id",
        "host_is_superhost",
        "neighbourhood_cleansed",
        "latitude",
        "longitude",
        "property_type",
        "room_type",
        "accommodates",
        "bathrooms_text",
        "bedrooms",
        "beds",
        "amenities",
        "price",
        "minimum_nights",
        "availability_365",
        "number_of_reviews",
        "number_of_reviews_ltm",
        "first_review",
        "last_review",
        "review_scores_rating",
        "review_scores_location",
        "review_scores_value",
        "reviews_per_month",
        "estimated_occupancy_l365d",
        "estimated_revenue_l365d",
    ]
    listings = pd.read_csv(LISTINGS_FILE, usecols=lambda c: c in usecols)

    listings["price"] = clean_price(listings["price"])
    listings = listings.dropna(subset=["price", "latitude", "longitude"])
    listings = listings[(listings["price"] > 0) & (listings["price"] < listings["price"].quantile(0.99))]

    # Keep listings with at least some market signal. This removes inactive shells without being too aggressive.
    if {"number_of_reviews", "availability_365"}.issubset(listings.columns):
        listings = listings[(listings["number_of_reviews"].fillna(0) > 0) | (listings["availability_365"].fillna(0) > 0)]

    listings["price_per_person"] = listings["price"] / listings["accommodates"].replace(0, np.nan)
    listings["is_entire_home"] = listings["room_type"].eq("Entire home/apt").astype(int)
    listings["is_private_room"] = listings["room_type"].eq("Private room").astype(int)
    listings["has_reviews"] = listings["number_of_reviews"].fillna(0).gt(0).astype(int)

    gdf = gpd.GeoDataFrame(
        listings,
        geometry=gpd.points_from_xy(listings["longitude"], listings["latitude"]),
        crs=WGS84,
    )
    return gdf.to_crs(METRIC_CRS)


def normalize_points(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    gdf = gdf.copy()
    gdf = gdf[gdf.geometry.notna() & ~gdf.geometry.is_empty]
    # OSMnx may return polygons for parks/stations; centroids are enough for proximity features.
    gdf["geometry"] = gdf.geometry.centroid
    return gdf.to_crs(METRIC_CRS)


def classify_transport(row: pd.Series) -> str:
    railway = str(row.get("railway", "") or "").lower()
    highway = str(row.get("highway", "") or "").lower()
    station = str(row.get("station", "") or "").lower()
    public_transport = str(row.get("public_transport", "") or "").lower()
    bus = str(row.get("bus", "") or "").lower()
    tram = str(row.get("tram", "") or "").lower()
    subway = str(row.get("subway", "") or "").lower()
    train = str(row.get("train", "") or "").lower()

    if highway == "bus_stop" or bus == "yes":
        return "bus"
    if railway == "tram_stop" or tram == "yes":
        return "tram"
    if railway == "station" or station in {"subway", "train"} or subway == "yes" or train == "yes":
        return "rail_subway"
    if public_transport in {"platform", "stop_position"}:
        return "platform"
    return "other_transport"


def classify_poi(row: pd.Series) -> str:
    shop = str(row.get("shop", "") or "").lower()
    amenity = str(row.get("amenity", "") or "").lower()
    tourism = str(row.get("tourism", "") or "").lower()
    leisure = str(row.get("leisure", "") or "").lower()
    historic = str(row.get("historic", "") or "").lower()

    if shop == "supermarket":
        return "supermarket"
    if amenity in {"restaurant", "cafe", "fast_food"}:
        return "restaurant_cafe"
    if amenity == "pharmacy":
        return "pharmacy"
    if amenity in {"bar", "pub", "biergarten", "nightclub"}:
        return "bar_pub"
    if tourism == "museum":
        return "museum"
    if tourism == "attraction" or historic not in {"", "none", "nan"}:
        return "tourism"
    if leisure == "park":
        return "park"
    return "other"


def nearest_distance(left: gpd.GeoDataFrame, right: gpd.GeoDataFrame, col_name: str) -> pd.Series:
    if right.empty:
        return pd.Series(np.nan, index=left.index, name=col_name)
    nearest = gpd.sjoin_nearest(
        left[["geometry"]],
        right[["geometry"]],
        how="left",
        distance_col=col_name,
    )
    return nearest.groupby(nearest.index)[col_name].min().reindex(left.index)


def count_within_radius(
    listings: gpd.GeoDataFrame,
    points: gpd.GeoDataFrame,
    radius_m: int,
    col_name: str,
    type_col: str | None = None,
    type_value: str | None = None,
) -> pd.Series:
    if type_col and type_value:
        points = points[points[type_col].eq(type_value)]
    if points.empty:
        return pd.Series(0, index=listings.index, name=col_name)

    buffers = listings[["geometry"]].copy()
    buffers["geometry"] = buffers.geometry.buffer(radius_m)
    joined = gpd.sjoin(points[["geometry"]], buffers[["geometry"]], how="inner", predicate="within")
    counts = joined.groupby("index_right").size()
    return counts.reindex(listings.index, fill_value=0).rename(col_name)


def add_spatial_features(listings: gpd.GeoDataFrame, transport: gpd.GeoDataFrame, poi: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    listings = listings.copy()

    listings["nearest_transport_m"] = nearest_distance(listings, transport, "nearest_transport_m")
    listings["nearest_supermarket_m"] = nearest_distance(
        listings,
        poi[poi["poi_type"].eq("supermarket")],
        "nearest_supermarket_m",
    )

    for radius in [300, 500, 1000]:
        listings[f"transport_count_{radius}m"] = count_within_radius(
            listings, transport, radius, f"transport_count_{radius}m"
        )

    poi_specs = [
        ("supermarket", 500),
        ("restaurant_cafe", 500),
        ("pharmacy", 500),
        ("bar_pub", 500),
        ("tourism", 1000),
        ("museum", 1000),
        ("park", 1000),
    ]
    for poi_type, radius in poi_specs:
        listings[f"{poi_type}_count_{radius}m"] = count_within_radius(
            listings,
            poi,
            radius,
            f"{poi_type}_count_{radius}m",
            type_col="poi_type",
            type_value=poi_type,
        )

    for radius in [500, 1000]:
        listings[f"poi_count_{radius}m"] = count_within_radius(listings, poi, radius, f"poi_count_{radius}m")

    diversity_cols = [
        "supermarket_count_500m",
        "restaurant_cafe_count_500m",
        "pharmacy_count_500m",
        "bar_pub_count_500m",
    ]
    listings["amenity_diversity_500m"] = listings[diversity_cols].gt(0).sum(axis=1)

    # Simple normalized scores for exploratory visualization. Higher is better.
    listings["transit_accessibility_score"] = 1 / (1 + listings["nearest_transport_m"].fillna(listings["nearest_transport_m"].max()) / 100)
    listings["amenity_score"] = (
        listings["poi_count_500m"].rank(pct=True)
        + listings["amenity_diversity_500m"].rank(pct=True)
        + listings["tourism_count_1000m"].rank(pct=True)
    ) / 3
    listings["price_rank"] = listings["price"].rank(pct=True)
    listings["value_score"] = listings["transit_accessibility_score"].rank(pct=True) * 0.4 + listings["amenity_score"] * 0.4 - listings["price_rank"] * 0.2

    return listings


def add_review_activity(listings: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    if not REVIEWS_FILE.exists():
        return listings
    reviews = pd.read_csv(REVIEWS_FILE, parse_dates=["date"])
    if reviews.empty:
        return listings

    latest_date = reviews["date"].max()
    cutoff_365 = latest_date - pd.Timedelta(days=365)
    cutoff_90 = latest_date - pd.Timedelta(days=90)

    total = reviews.groupby("listing_id").size().rename("review_count_from_reviews")
    last_365 = reviews[reviews["date"].ge(cutoff_365)].groupby("listing_id").size().rename("reviews_last_365d")
    last_90 = reviews[reviews["date"].ge(cutoff_90)].groupby("listing_id").size().rename("reviews_last_90d")

    activity = pd.concat([total, last_365, last_90], axis=1).fillna(0).reset_index()
    listings = listings.merge(activity, left_on="id", right_on="listing_id", how="left").drop(columns=["listing_id"], errors="ignore")
    for col in ["review_count_from_reviews", "reviews_last_365d", "reviews_last_90d"]:
        listings[col] = listings[col].fillna(0).astype(int)
    return listings


def build_neighbourhood_summary(listings: gpd.GeoDataFrame, neighbourhoods: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    joined = gpd.sjoin(
        listings,
        neighbourhoods[["neighbourhood", "geometry"]],
        how="left",
        predicate="within",
    ).drop(columns=["index_right"], errors="ignore")

    # Prefer spatially joined district names, fall back to Inside Airbnb names if needed.
    joined["analysis_neighbourhood"] = joined["neighbourhood"].fillna(joined.get("neighbourhood_cleansed"))

    agg = joined.groupby("analysis_neighbourhood").agg(
        listing_count=("id", "count"),
        median_price=("price", "median"),
        mean_price=("price", "mean"),
        median_price_per_person=("price_per_person", "median"),
        entire_home_ratio=("is_entire_home", "mean"),
        private_room_ratio=("is_private_room", "mean"),
        median_transport_distance_m=("nearest_transport_m", "median"),
        avg_transport_count_500m=("transport_count_500m", "mean"),
        avg_poi_count_500m=("poi_count_500m", "mean"),
        avg_tourism_count_1000m=("tourism_count_1000m", "mean"),
        avg_amenity_diversity_500m=("amenity_diversity_500m", "mean"),
        median_rating=("review_scores_rating", "median"),
        avg_value_score=("value_score", "mean"),
    ).reset_index()

    summary = neighbourhoods.merge(
        agg,
        left_on="neighbourhood",
        right_on="analysis_neighbourhood",
        how="left",
    ).drop(columns=["analysis_neighbourhood"], errors="ignore")

    count_cols = ["listing_count"]
    for col in count_cols:
        summary[col] = summary[col].fillna(0).astype(int)
    return summary


def main() -> None:
    print("Reading Airbnb listings...")
    listings = read_listings()
    print(f"Clean listings: {len(listings):,}")

    print("Reading OSM transport and POI data...")
    transport = normalize_points(gpd.read_file(TRANSPORT_FILE))
    poi = normalize_points(gpd.read_file(POI_FILE))
    neighbourhoods = gpd.read_file(NEIGHBOURHOODS_FILE).to_crs(METRIC_CRS)

    transport["transport_type"] = transport.apply(classify_transport, axis=1)
    poi["poi_type"] = poi.apply(classify_poi, axis=1)

    print(f"Transport features: {len(transport):,}")
    print(f"POI features: {len(poi):,}")
    print("Transport type counts:")
    print(transport["transport_type"].value_counts().to_string())
    print("POI type counts:")
    print(poi["poi_type"].value_counts().to_string())

    print("Computing spatial accessibility features...")
    listings = add_spatial_features(listings, transport, poi)
    listings = add_review_activity(listings)

    print("Building neighbourhood summary...")
    neighbourhood_summary = build_neighbourhood_summary(listings, neighbourhoods)

    listings_out = listings.to_crs(WGS84)
    neighbourhood_out = neighbourhood_summary.to_crs(WGS84)
    transport_out = transport.to_crs(WGS84)
    poi_out = poi.to_crs(WGS84)

    listings_path = OUT_DIR / "vienna_listings_enriched.geojson"
    neighbourhood_path = OUT_DIR / "vienna_neighbourhood_summary.geojson"
    transport_path = OUT_DIR / "vienna_transport_clean.geojson"
    poi_path = OUT_DIR / "vienna_poi_clean.geojson"
    csv_path = OUT_DIR / "vienna_listings_enriched.csv"

    print("Writing processed files...")
    listings_out.to_file(listings_path, driver="GeoJSON")
    neighbourhood_out.to_file(neighbourhood_path, driver="GeoJSON")
    transport_out[["id", "name", "transport_type", "geometry"]].to_file(transport_path, driver="GeoJSON")
    poi_out[["id", "name", "poi_type", "geometry"]].to_file(poi_path, driver="GeoJSON")

    csv_columns = [c for c in listings_out.columns if c != "geometry"]
    listings_out[csv_columns].to_csv(csv_path, index=False)

    print("Done.")
    print(f"- {listings_path}")
    print(f"- {neighbourhood_path}")
    print(f"- {transport_path}")
    print(f"- {poi_path}")
    print(f"- {csv_path}")


if __name__ == "__main__":
    main()
