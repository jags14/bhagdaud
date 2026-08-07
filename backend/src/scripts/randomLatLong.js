const points = [];
let lat = 28.612912;
let lng = 77.229509;

for(let i = 0; i < 150; i++){
    lat += (Math.random() - 0.5) * 0.00008;
    lng += 0.00010 + (Math.random() - 0.5) * 0.00003;
    points.push({
        latitude: Number(lat.toFixed(7)),
        longitude: Number(lng.toFixed(7))
    });
}

console.log(JSON.stringify(points, null, 2));