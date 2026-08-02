import { MongoClient } from 'mongodb';

const uri = "mongodb+srv://stonenox4_db_user:H9wI0DYB38dPZfYZ@stone.yjf2lea.mongodb.net/?appName=stone";

if (!uri) {
  throw new Error('Please add your Mongo URI to lib/mongodb.js');
}

let client = new MongoClient(uri);
let clientPromise = client.connect();

export default clientPromise;