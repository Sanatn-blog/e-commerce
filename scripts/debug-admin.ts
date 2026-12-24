// List all admins. This only reads, it never changes anything:
//   npx tsx scripts/debug-admin.ts
import { Admin, runAdminTask } from "./adminTools.mjs";

runAdminTask(async () => {
  const admins = await Admin.find({}).select("email name createdAt");
  console.log(`Found ${admins.length} admin(s)`);
  for (const admin of admins) {
    console.log(
      `- ${admin.email} (${admin.name}), created ${admin.createdAt.toISOString().slice(0, 10)}`
    );
  }
});
