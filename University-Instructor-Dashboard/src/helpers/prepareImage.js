const MAX_SIDE = 800;

// Makes a photo small before it is uploaded: a 5 MB phone photo becomes about
// 100 KB, so it uploads fast and stays under the server's limit.
// maxSide: the longest side in pixels (the Media page keeps more).
export const prepareImage = async (file, maxSide = MAX_SIDE) => {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (err) {
    throw new Error("This file is not a supported image");
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // PNG keeps the transparent background of logos.
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, type, 0.85)
  );
  if (!blob) throw new Error("This file is not a supported image");
  const name = file.name.replace(/\.[^.]*$/, "") || "photo";
  return new File([blob], `${name}.${type === "image/png" ? "png" : "jpg"}`, {
    type,
  });
};
