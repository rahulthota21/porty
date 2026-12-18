import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { emailContactMessage } from "./contact-email.server";
import { tryNotify } from "./notify";
import { fetchBeyond, fetchDesigns, fetchList, fetchPost, fetchPosts } from "./beyond.server";
import { fetchSite, insertMessage } from "./site.server";

export const getSite = createServerFn({ method: "GET" }).handler(async () => fetchSite());

const slugInput = (d: unknown) => z.object({ slug: z.string().trim().min(1).max(200) }).parse(d);

export const getBeyond = createServerFn({ method: "GET" }).handler(async () => fetchBeyond());
export const getDesigns = createServerFn({ method: "GET" }).handler(async () => fetchDesigns());
export const getPosts = createServerFn({ method: "GET" }).handler(async () => fetchPosts());
export const getFavList = createServerFn({ method: "GET" })
  .validator(slugInput)
  .handler(async ({ data }) => fetchList(data.slug));
export const getPost = createServerFn({ method: "GET" })
  .validator(slugInput)
  .handler(async ({ data }) => fetchPost(data.slug));

const messageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  company: z.string().trim().max(150).optional(),
  message: z.string().trim().min(1).max(5000),
  // Hidden field a person leaves empty.
  trap: z.string().max(200).optional(),
});

export const sendMessage = createServerFn({ method: "POST" })
  .validator((d) => messageSchema.parse(d))
  .handler(async ({ data }) => {
    const { name, email, message, trap } = data;
    const company = data.company ? data.company : null;
    const id = await insertMessage({ name, email, company, message });
    if (!id) return { ok: false };
    if (trap) return { ok: true }; // a bot: stored, not emailed
    // The message is already saved, so a failed email never fails the form.
    await tryNotify(() => emailContactMessage(id, { name, email, company, message }));
    return { ok: true };
  });
