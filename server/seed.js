import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";

dotenv.config();

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log("Database connected for seeding...");

    // Users to seed
    const usersToSeed = [
      {
        name: "Prabhjot Kour",
        email: "hjot7470@gmail.com",
      },
      {
        name: "Rahul Sharma",
        email: "rahul@example.com",
      },
    ];

    // Create users if they don't already exist
    for (const userData of usersToSeed) {
      const existingUser = await User.findOne({ email: userData.email });

      if (!existingUser) {
        const newUser = await User.create(userData);
        console.log(`✓ User created: ${newUser.name} (${newUser.email})`);
      } else {
        console.log(
          `✓ User already exists: ${existingUser.name} (${existingUser.email})`,
        );
      }
    }

    console.log("Seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error during seeding:", error.message);
    process.exit(1);
  }
};

seedUsers();
