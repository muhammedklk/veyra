import { randomBytes } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const maxBytes = 16 * 1024;
const services = new Set(["road", "ocean", "air", "warehouse", "unsure"]);
const emailPattern = /^[^\s@]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

function validText(value, max, required = true) {
  return typeof value === "string" && value.length <= max && (!required || value.trim().length > 0);
}

function validate(input) {
  if (input?.type !== "contact" && input?.type !== "quote") return { error: "Choose a request type." };
  const { type, name, email, message = "", service, origin, destination, weight = "" } = input;

  if (!validText(name, 100)) return { error: "Enter your name in 100 characters or fewer." };
  if (!validText(email, 180) || !emailPattern.test(email.trim())) return { error: "Enter a valid email address." };
  if (!validText(message, 2000, type === "contact")) {
    return { error: "Enter a message of up to 2,000 characters." };
  }

  // Copy only the fields the form requested. No request headers or client metadata.
  const entry = { type, name: name.trim(), email: email.trim(), message: message.trim() };
  if (type === "quote") {
    if (!services.has(service)) return { error: "Choose a freight service." };
    if (!validText(origin, 120) || !validText(destination, 120)) {
      return { error: "Enter an origin and destination of up to 120 characters each." };
    }
    if (!validText(weight, 60, false)) return { error: "Keep the weight under 61 characters." };
    Object.assign(entry, { service, origin: origin.trim(), destination: destination.trim(), weight: weight.trim() });
  }
  return entry;
}

export function createRequestHandler(directory = ".veyra-private") {
  return async function receive(req, res, next) {
    if (req.url.split("?")[0] !== "/api/requests") return next();
    function reply(status, data) {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify(data));
    }

    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return reply(405, { error: "Only POST is supported." });
    }
    const { host, origin, "sec-fetch-site": site } = req.headers;
    const protocol = req.socket.encrypted ? "https" : "http";
    if (!/^(localhost|127\.0\.0\.1|\[::1\]|terminal\.local)(:\d+)?$/i.test(host)
      || (origin !== undefined && origin !== `${protocol}://${host}`)
      || (site !== undefined && site !== "same-origin")) {
      return reply(403, { error: "Submit this form from the website." });
    }
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return reply(415, { error: "Send the form as JSON." });
    }

    let input;
    try {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        bytes += chunk.length;
        if (bytes > maxBytes) {
          req.resume();
          return reply(413, { error: "The form is too large." });
        }
        chunks.push(chunk);
      }
      input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      return reply(400, { error: "Invalid JSON." });
    }
    const entry = validate(input);
    if (entry.error) return reply(422, entry);

    const id = `VY-${randomBytes(6).toString("hex").toUpperCase()}`;
    const record = { id, createdAt: new Date().toISOString(), ...entry };
    try {
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await appendFile(join(directory, "requests.jsonl"), JSON.stringify(record) + "\n", { mode: 0o600 });
    } catch {
      return reply(500, { error: "Unable to save your request. Please try again later." });
    }
    return reply(201, { id });
  };
}
