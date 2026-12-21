import { vercel } from "./api";

export const imageUrl = (photo) => `${vercel}/images/${photo?.filename}`;
