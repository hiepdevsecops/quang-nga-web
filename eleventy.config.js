import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

export default function (eleventyConfig) {
  // Tai nguyen tinh
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.addPassthroughCopy("src/uploads");
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  // Font tu host (latin + vietnamese) -> khong goi Google Fonts, khong chan render
  for (const w of [400, 700, 800]) {
    for (const s of ["latin", "vietnamese"]) {
      const f = `be-vietnam-pro-${s}-${w}-normal.woff2`;
      eleventyConfig.addPassthroughCopy({ [`node_modules/@fontsource/be-vietnam-pro/files/${f}`]: `fonts/${f}` });
    }
  }
  eleventyConfig.addWatchTarget("src/_includes/generated/");

  // Tu toi uu MOI <img> trong HTML: AVIF + WebP + JPEG, nhieu kich thuoc, lazy-load
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["avif", "webp", "auto"],
    widths: [400, 800, 1200],
    svgShortCircuit: true,
    urlPath: "/img/",
    outputDir: "./_site/img/",
    failOnError: false,
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async", sizes: "(min-width: 1024px) 33vw, 100vw" },
      pictureAttributes: {},
    },
  });

  // Chan production build khi con so lieu nhap (chi cho phep o Deploy Preview / may local)
  eleventyConfig.on("eleventy.before", async () => {
    const ctx = process.env.CONTEXT; // Netlify: production | deploy-preview | branch-deploy
    if (ctx !== "production") return;
    const fs = await import("node:fs");
    const nhap = ["src/_data/kinhdoanh.json", "src/_data/banggia.json"].filter(
      (f) => JSON.parse(fs.readFileSync(f, "utf8")).nhap === true
    );
    if (nhap.length) {
      throw new Error(
        `Khong deploy production: ${nhap.join(", ")} van dang "nhap": true. Dien so lieu that roi doi thanh false.`
      );
    }
  });

  // dd/mm/yyyy
  eleventyConfig.addFilter("dateVi", (value) => {
    const d = new Date(value);
    const p = (n) => String(n).padStart(2, "0");
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear();
  });
  eleventyConfig.addFilter("dateISO", (value) => new Date(value).toISOString());
  // "035 321 8558" -> "0353218558"
  eleventyConfig.addFilter("telLink", (s) => String(s == null ? "" : s).replace(/[^\d+]/g, ""));
  // "035 321 8558" -> "+84353218558" (schema)
  eleventyConfig.addFilter("telIntl", (s) => {
    const d = String(s == null ? "" : s).replace(/\D/g, "");
    return d.startsWith("0") ? "+84" + d.slice(1) : "+" + d;
  });
  eleventyConfig.addFilter("youtubeId", (url) => {
    if (!url) return "";
    const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return m ? m[1] : "";
  });
  eleventyConfig.addFilter("excerptFallback", (content, max) => {
    const text = String(content || "").replace(/<[^>]+>/g, "").trim();
    const n = max || 140;
    return text.length > n ? text.slice(0, n) + "…" : text;
  });
  eleventyConfig.addFilter("encodeURI", (s) => encodeURI(String(s || "")));
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));
  // Thay "{{ kinhdoanh.x }}" trong chuoi du lieu (FAQ) bang gia tri that
  eleventyConfig.addFilter("fill", (s, kd) =>
    String(s || "").replace(/\{\{\s*kinhdoanh\.(\w+)\s*\}\}/g, (_, k) => (kd && kd[k]) || "")
  );
  eleventyConfig.addFilter("isVideo", (s) => /\.(mp4|webm|mov)$/i.test(String(s || "")));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
