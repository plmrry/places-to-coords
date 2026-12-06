import util from "node:util";
import placesToCoords from "./places-to-coords.js";

void placesToCoords(
  [
    "1600 Amphitheatre Parkway, Mountain View, CA",
    "New York, NY",
    "Arlington, Virginia",
    "Dubai",
    "Canada",
    "Paris, France",
    "Cold Spring, NY",
  ],
  (err, data) => {
    console.log("ONE RESPONSE:", util.inspect(data, { colors: true }));
  },
).then((responses) => {
  console.log("ALL RESPONSES\n", util.inspect(responses, { colors: true }));
});
