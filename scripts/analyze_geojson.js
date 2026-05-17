import fs from 'fs';

const data = JSON.parse(fs.readFileSync('./data/namtang.geojson', 'utf8'));

const railRoutes = new Map();
data.features.forEach(f => {
    const props = f.properties;
    if (props.route_type === 2) {
        const key = props.route_id + '|' + props.route_color;
        if (!railRoutes.has(key)) {
            railRoutes.set(key, {
                route_id: props.route_id,
                route_long_name: props.route_long_name,
                route_color: props.route_color
            });
        }
    }
});

console.log('All SRT Rail Routes (route_type=2):');
railRoutes.forEach((v, k) => {
    console.log(`  route_id=${v.route_id}, color=${v.route_color}, name=${v.route_long_name}`);
});
