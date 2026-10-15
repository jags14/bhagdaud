const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { parseGpx } = require('../scripts/parseGpx');
const { url } = require('inspector');

async function simulateRun() {
    // read and parse gpx data
    const filePath = path.join(__dirname, '../gpxData/morning_run.gpx');
    const points = await parseGpx(filePath);
    // console.log(points);
    try{
        // sending POST to /users/login
        const userLoginResponse = await axios.post(
            'http://localhost:3000/api/users/login',
            {
                "email": "jsingh14192@gmail.com",
                "password": "JSINGH14192"
            }
        );
        const token = userLoginResponse.data.data.token;
        console.log(userLoginResponse.data.data.token);
        const authHeaders = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
        // create a new activity, get activityId
        const activity = await axios.post(
            'http://localhost:3000/api/activities',
            {
                "activityType": "run",
                "title": "morning run"
            },
            {
                headers: authHeaders
            }

        );
        console.log(`activity: `, activity.data);
        const activityId = activity.data.data.id;
        console.log(`activityId: ${activityId}`);

        // Post request to add route points for this activity
        for (const pt of points){
            await axios.post(
                `http://localhost:3000/api/routes/${activityId}`,
                {
                    "latitude": pt.latitude,
                    "longitude": pt.longitude
                },
                {
                    headers: authHeaders
                }
            );
            // simulate real-time delay of 1s between points
            await new Promise(resolve => setTimeout(resolve, 1300));
        };

        // stop activity
        const stopActivityResponse = await axios.post(
            `http://localhost:3000/api/activities/${activityId}/stop`,
            {},
            {
                headers: authHeaders
            }
        );

        console.log('Activity finished! Performance metrics:', stopActivityResponse.data);
    } catch(error){
        if (error.response) {
            // The server responded with a status code outside the 2xx range
            console.error("Server Error Data:", error.response.data); // <-- THIS WILL TELL YOU THE EXACT ISSUE
            console.error("Server Status:", error.response.status);
    } else {
            console.error("Error Message:", error.message);
        }
    }

}
simulateRun();