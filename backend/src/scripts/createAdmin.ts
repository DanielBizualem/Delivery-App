import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../drizzle/db.js";
import { users, systemAdmins } from "../drizzle/schema.js";

async function main() {
    const { ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD, ADMIN_NAME } = process.env;

    if (!ADMIN_EMAIL || !ADMIN_PHONE || !ADMIN_NAME || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
        throw new Error("Set all ADMIN_ values; the password needs 8+ characters");
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    await db.transaction(async (tx) => {
        const [user] = await tx.insert(users)
            .values({
                email: ADMIN_EMAIL.toLowerCase().trim(),
                phoneNumber: ADMIN_PHONE.trim(),
                passwordHash,
                role: "admin",
            })
            .returning({ userId: users.userId });

        await tx.insert(systemAdmins).values({ userId: user!.userId, fullname: ADMIN_NAME });
    });

    console.log("Admin created");
}

main()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error(err.cause?.message ?? err.message);
        process.exit(1);
    });