// Change the password when there is only one admin:
//   npx tsx scripts/quick-reset.ts
import { Admin, askPasswordHash, runAdminTask } from "./adminTools.mjs";

runAdminTask(async () => {
  const admins = await Admin.find({}).limit(2);
  if (admins.length === 0) {
    throw new Error("No admin found. Create one with scripts/create-admin.js");
  }
  if (admins.length > 1) {
    throw new Error(
      "There is more than one admin. Use scripts/reset-admin-password.ts with an email."
    );
  }

  const [admin] = admins;
  console.log(`Changing the password for ${admin.email}`);
  admin.password = await askPasswordHash();
  await admin.save();
  console.log("Password changed");
});
