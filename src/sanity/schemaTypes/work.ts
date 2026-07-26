import {
  orderRankField,
  orderRankOrdering,
} from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";

export const workType = defineType({
  name: "work",
  title: "作品",
  type: "document",
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "work" }),
    defineField({
      name: "title",
      title: "標題",
      type: "string",
      validation: (rule) => rule.required().error("標題為必填"),
    }),
    defineField({
      name: "slug",
      title: "網址代稱",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("請按 Generate 產生網址代稱"),
    }),
    defineField({
      name: "type",
      title: "類型",
      type: "string",
      options: {
        list: [
          { title: "照片", value: "photo" },
          { title: "影片", value: "video" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "photo",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "cover",
      title: "封面圖",
      type: "image",
      description: "列表頁縮圖。影片作品可留空，留空時會用 Mux 影片縮圖。",
      options: { hotspot: true },
      validation: (rule) =>
        rule.custom((value, context) => {
          if (context.document?.type === "photo" && !value) {
            return "照片作品需要封面圖";
          }
          return true;
        }),
    }),
    defineField({
      name: "images",
      title: "作品圖片",
      type: "array",
      hidden: ({ document }) => document?.type !== "photo",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "caption",
              title: "圖說（選填）",
              type: "string",
            }),
          ],
        }),
      ],
      validation: (rule) =>
        rule.custom((value, context) => {
          if (
            context.document?.type === "photo" &&
            (!value || value.length === 0)
          ) {
            return "照片作品至少需要一張圖片";
          }
          return true;
        }),
    }),
    defineField({
      name: "video",
      title: "影片",
      type: "mux.video",
      hidden: ({ document }) => document?.type !== "video",
      validation: (rule) =>
        rule.custom((value: { asset?: unknown } | undefined, context) => {
          if (context.document?.type === "video" && !value?.asset) {
            return "影片作品需要上傳影片";
          }
          return true;
        }),
    }),
    defineField({
      name: "collection",
      title: "所屬系列（選填）",
      type: "reference",
      to: [{ type: "collection" }],
    }),
    defineField({
      name: "year",
      title: "年份（選填）",
      type: "number",
      validation: (rule) => rule.integer().min(1900).max(2100),
    }),
    defineField({
      name: "client",
      title: "客戶（選填）",
      type: "string",
    }),
    defineField({
      name: "description",
      title: "作品說明（選填）",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "published",
      title: "上架",
      description: "關閉即從網站下架，不會刪除資料",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "title",
      type: "type",
      published: "published",
      media: "cover",
    },
    prepare({ title, type, published, media }) {
      const typeLabel = type === "video" ? "影片" : "照片";
      return {
        title: title || "（未命名）",
        subtitle: `${typeLabel}${published === false ? "・已下架" : ""}`,
        media,
      };
    },
  },
});
