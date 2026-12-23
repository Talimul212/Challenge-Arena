const crypto = require("crypto");

// Cloudinary with plain HTTP calls, so no extra package is needed.
// The keys come from .env: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and
// CLOUDINARY_API_SECRET. CLOUDINARY_API_BASE is only for the tests.
const BASE = () => process.env.CLOUDINARY_API_BASE || "https://api.cloudinary.com";
const keys = () => ({
  cloud: process.env.CLOUDINARY_CLOUD_NAME,
  key: process.env.CLOUDINARY_API_KEY,
  secret: process.env.CLOUDINARY_API_SECRET,
});
const isReady = () => {
  const { cloud, key, secret } = keys();
  return !!(cloud && key && secret);
};

const TIMEOUT = 25 * 1000;
const MB = 1024 * 1024;

// Cloudinary checks the parameters in name order, joined with "&", with the
// secret at the end.
const sign = (params) =>
  crypto
    .createHash("sha1")
    .update(
      Object.keys(params)
        .sort()
        .map((name) => `${name}=${params[name]}`)
        .join("&") + keys().secret
    )
    .digest("hex");

const signed = (params) => {
  const clean = Object.fromEntries(
    Object.entries({
      ...params,
      timestamp: Math.floor(Date.now() / 1000),
    }).filter(([, value]) => value !== undefined && value !== "")
  );
  return { ...clean, api_key: keys().key, signature: sign(clean) };
};

const readAnswer = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Cloudinary answered ${res.status}`);
  }
  return data;
};

const post = async (path, fields, file) => {
  const form = new FormData();
  Object.entries(fields).forEach(([name, value]) =>
    form.append(name, String(value))
  );
  if (file) form.append("file", file.blob, file.name);
  const res = await fetch(`${BASE()}/v1_1/${keys().cloud}/${path}`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(TIMEOUT),
  });
  return readAnswer(res);
};

// The Admin API: only for reading here.
const admin = async (path) => {
  const { cloud, key, secret } = keys();
  const res = await fetch(`${BASE()}/v1_1/${cloud}/${path}`, {
    headers: {
      authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
    },
    signal: AbortSignal.timeout(TIMEOUT),
  });
  return readAnswer(res);
};

const toFile = (data) => ({
  url: data.secure_url,
  publicId: data.public_id,
  size: data.bytes,
  width: data.width,
  height: data.height,
  duration: data.duration,
});

// kind: "image" or "video". The folder is made when it is not there yet.
const upload = async (buffer, { kind = "image", folder, publicId, tags = [], contentType }) => {
  const fields = signed({ folder, public_id: publicId, tags: tags.join(",") });
  const data = await post(`${kind}/upload`, fields, {
    blob: new Blob([buffer], { type: contentType }),
    name: publicId || "upload",
  });
  return toFile(data);
};

const destroy = async (publicId, kind = "image") => {
  const data = await post(`${kind}/destroy`, signed({ public_id: publicId, invalidate: "true" }));
  return data.result === "ok" || data.result === "not found";
};

// What the browser needs to send a video straight to Cloudinary, so the
// big file never passes through our server.
const signUpload = ({ kind = "video", folder, publicId, tags = [] }) => ({
  url: `${BASE()}/v1_1/${keys().cloud}/${kind}/upload`,
  fields: signed({ folder, public_id: publicId, tags: tags.join(",") }),
});

// Asks Cloudinary itself whether the file is there, after a browser upload.
const getFile = async (publicId, kind = "video") =>
  toFile(await admin(`resources/${kind}/upload/${publicId}`));

// The usage of the whole account. Cloudinary updates it a few times a day,
// so it is kept for 10 minutes.
let cached = null;
const usage = async ({ fresh = false } = {}) => {
  if (!isReady()) return null;
  if (!fresh && cached && cached.until > Date.now()) return cached.value;
  const data = await admin("usage");
  const percent = data.credits?.used_percent ?? data.storage?.used_percent ?? 0;
  const value = {
    plan: data.plan || "",
    usedPercent: Math.round(Number(percent) * 100) / 100,
    creditsUsed: data.credits?.usage ?? null,
    creditsLimit: data.credits?.limit ?? null,
    storage: data.storage?.usage || 0,
    bandwidth: data.bandwidth?.usage || 0,
    files: data.resources ?? data.objects?.usage ?? 0,
    updatedAt: data.last_updated || null,
    imageMax: data.media_limits?.image_max_size_bytes || 10 * MB,
    videoMax: data.media_limits?.video_max_size_bytes || 100 * MB,
  };
  cached = { value, until: Date.now() + 10 * 60 * 1000 };
  return value;
};

// A smaller copy for the lists: Cloudinary makes it once and keeps it.
const thumbOf = (url, kind) => {
  if (!url?.includes("/upload/")) return url;
  const thumb = url.replace("/upload/", "/upload/c_limit,w_480,q_auto,f_auto/");
  return kind === "video"
    ? thumb.replace("/upload/c_limit", "/upload/so_0,c_limit").replace(/\.\w+$/, ".jpg")
    : thumb;
};

module.exports = { isReady, upload, destroy, signUpload, getFile, usage, thumbOf };
