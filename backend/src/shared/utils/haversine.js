const haversineDistance = (lat1, long1, lat2, long2) => {
    const R = 6371000;
    const deltaLat = (lat2 - lat1) * Math.PI/180;
    const deltaLong = (long2 - long1) * Math.PI/180;
    const a = Math.sin(deltaLat/2) * Math.sin(deltaLat/2) + Math.cos(lat1 * Math.PI/180)*Math.cos(lat2 * Math.PI/180)*(Math.sin(deltaLong/2)*Math.sin(deltaLong/2));
    const d = 2*R*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return d;
}

module.exports = haversineDistance;