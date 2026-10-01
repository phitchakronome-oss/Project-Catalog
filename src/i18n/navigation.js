import { createNavigation } from "next-intl/navigation";

export const locales = ["th", "en"];
export const defaultLocale = "th";

export const {
  Link,
  redirect,
  usePathname,
  useRouter
} = createNavigation({
  locales,
  defaultLocale
});
