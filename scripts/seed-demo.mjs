/**
 * 把 public/demo/ 的示範照片與對應的作品資料灌進 Sanity。
 *
 * 用法（token 從 .env.local 讀取，不會出現在指令或輸出中）：
 *   pnpm seed:demo
 *
 * 特性：
 * - 可重複執行。圖片資產由 Sanity 依內容雜湊去重，文件使用固定 _id 覆寫，
 *   不會產生重複資料。
 * - 只動 _id 以 demo- 開頭的文件，不會碰到你在 Studio 自己建立的內容。
 * - siteSettings 僅在尚未存在時建立，不會覆蓋你填過的設定。
 *
 * 要移除全部示範內容：在 Studio 刪除標題對應的作品與系列，或執行
 *   pnpm seed:demo --clean
 */
import { createClient } from "@sanity/client";
import { LexoRank } from "lexorank";
import { createReadStream } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEMO_DIR = path.join(ROOT, "public/demo");

/** 所有由此腳本建立的文件都用這個 _id 前綴，方便辨識與清除 */
const DEMO_ID_PREFIX = "demo-";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error(
    "缺少環境變數。請確認 .env.local 內有 NEXT_PUBLIC_SANITY_PROJECT_ID 與 SANITY_API_WRITE_TOKEN，\n" +
      "並以 `pnpm seed:demo` 執行（會自動載入 .env.local）。"
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2026-07-01",
  useCdn: false,
});

const COLLECTIONS = [
  {
    _id: "demo-collection-landscape",
    title: "地景",
    slug: "landscape",
    description: "在移動之間，被光留下的地形。",
  },
  {
    _id: "demo-collection-nocturne",
    title: "夜色",
    slug: "nocturne",
    description: "沒有太陽以後，顏色才開始說話。",
  },
  {
    _id: "demo-collection-studies",
    title: "習作",
    slug: "studies",
    description: "不為什麼而拍的那些。",
  },
];

const WORKS = [
  {
    _id: "demo-work-ridge-line",
    title: "Ridge Line",
    slug: "ridge-line",
    year: 2025,
    client: "自主創作",
    collection: "landscape",
    description: "連續三個傍晚，同一道稜線。\n光每天都不一樣，山始終沒有動。",
    cover: "dusk-ridge",
    images: [
      ["dusk-ridge", "第一晚，雲還沒散"],
      ["dusk-tower", null],
      ["sepia-field", "回程，風大"],
    ],
  },
  {
    _id: "demo-work-tower-dusk",
    title: "Tower, Dusk",
    slug: "tower-dusk",
    year: 2025,
    collection: "landscape",
    description: "等到最後一班車經過。",
    cover: "dusk-tower",
    images: [
      ["dusk-tower", null],
      ["bloom-dawn", null],
    ],
  },
  {
    _id: "demo-work-fog-valley",
    title: "Fog Valley",
    slug: "fog-valley",
    year: 2024,
    client: "Field Notes",
    collection: "landscape",
    description: "能見度不到五十公尺的那個早上。",
    cover: "fog-valley",
    images: [
      ["fog-valley", null],
      ["fog-still", "站了四十分鐘"],
      ["steel-shore", null],
    ],
  },
  {
    _id: "demo-work-still-morning",
    title: "Still, Morning",
    slug: "still-morning",
    year: 2024,
    collection: "studies",
    description: "沒有事情發生，所以按了快門。",
    cover: "fog-still",
    images: [
      ["fog-still", null],
      ["forest-mist", null],
    ],
  },
  {
    _id: "demo-work-night-coast",
    title: "Night Coast",
    slug: "night-coast",
    year: 2024,
    collection: "nocturne",
    description: "長曝三十秒，海面變成一塊布。",
    cover: "night-coast",
    images: [
      ["night-coast", null],
      ["steel-shore", "退潮之後"],
    ],
  },
  {
    _id: "demo-work-dune",
    title: "Dune",
    slug: "dune",
    year: 2023,
    client: "ATLAS",
    collection: "landscape",
    description: "腳印在十分鐘內就不見了。",
    cover: "desert-dune",
    images: [
      ["desert-dune", null],
      ["sepia-field", null],
    ],
  },
  {
    _id: "demo-work-forest-mist",
    title: "Forest Mist",
    slug: "forest-mist",
    year: 2023,
    collection: "studies",
    description: "濕度太高，鏡頭一直起霧。",
    cover: "forest-mist",
    images: [
      ["forest-mist", null],
      ["fog-valley", null],
    ],
  },
  {
    _id: "demo-work-field",
    title: "Field",
    slug: "field",
    year: 2023,
    collection: "studies",
    description: "底片過期兩年，顏色反而剛好。",
    cover: "sepia-field",
    images: [["sepia-field", null]],
  },
  {
    _id: "demo-work-steel-shore",
    title: "Steel Shore",
    slug: "steel-shore",
    year: 2022,
    client: "HARBOR",
    collection: "nocturne",
    description: "工業港，禁止進入的那一側。",
    cover: "steel-shore",
    images: [
      ["steel-shore", null],
      ["night-coast", null],
    ],
  },
  {
    _id: "demo-work-bloom",
    title: "Bloom",
    slug: "bloom",
    year: 2022,
    collection: "nocturne",
    description: "天亮前十五分鐘。",
    cover: "bloom-dawn",
    images: [
      ["bloom-dawn", null],
      ["dusk-ridge", null],
    ],
  },
];

