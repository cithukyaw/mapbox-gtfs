import gtfsToGeoJSON from 'gtfs-to-geojson';
import { readFile } from 'fs/promises';
import { execSync } from 'child_process';

const config = JSON.parse(
  await readFile(new URL('../config.json', import.meta.url))
);

gtfsToGeoJSON(config)
  .then(() => {
    console.log('\nGeoJSON Generation Successful');
    console.log('Post-processing GeoJSON for Mapbox optimization...');
    execSync('node scripts/fix_geojson.js');
    console.log('Post-processing complete.');
  })
  .catch((err) => {
    console.error(err);
  });
