import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

export const runtime = "nodejs";

// The Ant Kernels are WASM files that ship inside node_modules. Serving them
// through this route keeps 327 MB out of the repository while giving the Voz
// runtime the directory it expects (assetsUrl="/ant-web/").
const ROOT = path.resolve(
  process.cwd(),
  "node_modules",
  "@desert-ant-labs",
  "ant-web",
);

const TYPES: Record<string, string> = {
  ".wasm": "application/wasm",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const target = path.resolve(ROOT, ...segments);

  if (target !== ROOT && !target.startsWith(`${ROOT}${path.sep}`)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const stat = await fs.stat(target);
    if (!stat.isFile()) return new Response("Not found", { status: 404 });

    const stream = Readable.toWeb(
      createReadStream(target),
    ) as unknown as ReadableStream;

    return new Response(stream, {
      headers: {
        "Content-Type":
          TYPES[path.extname(target)] ?? "application/octet-stream",
        "Content-Length": String(stat.size),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
