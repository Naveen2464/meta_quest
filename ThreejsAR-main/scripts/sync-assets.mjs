import { cpSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, "..");

const tasks = [
  {
    from: path.join(root, "public", "brain.fbx"),
    to: path.join(root, "models", "brain.fbx"),
  },
  {
    from: path.join(root, "public", "organ.fbx"),
    to: path.join(root, "models", "organ.fbx"),
  },
  {
    from: path.join(root, "public", "mamoth.fbx"),
    to: path.join(root, "models", "mamoth.fbx"),
  },
  {
    from: path.join(root, "public", "model", "material", "polys.tga"),
    to: path.join(root, "textures", "polys.tga"),
  },
  {
    from: path.join(root, "public", "model", "material", "colon.tga"),
    to: path.join(root, "textures", "colon.tga"),
  },
];

for (const task of tasks) {
  if (!existsSync(task.from)) {
    continue;
  }

  mkdirSync(path.dirname(task.to), { recursive: true });
  cpSync(task.from, task.to, { force: true });
}

console.log("Assets synced to models/ and textures/");
