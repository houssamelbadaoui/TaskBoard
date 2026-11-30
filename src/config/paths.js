import path from "node:path";
import { fileURLToPath } from "node:url";

// get the current file location
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// we define the public and private path
export const publicPath = path.join(__dirname, "../../public");
export const privatePath = path.join(__dirname, "../../private");
