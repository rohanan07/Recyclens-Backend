// Import mongoose
const mongoose = require('mongoose');

// Define an asynchronous function to connect to the database
const connectDB = async () => {
    try {
        // Use mongoose to connect to the URI from the .env file
        const conn = await mongoose.connect(process.env.MONGO_URI);

        // If connection is successful, log it to the console
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        // If there's an error, log it and exit the process
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1); // Exit with failure
    }
};

// Export the function so it can be used in other files
module.exports = connectDB;