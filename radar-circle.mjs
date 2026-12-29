// Convert one Radar Geofences API record locally. Only the explicit --create path loads keys.
import { readFile } from "node:fs/promises";

export function convertCircle(record) {
  if (record?.type !== "circle" || record.geometryCenter?.type !== "Point") {
    throw new Error("Choose a circle. A polygon's centre and radius cannot preserve its boundary.");
  }
  const point = record.geometryCenter.coordinates;
  const radius = record.geometryRadius;
  if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) {
    throw new Error("Expected a GeoJSON pair of longitude and latitude.");
  }
  const [longitude, latitude] = point;
  if (Math.abs(longitude) > 180 || Math.abs(latitude) > 90) throw new Error("Invalid centre.");
  if (!Number.isInteger(radius) || radius < 10 || radius > 100000) {
    throw new Error("For this trial use a whole radius from 10 to 100000 metres.");
  }
  return { name: "Depot trial", center: { latitude, longitude }, radius };
}

if (import.meta.main) {
  const [path, option, ...extra] = process.argv.slice(2);
  if (!path || (option !== undefined && option !== "--create") || extra.length) {
    throw new Error("Usage: node radar-circle.mjs circle.json [--create]");
  }
  const fence = convertCircle(JSON.parse(await readFile(path, "utf8")));
  if (option === "--create") {
    const { client } = await import("./client.mjs");
    const created = await client.fences.create(fence);
    console.log("Test fence ID:", created.id);
  } else {
    console.log(JSON.stringify(fence, null, 2));
  }
}
