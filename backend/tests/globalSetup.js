import { MongoMemoryServer } from "mongodb-memory-server";

// Un seul MongoDB en mémoire pour toute la suite ; chaque fichier utilise sa propre base.
export default async function setup({ provide }) {
    const mongo = await MongoMemoryServer.create();
    provide("mongoUri", mongo.getUri());
    return () => mongo.stop();
}
