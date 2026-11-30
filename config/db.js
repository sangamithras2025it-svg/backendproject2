
const mongoose = require('mongoose');

let connection = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/SECEDB');
        console.log("db connected");
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

module.exports = connection;
