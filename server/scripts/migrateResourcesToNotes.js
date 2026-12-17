import mongoose from "mongoose";
import dotenv from "dotenv";
import Note from "../models/Note.js";

dotenv.config();

// Move old Notes Hub entries into the new Note collection, then remove Resource.
async function migrateResources() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const db = mongoose.connection.db;
    const oldCollection = db.collection("resources");
    const oldItems = await oldCollection.find({ type: "Note" }).toArray();

    for (const item of oldItems) {
      await Note.updateOne(
        { _id: item._id },
        {
          $setOnInsert: {
            title: item.title,
            course: item.course || "General",
            resourceType: item.resourceType || "offline",
            link: item.link || "",
            createdBy: item.createdBy,
            createdAt: item.createdAt || new Date(),
            updatedAt: item.updatedAt || new Date()
          }
        },
        { upsert: true }
      );
    }

    // Drop the old collection only after all Note records have been copied.
    await oldCollection.drop().catch(error => {
      if (error.codeName !== "NamespaceNotFound") throw error;
    });

    console.log(`Moved ${oldItems.length} note(s). Old Resource collection removed.`);
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

migrateResources();
