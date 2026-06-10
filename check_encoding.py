import json
import re

with open("Data/processed/vienna_neighbourhood_summary.geojson", encoding="utf-8", errors="replace") as f:
    content = f.read()

# C
content = content.replace("\\x9F", "ö")

content = content.replace("\x9F", "ü")
content = content.replace("\x9A", "ö")
content = content.replace("\x8A", "ä")
content = content.replace("\xA7", "ß")

data = json.loads(content)

with open("Data/processed/vienna_neighbourhood_summary.geojson", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False)

print("Done")
# 验证
for feature in data["features"]:
    print(feature["properties"]["neighbourhood"])

