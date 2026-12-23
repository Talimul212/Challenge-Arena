// ImgBB: a second free place for photos (no videos). The key comes from
// .env: IMGBB_API_KEY. IMGBB_API_BASE is only for the tests.
// ImgBB has no delete in its API, so a removed photo stays there.
const BASE = () => process.env.IMGBB_API_BASE || "https://api.imgbb.com";
const isReady = () => !!process.env.IMGBB_API_KEY;

const upload = async (buffer, { name, contentType }) => {
  const form = new FormData();
  form.append("image", new Blob([buffer], { type: contentType }), name);
  form.append("name", name);
  const key = encodeURIComponent(process.env.IMGBB_API_KEY);
  const res = await fetch(`${BASE()}/1/upload?key=${key}`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(25 * 1000),
  });
  const data = await res.json().catch(() => ({}));
  const item = data?.data;
  if (!res.ok || !/^https?:\/\//.test(item?.url || "")) {
    throw new Error(data?.error?.message || `ImgBB answered ${res.status}`);
  }
  return {
    url: item.url,
    publicId: item.id || null,
    deleteUrl: item.delete_url || null,
    size: Number(item.size) || buffer.length,
    width: Number(item.width) || undefined,
    height: Number(item.height) || undefined,
  };
};

module.exports = { isReady, upload };
