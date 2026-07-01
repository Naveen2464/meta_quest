import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import selfsigned from "selfsigned";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const port = Number(process.env.PORT || 3000);

const app = express();

const mimeTypes = {
  ".fbx": "application/octet-stream",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".hdr": "image/vnd.radiance",
  ".tga": "image/x-tga",
  ".wasm": "application/wasm",
};

const staticHeaders = (res, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (mimeTypes[ext]) {
    res.setHeader("Content-Type", mimeTypes[ext]);
  }

  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  res.setHeader("Access-Control-Allow-Origin", "*");
};

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use((_, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(express.static(path.join(rootDir, "public"), { setHeaders: staticHeaders, extensions: ["html"] }));
app.use("/assets", express.static(path.join(rootDir, "assets"), { setHeaders: staticHeaders }));
app.use("/models", express.static(path.join(rootDir, "models"), { setHeaders: staticHeaders }));
app.use("/textures", express.static(path.join(rootDir, "textures"), { setHeaders: staticHeaders }));
app.use("/src", express.static(path.join(rootDir, "src"), { setHeaders: staticHeaders }));
app.use("/scripts", express.static(path.join(rootDir, "scripts"), { setHeaders: staticHeaders }));
app.use("/vendor", express.static(path.join(rootDir, "node_modules", "three", "build"), { setHeaders: staticHeaders }));
app.use("/addons", express.static(path.join(rootDir, "node_modules", "three", "examples", "jsm"), { setHeaders: staticHeaders }));

app.get("/healthz", (_, res) => {
  res.json({ ok: true });
});

const notesPath = path.join(rootDir, "patient_notes.json");

function readNotes() {
  if (fs.existsSync(notesPath)) {
    try {
      return JSON.parse(fs.readFileSync(notesPath, "utf8"));
    } catch {
      return {};
    }
  }
  return {};
}

app.get("/api/notes", (_, res) => {
  res.json(readNotes());
});

app.post("/api/notes", (req, res) => {
  try {
    fs.writeFileSync(notesPath, JSON.stringify(req.body, null, 2), "utf8");
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to save notes" });
  }
});

app.post("/api/translate", async (req, res) => {
  try {
    const { text, targetLang } = req.body;
    if (!text || !targetLang) {
      return res.status(400).json({ error: "Missing text or targetLang" });
    }
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=auto&tl=${targetLang}&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google API responded with status ${response.status}`);
    }
    const result = await response.json();
    if (result && result[0]) {
      const translatedText = result[0].map(item => item[0] || "").join("");
      return res.json({ translatedText });
    }
    throw new Error("Invalid response format from Google API");
  } catch (err) {
    console.error("Translation error:", err);
    res.status(500).json({ error: "Failed to translate text" });
  }
});

app.get("/", (_, res) => {
  res.sendFile(path.join(rootDir, "public", "index.html"));
});

function getNetworkUrls(activePort, secure) {
  const protocol = secure ? "https" : "http";
  const urls = [];
  const interfaces = os.networkInterfaces();

  for (const entries of Object.values(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.family !== "IPv4" || entry.internal) {
        continue;
      }

      urls.push(`${protocol}://${entry.address}:${activePort}`);
    }
  }

  return urls;
}

async function getOrCreateCertificates() {
  const certDir = path.join(rootDir, ".certs");
  const keyPath = path.join(certDir, "key.pem");
  const certPath = path.join(certDir, "cert.pem");

  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    return {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath),
    };
  }

  console.log("Generating self-signed SSL certificates for HTTPS/WebXR...");
  if (!fs.existsSync(certDir)) {
    fs.mkdirSync(certDir, { recursive: true });
  }

  // Get local IP addresses to add to Subject Alternative Names (SAN)
  // this is important for mobile devices / Quest to access via IP
  const altNames = ["localhost", "127.0.0.1"];
  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.family === "IPv4" && !entry.internal) {
        altNames.push(entry.address);
      }
    }
  }

  const attrs = [{ name: "commonName", value: "localhost" }];
  const pems = await selfsigned.generate(attrs, {
    keySize: 2048,
    days: 365,
    algorithm: "sha256",
    extensions: [
      {
        name: "basicConstraints",
        cA: true,
      },
      {
        name: "keyUsage",
        keyCertSign: true,
        digitalSignature: true,
        nonRepudiation: true,
        keyEncipherment: true,
        dataEncipherment: true,
      },
      {
        name: "subjectAltName",
        altNames: altNames.map((ipOrHost) => {
          const isIp = /^[0-9.]+$/.test(ipOrHost);
          return isIp ? { type: 7, ip: ipOrHost } : { type: 2, value: ipOrHost };
        }),
      },
    ],
  });

  fs.writeFileSync(keyPath, pems.private);
  fs.writeFileSync(certPath, pems.cert);
  fs.writeFileSync(path.join(certDir, "cert.crt"), pems.cert);

  return {
    key: pems.private,
    cert: pems.cert,
  };
}

async function createServer() {
  if (process.env.DISABLE_HTTPS === "true") {
    return { secure: false, server: http.createServer(app) };
  }

  const keyPath = process.env.HTTPS_KEY_PATH;
  const certPath = process.env.HTTPS_CERT_PATH;

  if (keyPath && certPath && fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    return {
      secure: true,
      server: https.createServer(
        {
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
        },
        app
      ),
    };
  }

  try {
    const certs = await getOrCreateCertificates();
    return {
      secure: true,
      server: https.createServer(certs, app),
    };
  } catch (err) {
    console.error("Failed to generate or load self-signed certificates, falling back to HTTP:", err);
    return { secure: false, server: http.createServer(app) };
  }
}

const { secure, server } = await createServer();

server.listen(port, "0.0.0.0", () => {
  const protocol = secure ? "https" : "http";
  console.log("====================================");
  console.log(`ThreejsXR Modern server running`);
  console.log(`Local   : ${protocol}://localhost:${port}`);
  for (const url of getNetworkUrls(port, secure)) {
    console.log(`Network : ${url}`);
  }
  console.log(secure ? "HTTPS mode enabled" : "HTTP mode enabled. Set HTTPS_KEY_PATH and HTTPS_CERT_PATH for HTTPS.");
  console.log("====================================");
});

export default app;
