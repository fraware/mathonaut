import { cpSync, rmSync } from "node:fs";
const output = new URL("../dist/", import.meta.url);
rmSync(output, { recursive: true, force: true });
cpSync(new URL("../docs/", import.meta.url), output, { recursive: true });
