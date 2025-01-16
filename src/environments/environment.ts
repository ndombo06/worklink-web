// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
//
export const environment = {
  production: false,
  // API_url: window["env"]["apiUrl"] || "default",
  // API_url2: window["env"]["apiUrl"] || "default",
  // debug: window["env"]["debug"] || false,

  // API_url: 'http://localhost:8765', // dev server
  // baseUrl:'http://localhost:4200', // dev server
  API_url: 'https://api.mykarlink.com', // dev server
  // API_url: 'https://qa-api.myworklink.uk', // dev server
  baseUrl:'https://mykarlink.com', // dev server
  // API_url: 'https://api.myworklink.uk', // dev server
  // baseUrl:'https://online.myworklink.uk', // dev server



  // primarycustom : "#04459C",
  // appName : "Worklink",
  // dangercustom : "#FF008C",
  // primarymaincustom : "#032755",
  // primaryaccentcustom : "#04469c2e",
  isCarRental: true,
  currency: "$",


  appName : "KarLink",
  primarycustom: "#082255",
  dangercustom: "#e76c1b",
  dangerAccentCustom: "#ff6d612e",
  primarymaincustom: "#131f3a",
  primaryaccentcustom: "#04469c2e",


  firebaseConfig : {

    apiKey: "AIzaSyCIVLmP9vbK__6R7qOq3rQ7Rj6Inw3mzZA",

    authDomain: "angularbyprocademy-dbe68.firebaseapp.com",

    databaseURL: "https://angularbyprocademy-dbe68-default-rtdb.firebaseio.com",

    projectId: "angularbyprocademy-dbe68",

    storageBucket: "angularbyprocademy-dbe68.appspot.com",

    messagingSenderId: "32199822480",

    appId: "1:32199822480:web:ce41399dbd6057d1535c15"

  }


};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.ng serve
 *
 * This import should be commented out in production modxe because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
