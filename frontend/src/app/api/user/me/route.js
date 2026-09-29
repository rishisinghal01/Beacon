import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";

export async function GET(req) {
  try {
    await connectDb();
    const session = await auth();
    if (!session || !session.user) {
      return Response.json(
        {
          message: "User is not authenticated",
        },
        { status: 400 },
      );
    }
    if (session.user.email === "admin@drivio.com") {
      return Response.json({
        _id: "admin-system",
        name: "System Admin",
        email: "admin@drivio.com",
        role: "admin",
      }, { status: 200 });
    }

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return Response.json(
        {
          message: "User not found ",
        },
        { status: 400 },
      );
    }

    return Response.json(user, { status: 200 });
  } catch (error) {
    return Response.json(
      {
        message: `Error is ${error}`,
      },
      { status: 500 },
    );
  }
}
