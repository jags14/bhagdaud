const googleAuth = require('google-auth-library');

// console.log(Object.keys(googleAuth));
const client = new googleAuth.OAuth2Client();
// console.log(client);
console.log(`oauth2Client endpoints: ${Object.keys(client.endpoints)}`);
console.log(`oauth2 base url: ${client.endpoints.oauth2AuthBaseUrl}`);
// console.log(Object.getOwnPropertyNames(Object.getPrototypeOf(client)));

// let prototype = Object.getPrototypeOf(client);
// while(prototype){
//     console.log(
//         Object.getOwnPropertyNames(prototype)
//     );
//     prototype = Object.getPrototypeOf(prototype);
// }

// console.log(client.generateAuthUrl.toString());
console.log(client.generateCodeVerifierAsync());