import mongoose from 'mongoose'

let cached = global.mongoose
if (!cached) {
    cached = global.mongoose = { conn: null, promise: null }
}

const connectDB = async () => {
    if (cached.conn || mongoose.connections[0].readyState === 1) {
        return cached.conn || mongoose.connections[0]
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(process.env.MONGODB_URL, {
            useCreateIndex: true,
            useFindAndModify: false,
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
            family: 4
        }).then((m) => {
            console.log('Connected to mongodb.')
            return m
        })
    }

    try {
        cached.conn = await cached.promise
    } catch (err) {
        cached.promise = null
        throw err
    }

    return cached.conn
}

export default connectDB
