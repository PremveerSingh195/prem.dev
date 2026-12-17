import { Db, MongoClient } from "mongodb";

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
  _mongoIndexesReady?: boolean;
};

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://")));
}

export async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri, {
      // Conservative pool settings friendly to MongoDB Atlas M0 free tier & serverless runtimes
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    globalForMongo._mongoClientPromise = client.connect().catch((err) => {
      globalForMongo._mongoClientPromise = undefined;
      throw err;
    });
  }

  const client = await globalForMongo._mongoClientPromise;
  const dbName = process.env.MONGODB_DB?.trim() || "prem_portfolio";
  const db = client.db(dbName);

  if (!globalForMongo._mongoIndexesReady) {
    const posts = db.collection("posts");
    await posts.createIndex({ slug: 1 }, { unique: true });
    await posts.createIndex({ published: 1, publishedAt: -1 });
    globalForMongo._mongoIndexesReady = true;
  }

  return db;
}
