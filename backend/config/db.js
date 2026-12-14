import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using MONGODB_URI from environment variables.
 * In local development only, if USE_LOCAL_MONGO_FALLBACK=true and MONGODB_URI is empty,
 * starts a temporary local MongoDB instance via mongodb-memory-server for previewing.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI?.trim();

  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    if (
      process.env.NODE_ENV === 'development' &&
      process.env.USE_LOCAL_MONGO_FALLBACK === 'true'
    ) {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const localMongo = await MongoMemoryServer.create();
      const localUri = localMongo.getUri();
      const conn = await mongoose.connect(localUri);
      console.warn(
        '[DEV PREVIEW] MONGODB_URI is empty — connected to a temporary local MongoDB instance. Set MONGODB_URI in backend/.env for persistent MongoDB Atlas storage.'
      );
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    }

    throw new Error(
      'MONGODB_URI is missing or still contains placeholder credentials. Set a valid MongoDB Atlas connection string in backend/.env.'
    );
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
