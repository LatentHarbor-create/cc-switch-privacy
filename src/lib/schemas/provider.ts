import i18next from "i18next";
import { z } from "zod";

// Messages are looked up when a value is checked, so they follow the interface language.
const invalid = (ctx: z.RefinementCtx, message: string) =>
  ctx.addIssue({ code: z.ZodIssueCode.custom, message });

const isUrl = (value: string) => z.string().url().safeParse(value).success;

export const providerSchema = z.object({
  name: z.string(), // 必填由各表单的 nameIssues 校验，红字和其他字段一起出现
  websiteUrl: z
    .string()
    .superRefine((value, ctx) => {
      if (value && !isUrl(value))
        invalid(ctx, i18next.t("providerForm.validation.websiteUrlInvalid"));
    })
    .optional(),
  notes: z.string().optional(),
  settingsConfig: z.string().superRefine((value, ctx) => {
    if (!value) {
      invalid(ctx, i18next.t("providerForm.validation.configRequired"));
      return;
    }
    try {
      JSON.parse(value);
    } catch (error) {
      invalid(
        ctx,
        i18next.t("providerForm.validation.configInvalid", {
          error: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }),
  // 图标配置
  icon: z.string().optional(),
  iconColor: z.string().optional(),
});

export type ProviderFormData = z.infer<typeof providerSchema>;
