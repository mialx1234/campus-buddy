import mongoose from "mongoose";

const connectMongoDB = async (): Promise<void> => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error("MONGODB_URI is not defined in environment variables.");
        }

        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log("Connected to MongoDB.");
    } catch (error) {
        console.dir(error, { depth: null });
        throw error;
    }
};

export default connectMongoDB;