import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const contentPath = join(root, "src/Experience/World/projects.json");
const uploadsPath = join(root, "public/uploads");
const maxContentBytes = 1_000_000;
const maxUploadBytes = 300 * 1024 * 1024;
const sketches = new Set(["house", "table", "pencil", "books", "leaf"]);
const mimeExtensions = new Map([
  ["image/jpeg", ".jpg"], ["image/png", ".png"], ["image/webp", ".webp"], ["image/gif", ".gif"],
  ["video/mp4", ".mp4"], ["video/webm", ".webm"], ["application/pdf", ".pdf"],
]);

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

async function readJson(req, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw Object.assign(new Error("请求内容过大。"), { status: 413 });
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function cleanText(value, label, maxLength, required = false) {
  if (typeof value !== "string") throw new Error(label + " 必须是文字。");
  const text = value.trim();
  if (required && !text) throw new Error(label + " 不能为空。");
  if (text.length > maxLength) throw new Error(label + " 最多 " + maxLength + " 个字符。");
  return text;
}

function validateProjects(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 6) {
    throw new Error("项目数量需为 1 到 6 个。");
  }
  return value.map((project, projectIndex) => {
    if (!project || typeof project !== "object" || !sketches.has(project.sketch)) {
      throw new Error("项目模板数据无效。");
    }
    const ink = typeof project.ink === "string" && /^#[0-9a-f]{6}$/i.test(project.ink) ? project.ink : "#456457";
    const links = Array.isArray(project.links) ? project.links.slice(0, 20).map((link) => ({
      label: cleanText(link.label, "链接名称", 80, true),
      url: cleanText(link.url, "链接地址", 1000, true),
    })) : [];
    const media = Array.isArray(project.media) ? project.media.slice(0, 30).map((item) => {
      if (!["image", "video", "pdf"].includes(item.type)) throw new Error("媒体类型无效。");
      return {
        type: item.type,
        src: cleanText(item.src, "媒体路径", 1000, true),
        alt: cleanText(item.alt || "", "图片说明", 200),
        caption: cleanText(item.caption || "", "媒体说明", 300),
      };
    }) : [];
    return {
      title: cleanText(project.title, "项目名称", 120, true),
      english: cleanText(project.english || "", "英文标题", 120),
      kind: cleanText(project.kind || "", "项目分类", 80),
      ink,
      imageIndex: Number.isInteger(project.imageIndex) && project.imageIndex >= 0 && project.imageIndex < 6 ? project.imageIndex : projectIndex,
      sketch: project.sketch,
      subtitle: cleanText(project.subtitle || "", "项目摘要", 240),
      body: cleanText(project.body || "", "项目介绍", 5000),
      links,
      media,
    };
  });
}

function localRequest(req) {
  const address = req.socket.remoteAddress || "";
  return address === "127.0.0.1" || address === "::1" || address === "::ffff:127.0.0.1";
}

function portfolioEditor() {
  return {
    name: "local-portfolio-editor",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = new URL(req.url || "/", "http://localhost").pathname;
        if (!pathname.startsWith("/__editor/")) return next();
        if (!localRequest(req)) return send(res, 403, { error: "编辑接口只允许本机访问。" });
        try {
          if (pathname === "/__editor/projects" && req.method === "GET") {
            const projects = JSON.parse(await readFile(contentPath, "utf8"));
            return send(res, 200, { projects });
          }
          if (pathname === "/__editor/projects" && req.method === "PUT") {
            const projects = validateProjects(await readJson(req, maxContentBytes));
            await writeFile(contentPath, JSON.stringify(projects, null, 2) + "\n", "utf8");
            return send(res, 200, { ok: true, count: projects.length });
          }
          if (pathname === "/__editor/upload" && req.method === "POST") {
            const mime = (req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
            const extension = mimeExtensions.get(mime);
            if (!extension) return send(res, 415, { error: "支持 JPG、PNG、WebP、GIF 图片、MP4/WebM 视频和 PDF 文档。" });
            const chunks = [];
            let size = 0;
            let tooLarge = false;
            for await (const chunk of req) {
              size += chunk.length;
              if (size > maxUploadBytes) tooLarge = true;
              else chunks.push(chunk);
            }
            if (tooLarge) return send(res, 413, { error: "单个文件不能超过 300 MB。" });
            await mkdir(uploadsPath, { recursive: true });
            const filename = randomUUID() + extension;
            await writeFile(join(uploadsPath, filename), Buffer.concat(chunks));
            return send(res, 201, { src: "uploads/" + filename, type: mime === "application/pdf" ? "pdf" : mime.startsWith("video/") ? "video" : "image" });
          }
          return send(res, 404, { error: "编辑接口不存在。" });
        } catch (error) {
          return send(res, error.status || 400, { error: error.message || "本地编辑服务发生错误。" });
        }
      });
    },
  };
}

export default {
  plugins: [portfolioEditor()],
  server: { host: "127.0.0.1" },
};