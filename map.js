// Mapbox Access Token - REPLACE WITH YOUR OWN
mapboxgl.accessToken = 'pk.ey.......';

const map = new mapboxgl.Map({
    container: 'map', // container ID
    style: 'mapbox://styles/mapbox/light-v11', // style URL
    // style: 'mapbox://styles/mapbox/standard',
    center: [100.5018, 13.7563], // starting position [lng, lat] (Bangkok)
    zoom: 11, // starting zoom
    // pitch: 45, // tilt the map for 3D effect
});

// Add navigation controls
map.addControl(new mapboxgl.NavigationControl(), 'top-right');

map.on('load', async () => {
    try {
        // Fetch the generated GeoJSON data
        // Note: Check the exact path in 'data' after generation.
        // Assuming 'namtang.geojson' based on config or folder structure.
        // We'll determine the filename dynamically or try a common one.
        const geojsonUrl = './data/namtang.geojson';

        const response = await fetch(geojsonUrl);
        if (!response.ok) {
            throw new Error(`Failed to load GeoJSON: ${response.statusText}`);
        }
        const data = await response.json();

        // Add the GeoJSON source
        map.addSource('bangkok-transit', {
            type: 'geojson',
            data: data
        });

        // Add Lines Layer
        map.addLayer({
            'id': 'transit-lines',
            'type': 'line',
            'source': 'bangkok-transit',
            'layout': {
                'line-join': 'round',
                'line-cap': 'round'
            },
            'paint': {
                'line-color': ['coalesce', ['get', 'route_color'], '#333333'], // dynamic color from GTFS
                'line-width': 4,
                'line-opacity': 0.8
            },
            'filter': ['all',
                ['==', ['geometry-type'], 'LineString'],
                ['<=', ['get', 'route_type'], 2],
                ['!=', ['downcase', ['get', 'route_color']], '#b22222']
            ]
        });

        // Add Stations Layer
        map.addLayer({
            'id': 'transit-stations',
            'type': 'circle',
            'source': 'bangkok-transit',
            'paint': {
                'circle-radius': 4,
                'circle-color': '#ffffff',
                'circle-stroke-width': 2,
                'circle-stroke-color': ['coalesce', ['get', 'route_color'], '#333333'] // match line color
            },
            'filter': ['all',
                ['==', ['geometry-type'], 'Point'],
                ['<=', ['get', 'route_type'], 2],
                ['!=', ['downcase', ['get', 'route_color']], '#b22222']
            ]
        });

        // Handle Popups
        map.on('click', 'transit-stations', (e) => {
            const coordinates = e.features[0].geometry.coordinates.slice();
            const description = e.features[0].properties.stop_name || e.features[0].properties.name;
            const routeName = e.features[0].properties.route_long_name || 'Unknown Route';

            while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
                coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
            }

            new mapboxgl.Popup()
                .setLngLat(coordinates)
                .setHTML(`<div class="popup-station-name">${description}</div><div class="popup-line-info">${routeName}</div>`)
                .addTo(map);
        });

        // Change cursor on hover
        map.on('mouseenter', 'transit-stations', () => {
            map.getCanvas().style.cursor = 'pointer';
        });
        map.on('mouseleave', 'transit-stations', () => {
            map.getCanvas().style.cursor = '';
        });

        // Interaction toggles
        document.getElementById('toggle-stations').addEventListener('change', (e) => {
            map.setLayoutProperty('transit-stations', 'visibility', e.target.checked ? 'visible' : 'none');
        });

        document.getElementById('toggle-lines').addEventListener('change', (e) => {
            map.setLayoutProperty('transit-lines', 'visibility', e.target.checked ? 'visible' : 'none');
        });

        // Update loading state
        document.getElementById('loading').style.display = 'none';

    } catch (error) {
        console.error('Error loading map data:', error);
        document.getElementById('loading').style.display = 'none';
        const errorEl = document.getElementById('error-message');
        errorEl.textContent = `Error: ${error.message}. Make sure to run 'npm run serve' or equivalent to serve the JSON files.`;
        errorEl.style.display = 'block';
    }
});
