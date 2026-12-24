// Shared by the admin scripts. Passwords are always typed in when a script
// runs, never written in the code or passed on the command line.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";

const MIN_LENGTH = 12;

const AdminSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Admin = mongoose.model("Admin", AdminSchema);

/**
 * Connect, run the task, then always disconnect.
 * @param {() => Promise<void>} task
 */
export async function runAdminTask(task) {
  try {
    dotenv.config({ path: ".env", quiet: true });
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL not found in .env file");
    }
    await mongoose.connect(process.env.MONGODB_URL);
    console.log(`Database: ${mongoose.connection.name}\n`);
    await task();
  } catch (error) {
    console.error("Error:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

/** Ask for a new password twice without showing it, and return its hash. */
export async function askPasswordHash() {
  const hidden = new Writable({ write: (_chunk, _encoding, done) => done() });
  const rl = createInterface({
    input: process.stdin,
    output: hidden,
    terminal: Boolean(process.stdin.isTTY),
  });
  rl.on("SIGINT", () => process.exit(130));
  const lines = rl[Symbol.asyncIterator]();

  /** @param {string} label */
  const ask = async (label) => {
    process.stdout.write(label);
    const { value, done } = await lines.next();
    process.stdout.write("\n");
    if (done) throw new Error("No password entered. Nothing was changed.");
    return value;
  };

  try {
    const password = await ask(
      `New password (at least ${MIN_LENGTH} characters, hidden): `
    );
    if (password.length < MIN_LENGTH) {
      throw new Error(
        `Password must be at least ${MIN_LENGTH} characters. Nothing was changed.`
      );
    }
    if ((await ask("Type it again: ")) !== password) {
      throw new Error("Passwords do not match. Nothing was changed.");
    }
    return await bcrypt.hash(password, 12);
  } finally {
    rl.close();
  }
}
