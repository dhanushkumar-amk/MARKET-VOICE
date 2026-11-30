import { cp, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
await mkdir(resolve("dist"), { recursive: true });
console.log("React UI source is ready at src/main.jsx; use Vite for production bundling.");
