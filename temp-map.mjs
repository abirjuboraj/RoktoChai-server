const url =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson"

const res = await fetch(url)
if (!res.ok) throw new Error(`${res.status} ${await res.text()}`)
const data = await res.json()
const bd = data.features.find(
  (f) =>
    f.properties.ADMIN === "Bangladesh" ||
    f.properties.NAME === "Bangladesh" ||
    f.properties.name === "Bangladesh"
)
if (!bd) throw new Error("Bangladesh not found")

const polygons =
  bd.geometry.type === "MultiPolygon"
    ? bd.geometry.coordinates
    : [bd.geometry.coordinates]
polygons.sort(
  (a, b) =>
    Math.abs(b[0].reduce((s, p) => s + p[0], 0)) -
    Math.abs(a[0].reduce((s, p) => s + p[0], 0))
)

const minLon = 88.0
const maxLon = 92.7
const minLat = 20.5
const maxLat = 26.7
const W = 600
const H = 820
const sx = W / (maxLon - minLon)
const sy = H / (maxLat - minLat)

function ringToPath(ring) {
  return (
    ring
      .map(([lon, lat], i) => {
        const x = ((lon - minLon) * sx).toFixed(1)
        const y = ((maxLat - lat) * sy).toFixed(1)
        return `${i === 0 ? "M" : "L"}${x} ${y}`
      })
      .join(" ") + " Z"
  )
}

console.log(polygons.slice(0, 4).map((p) => ringToPath(p[0])).join(" "))
