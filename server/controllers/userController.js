import { User } from "../models/User.js";

export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("_id name email").sort({ name: 1 });

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching users:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
