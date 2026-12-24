// Create an admin:
//   node scripts/create-admin.js you@example.com "Your Name"
import { Admin, askPasswordHash, runAdminTask } from "./adminTools.mjs";

const email = process.argv[2]?.trim().toLowerCase();
const name = process.argv[3] || "Admin";

if (!email?.includes("@") || process.argv.length > 4) {
  console.error(
    'Usage: node scripts/create-admin.js you@example.com "Your Name"\n' +
      "The password is asked for when the script runs."
  );
  process.exit(1);
}

runAdminTask(async () => {
  if (await Admin.exists({ email })) {
    throw new Error(
      `${email} is already an admin. Use scripts/reset-admin-password.ts to change the password.`
    );
  }

  const password = await askPasswordHash();
  await Admin.create({ email, name, password });
  console.log(`Admin created: ${email}`);
  console.log("Log in at http://localhost:3000/e-admin/login");
});
