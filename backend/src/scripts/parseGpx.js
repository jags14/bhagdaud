const fs = require('fs');
const { XMLParser } = require('fast-xml-parser');
const { parse } = require('path');

const parseGpx = async (filename) => {
    const gpxData = fs.readFileSync(filename, 'utf-8');
    const options = {
        ignoreAttributes: false,
        attributeNamePrefix: "",
        allowBooleanAttributes: true
    }
    const parser = new XMLParser(options);
    const jsonObj = parser.parse(gpxData);
    const parsedGpxData = jsonObj.gpx.trk.trkseg.trkpt;
    console.log(`Loaded ${parsedGpxData.length} route points`);

    const parsedRoute = parsedGpxData.map(point => ({
        latitude: Number(point.lat),
        longitude: Number(point.lon),
        elevation: Number(point.ele),
        recordedAt: point.time
    }));

    return parsedRoute;
}
module.exports = { parseGpx };