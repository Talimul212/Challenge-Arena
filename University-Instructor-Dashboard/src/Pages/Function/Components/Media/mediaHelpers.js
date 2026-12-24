import { publicRequest } from "../../../../requestMethod";
import { vercel } from "../../../../helpers/api";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { prepareImage } from "../../../../helpers/prepareImage";

// The places of the app where a file is used, with the words people see.
export const PLACES = [
  ["gallery", "Gallery", "🖼️"],
  ["posts", "Newsfeed", "📰"],
  ["ads", "Buy and sell", "🏷️"],
  ["teachers", "Teachers", "🧑‍🏫"],
  ["profiles", "Student photos", "🎓"],
  ["faculties", "Faculties", "🏛️"],
  ["slides", "Home slider", "🎞️"],
  ["library", "Media library", "📁"],
];
const PLACE = Object.fromEntries(
  PLACES.map(([key, label, emoji]) => [key, { label, emoji }])
);
export const placeOf = (key) => PLACE[key] || { label: key, emoji: "📁" };

// Where a file is kept. The color is only a mark beside the name.
export const PROVIDERS = {
  cloudinary: { name: "Cloudinary", dot: "bg-sky-500" },
  imgbb: { name: "ImgBB", dot: "bg-violet-500" },
  mongodb: { name: "Our database", dot: "bg-[#2E9E5B]" },
};
export const providerOf = (key) =>
  PROVIDERS[key] || { name: key, dot: "bg-slate-400" };

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const PHOTO_SIDE = 1600; // the longest side of a library photo

// "70 B", "12 KB", "3.4 MB", "1.2 GB"
export const sizeOf = (bytes) => {
  const value = Number(bytes) || 0;
  if (value < 1e3) return `${value} B`;
  if (value < 1e6) return `${Math.ceil(value / 1e3)} KB`;
  if (value < 1e9) return `${(value / 1e6).toFixed(1)} MB`;
  return `${(value / 1e9).toFixed(2)} GB`;
};

// "0:35", "12:04", "1:02:03"
export const durationOf = (seconds) => {
  const all = Math.round(Number(seconds) || 0);
  const parts = [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60];
  const [hours, minutes, rest] = parts;
  const tail = `${String(rest).padStart(2, "0")}`;
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${tail}`
    : `${minutes}:${tail}`;
};

// The link the apps use. It keeps working when a file moves.
export const linkOf = (item) => `${vercel}/images/${item.filename}`;
// big: the full file; otherwise the small copy for the grid.
export const srcOf = (item, big = false) => {
  if (!item.url) return linkOf(item);
  return big ? item.url : item.thumb || item.url;
};

export const nameOf = (item) =>
  item.originalname ||
  item.usedIn?.label ||
  (item.kind === "video" ? "A video" : "A photo");

const messageOf = (err) =>
  err?.isAxiosError ? getErrorMessage(err) : err?.message || "Upload failed";

// A photo: uploaded to our server first, then moved to the place with room.
// Returns the answer { message, data }; throws an Error with a clear message.
export const uploadPhoto = async (file, tags) => {
  try {
    const formData = new FormData();
    formData.append("image", await prepareImage(file, PHOTO_SIDE));
    const uploaded = await publicRequest.post("/file-upload", formData, {
      timeout: 60000,
    });
    const res = await publicRequest.post(
      "/media/photos",
      { filename: uploaded.data.filename, originalname: file.name, tags },
      { timeout: 60000 }
    );
    return res.data;
  } catch (err) {
    throw new Error(messageOf(err));
  }
};

// A video goes from this browser straight to Cloudinary, so the big file
// never passes through our server. onProgress gets 0 to 100.
export const uploadVideo = async (file, tags, onProgress) => {
  try {
    const started = await publicRequest.post("/media/videos", {
      name: file.name,
      size: file.size,
      contentType: file.type,
      tags,
    });
    const { _id, upload } = started.data.data;
    const answer = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", upload.url);
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable)
          onProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        let data = {};
        try {
          data = JSON.parse(xhr.responseText);
        } catch {
          data = {};
        }
        if (xhr.status >= 200 && xhr.status < 300 && data.public_id)
          resolve(data);
        else
          reject(
            new Error(
              data?.error?.message || `Cloudinary answered ${xhr.status}`
            )
          );
      };
      xhr.onerror = () =>
        reject(
          new Error("The upload stopped. Check the internet and try again.")
        );
      const formData = new FormData();
      Object.entries(upload.fields).forEach(([name, value]) =>
        formData.append(name, value)
      );
      formData.append("file", file);
      xhr.send(formData);
    });
    const res = await publicRequest.put(
      `/media/videos/${_id}`,
      { publicId: answer.public_id },
      { timeout: 30000 }
    );
    return res.data;
  } catch (err) {
    throw new Error(messageOf(err));
  }
};
