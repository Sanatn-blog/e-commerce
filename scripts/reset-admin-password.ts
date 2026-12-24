// Change one admin's password:
//   npx tsx scripts/reset-admin-password.ts you@example.com
import { Admin, askPasswordHash, runAdminTask } from "./adminTools.mjs";

const email = process.argv[2]?.trim().toLowerCase();

if (!email?.includes("@") || process.argv.length > 3) {
  console.error(
    "Usage: npx tsx scripts/reset-admin-password.ts you@example.com\n" +
      "The password is asked for when the script runs.\n" +
      "To see all admins: npx tsx scripts/debug-admin.ts"
  );
  process.exit(1);
}

runAdminTask(async () => {
  const admin = await Admin.findOne({ email });
  if (!admin) throw new Error(`No admin found with email ${email}`);

  admin.password = await askPasswordHash();
  await admin.save();
  console.log(`Password changed for ${admin.email}`);
});
