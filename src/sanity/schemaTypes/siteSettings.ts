import { defineArrayMember, defineField, defineType } from "sanity";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "網站設定",
  type: "document",
  fields: [
    defineField({
      name: "siteTitle",
      title: "網站名稱",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "aboutText",
      title: "About 文案",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
    }),
    defineField({
      name: "email",
      title: "聯絡 Email",
      type: "string",
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: "socialLinks",
      title: "社群連結",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "platform",
              title: "平台名稱",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "連結",
              type: "url",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: "platform", subtitle: "url" },
          },
        }),
      ],
    }),
    defineField({
      name: "ogImage",
      title: "社群分享預覽圖（OG image）",
      type: "image",
    }),
  ],
  preview: {
    prepare: () => ({ title: "網站設定" }),
  },
});
