import mongoose from "mongoose";

const connectMongoDB = async (): Promise<void> => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error("MONGODB_URI is not defined in environment variables.");
        }

        await mongoose.connect(uri);
        console.log("Connected to MongoDB.");
    } catch (error) {
        console.dir(error, { depth: null });
    }
};

export default connectMongoDB;