async function clean() {
  // 注意：不能用 path("demo-**")，GROQ 的 path 樣式以 "." 分段，
  // 配不到 demo-work-xxx 這種不含點的 _id。
  const ids = await client.fetch(
    `*[string::startsWith(_id, "${DEMO_ID_PREFIX}")]._id`
  );
  if (ids.length === 0) {
    console.log("沒有找到示範內容，不需要清除。");
    return;
  }
  const tx = ids.reduce((t, id) => t.delete(id), client.transaction());
  await tx.commit();
  console.log(`已刪除 ${ids.length} 筆示範文件（圖片資產保留在 Sanity 媒體庫）。`);
}

async function uploadImages() {
  const files = (await readdir(DEMO_DIR)).filter((f) => f.endsWith(".jpg"));
  const assets = {};

  for (const file of files) {
    const name = path.basename(file, ".jpg");
    // Sanity 依檔案內容雜湊去重，重複執行不會產生多份資產
    const asset = await client.assets.upload(
      "image",
      createReadStream(path.join(DEMO_DIR, file)),
      { filename: file }
    );
    assets[name] = asset._id;
    console.log(`  圖片 ${name} → ${asset._id}`);
  }

  return assets;
}

/**
 * 產生 count 個遞增的排序值，且全部小於既有（非示範）作品的最小值，
 * 讓示範作品排在前面又不與既有內容撞號。後台拖拉排序仍可正常運作。
 */
async function buildRanks(count) {
  const lowest = await client.fetch(
    `*[_type == "work" && !string::startsWith(_id, "${DEMO_ID_PREFIX}") && defined(orderRank)]
       | order(orderRank asc)[0].orderRank`
  );

  const ranks = [];
  let cursor = lowest ? LexoRank.parse(lowest) : LexoRank.middle();
  for (let i = 0; i < count; i++) {
    cursor = cursor.genPrev();
    ranks.unshift(cursor.toString());
  }
  return ranks;
}

function imageValue(assetId, caption, key) {
  return {
    _type: "image",
    _key: key,
    asset: { _type: "reference", _ref: assetId },
    ...(caption ? { caption } : {}),
  };
}

async function seed() {
  console.log(`專案 ${projectId} / dataset ${dataset}`);

  console.log("\n上傳圖片…");
  const assets = await uploadImages();

  console.log("\n建立系列…");
  const collectionTx = COLLECTIONS.reduce(
    (tx, c) =>
      tx.createOrReplace({
        _id: c._id,
        _type: "collection",
        title: c.title,
        slug: { _type: "slug", current: c.slug },
        description: c.description,
      }),
    client.transaction()
  );
  await collectionTx.commit();
  console.log(`  ${COLLECTIONS.length} 個系列`);

  console.log("\n建立作品…");
  const ranks = await buildRanks(WORKS.length);
  const workTx = WORKS.reduce((tx, w, index) => {
    const rank = ranks[index];
    return tx.createOrReplace({
      _id: w._id,
      _type: "work",
      title: w.title,
      slug: { _type: "slug", current: w.slug },
      type: "photo",
      published: true,
      orderRank: rank,
      year: w.year,
      ...(w.client ? { client: w.client } : {}),
      description: w.description,
      cover: imageValue(assets[w.cover], null, "cover"),
      images: w.images.map(([name, caption], i) =>
        imageValue(assets[name], caption, `img-${i}`)
      ),
      collection: {
        _type: "reference",
        _ref: `demo-collection-${w.collection}`,
      },
    });
  }, client.transaction());
  await workTx.commit();
  console.log(`  ${WORKS.length} 件作品`);

  console.log("\n網站設定…");
  const settings = await client.createIfNotExists({
    _id: "siteSettings",
    _type: "siteSettings",
    siteTitle: "STUDIO LIANG",
    email: "hello@example.com",
    aboutText: [
      {
        _type: "block",
        _key: "a1",
        style: "normal",
        markDefs: [],
        children: [
          {
            _type: "span",
            _key: "a1s",
            text: "這段是佔位文案，請在 Studio 的「網站設定」改成業主的實際簡介。",
            marks: [],
          },
        ],
      },
    ],
    socialLinks: [
      { _type: "socialLink", _key: "s1", platform: "Instagram", url: "https://instagram.com" },
    ],
  });
  console.log(`  ${settings._id}（已存在則保留原內容不覆寫）`);

  console.log("\n完成。到 /studio 可以看到並編輯這些內容。");
}

const isClean = process.argv.includes("--clean");
try {
  await (isClean ? clean() : seed());
} catch (error) {
  // 不要把 token 或完整請求內容印出來
  console.error("\n失敗：", error?.message || error);
  if (error?.statusCode === 401 || error?.statusCode === 403) {
    console.error("token 權限不足，請確認建立時選的是 Editor（或以上）權限。");
  }
  process.exit(1);
}
