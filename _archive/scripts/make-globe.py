# From tools/make-map.py until 2027-01-01: wrote globe.json, the coastlines for globe.js. Each pin on the map also
# carried data-ll="lat,lon". It uses that script's DATA, decode and ring.
def globe():
    """Each country's rings in the map's order, then Antarctica, which only the globe shows. A ring is longitude, latitude,
    then the steps to each next point, in tenths of a degree."""
    topo = json.loads(DATA.read_text(encoding="utf-8"))
    arcs, lands, last = decode(topo), [], None
    for g in topo["objects"]["countries"]["geometries"]:
        name = g.get("properties", {}).get("name", "")
        if name == "Fr. S. Antarctic Lands" or not g.get("arcs"):
            continue
        rings = []
        for poly in (g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]):
            for r in poly:
                x = y = 0
                steps = []
                for lon, lat in ring(arcs, r):
                    dx, dy = round(lon * 10) - x, round(lat * 10) - y
                    if dx or dy or not steps:
                        steps += [dx, dy]
                    x, y = x + dx, y + dy
                rings.append(steps)
        if name == "Antarctica":
            last = rings
        else:
            lands.append(rings)
    return json.dumps(lands + [last], separators=(",", ":")) + "\n"
