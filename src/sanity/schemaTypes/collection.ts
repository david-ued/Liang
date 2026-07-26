import { defineField, defineType } from "sanity";

export const collectionType = defineType({
  name: "collection",
  title: "系列",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "系列名稱",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "網址代稱",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "系列說明（選填）",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "cover",
      title: "封面圖（選填）",
      type: "image",
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: { title: "title", media: "cover" },
  },
});
