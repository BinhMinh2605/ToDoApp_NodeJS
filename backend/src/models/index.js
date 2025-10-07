const dbConfig = require('../config/database');
const mongoose = require('mongoose');
mongoose.Promise = global.Promise;
mongoose.set('strictQuery', false);

const db={};
db.mongoose = mongoose;
db.url = dbConfig.url;

db.user = require('./user');
db.todo = require('./todo');
module.exports = db;