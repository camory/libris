import { spawn } from "node:child_process";
import type { TestProject } from "vitest/node";

const port = 9099;

export default async function setup(project: TestProject) {
  const mock = spawn(
    "contracteer",
    [
      "mock",
      "https://raw.githubusercontent.com/camory/libris-api/v1.3.0/openapi.yaml",
      "-p",
      String(port),
    ],
    { stdio: ["ignore", "pipe", "inherit"] },
  );

  await new Promise<void>((resolve, reject) => {
    let output = "";
    mock.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
      if (output.includes(`started on port ${port}`)) {
        resolve();
      }
    });
    mock.on("exit", (code) => {
      reject(new Error(`contracteer mock exited with ${code}\n${output}`));
    });
  });

  project.provide("mockBaseUrl", `http://localhost:${port}`);

  return () => {
    mock.kill();
  };
}
