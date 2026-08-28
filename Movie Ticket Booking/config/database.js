// Server-side configuration placeholder for the future MongoDB API.
// Do not load this file in the browser; MongoDB connections require a backend.
const databaseConfig = {
  uri: process.env.MONGODB_URI || "mongodb://localhost:27017",
  databaseName: process.env.MONGODB_DATABASE || "cinewave"
};

module.exports = databaseConfig;
