# mapbox-gtfs

Convert GTFS transit data to GeoJSON and visualize it on an interactive Mapbox map.

This project is configured for the **Bangkok, Thailand** transit system (BTS Skytrain, MRT subway, and Airport Rail Link), but can be adapted for any GTFS feed.

GTFS data can be downloaded from https://mobilitydatabase.org/

## Usage

| Command           | Description             |
|-------------------|-------------------------|
| `npm run convert` | Convert GTFS to GeoJSON | 
| `npm run analyze` | Analyze rail routes     |
| `npm run fix`     | Fix GeoJSON properties  |

### Convert GTFS to GeoJSON

```bash
npm run convert
```

Reads `gtfs.zip` per `config.json`, runs `gtfs-to-geojson`, then post-processes the output with `fix_geojson.js`. The final GeoJSON is written to `data/namtang.geojson`.

### Analyze Rail Routes

```bash
npm run analyze
```

Lists all features with `route_type === 2` (rail) from the GeoJSON output.

### Fix GeoJSON Properties

```bash
npm run fix
```

Runs `fix_geojson.js` standalone to flatten route properties onto station features (e.g. `route_color`, `route_long_name`) for Mapbox styling.

### View the Map

```bash
npm start
```

Serves the project directory with `npx serve`. Open the printed URL (default `http://localhost:3000`).

> **Note:** Replace the Mapbox access token in `map.js` with your own token from [mapbox.com](https://account.mapbox.com/access-tokens/).

## Project Structure

```
data/
  namtang.geojson        # Main merged GeoJSON output
  stops/                 # Per-stop GeoJSON files
  log.txt                # Last conversion log
gtfs
    gtfs.zip             # Source GTFS feed
scripts/
  geojson.js             # Conversion orchestrator
  fix_geojson.js         # Post-processing (flattens route properties)
  analyze_geojson.js     # Rail route analysis utility
config.json              # gtfs-to-geojson configuration
index.html               # Web map page
map.js                   # Mapbox GL JS map logic
style.css                # Map page styling
```

## Configuration

`config.json` controls how `gtfs-to-geojson` processes the GTFS feed:

```json
{
  "agencies": [
    {
      "agencyKey": "namtang",       // Output filename prefix
      "path": "./gtfs.zip",         // Path to GTFS .zip feed
      "exclude": [                  // GTFS tables to skip
        "calendar", "calendar_dates", "fare_attributes",
        "fare_rules", "feed_info", "frequencies", "transfers",
        "attributions", "levels", "pathways", "translations"
      ]
    }
  ],
  "bufferSizeMeters": 400,          // Stop buffer radius (for catchment areas)
  "coordinatePrecision": 5,         // Decimal places (~1.1m precision)
  "outputType": "agency",           // One file per agency
  "outputFormat": "lines-and-stops",// Combine routes & stops in one file
  "outputPath": "./data",           // Output directory
  "overwriteExistingFiles": true,   // Replace existing output
  "verbose": true,                  // Detailed logs
  "zipOutput": false                // Output as .geojson, not .zip
}
```

See the [gtfs-to-geojson docs](https://github.com/BlinkTagInc/gtfs-to-geojson) for all available options.

## Dependencies

- **Node.js** (runtime) — [gtfs-to-geojson](https://github.com/BlinkTagInc/gtfs-to-geojson) v3.8.5
- **Client-side** (CDN) — [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) v3.1.2
