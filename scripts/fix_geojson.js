import fs from 'fs';

const filePath = './data/namtang.geojson';
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

console.log('Processing GeoJSON to flatten properties for Mapbox...');

data.features.forEach(f => {
    if (f.geometry.type === 'Point' && f.properties.routes && f.properties.routes.length > 0) {
        // Flatten the first route's info to the top level for easy Mapbox styling
        const mainRoute = f.properties.routes[0];
        f.properties.route_type = mainRoute.route_type;
        f.properties.route_color = mainRoute.route_color || '#333333';
        f.properties.route_long_name = mainRoute.route_long_name;
    }
});

fs.writeFileSync(filePath, JSON.stringify(data));
console.log('GeoJSON processed successfully.');
