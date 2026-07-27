import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S, context) =>
  S.list()
    .id("content")
    .title("內容")
    .items([
      // 作品：拖拉排序清單
      orderableDocumentListDeskItem({
        type: "work",
        id: "orderable-work",
        title: "作品",
        S,
        context,
      }),
      S.documentTypeListItem("collection").title("系列"),
      S.divider(),
      // singleton：固定文件 id，無法新增多筆
      S.listItem()
        .title("網站設定")
        .id("siteSettings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings")
        ),
    ]);
