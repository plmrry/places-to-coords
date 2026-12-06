// @ts-check
import "dotenv/config";
import util from "node:util";
import maps from "@google/maps";
// I'm using a DIY composable event emitter. Kind of like an Observable.
import { Emitter, throttleWith } from "./emitter.js";

// Only allow this many Google Maps API requests at a time.
const CONCURRENT_REQUESTS = 1;

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

const googleMapsClient = maps.createClient({
  key: GOOGLE_MAPS_API_KEY,
  timeout: 1e3,
});

const geocode = (address, callback) => {
  googleMapsClient.geocode(
    {
      address,
    },
    callback,
  );
};

const geocodeResponse$ = Emitter();

const geocodeRequest$ = Emitter();

geocodeRequest$
  .compose(throttleWith(geocodeResponse$, CONCURRENT_REQUESTS))
  .addCallback((err, address) => {
    geocode(address, (err, data) => {
      try {
        const location = data.json.results[0].geometry.location;
        const out = {
          address,
          location,
        };
        geocodeResponse$.callCallbacks(err, out);
      } catch (err) {
        geocodeResponse$.callCallbacks(err, null);
      }
    });
  });

const fromArray = (places, callback = (_err, _data) => {}) => {
  console.log("INPUT\n", util.inspect(places, { colors: true }));
  const out = [];
  return new Promise((resolve, reject) => {
    geocodeResponse$.addCallback((err, data) => {
      callback(err, data);
      if (err) return reject(err);
      out.push(data);
      if (out.length === places.length) {
        resolve(out);
      }
    });
    places.forEach((place) => {
      geocodeRequest$.callCallbacks(null, place);
    });
  });
};

export { fromArray as default, fromArray as "module.exports" };
