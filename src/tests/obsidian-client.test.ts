import { createServer, type Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ObsidianClient } from "@/lib/obsidian/client";

describe("Obsidian note exports", () => {
    const notes = new Map<string, string>();
    let server: Server;
    let client: ObsidianClient;

    beforeAll(async () => {
        server = createServer(async (request, response) => {
            // Obsidian decodes each URL segment separately. An encoded slash
            // inside a segment is not a valid file or folder name.
            const segments = (request.url ?? "")
                .slice("/vault/".length)
                .split("/")
                .map(decodeURIComponent);
            if (segments.some((segment) => segment.includes("/"))) {
                response.writeHead(404).end("Not Found");
                return;
            }
            let content = "";
            for await (const chunk of request) content += chunk.toString();
            notes.set(segments.join("/"), content);
            response.writeHead(204).end();
        });
        await new Promise<void>((resolve) =>
            server.listen(0, "127.0.0.1", resolve),
        );
        const address = server.address();
        if (!address || typeof address === "string")
            throw new Error("No test port");
        client = new ObsidianClient({
            apiUrl: `http://127.0.0.1:${address.port}`,
            apiKey: "test-key",
        });
    });

    afterAll(async () => {
        await new Promise<void>((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
            server.closeAllConnections();
        });
    });

    it.each([
        "note.md",
        "_scratch/incoming_plaud/call.md",
        "Meeting Notes/Incoming calls/Josh #1 & Danielle.md",
        "Meetings/日本語/100% complete.md",
        "Meetings/literal%2Fname.md",
    ])("writes the full note at its intended path: %s", async (path) => {
        const content = `# Transcript\n\nExport for ${path}\n`;
        expect(await client.writeNote(path, content)).toEqual({
            success: true,
        });
        expect(notes.get(path)).toBe(content);
    });
});
