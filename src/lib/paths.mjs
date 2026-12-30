export const base = import.meta.env.BASE_URL;
export const repository = "https://github.com/AlexanderR1991/Singularity";
export const veraRepository = "https://github.com/AlexanderR1991/Vera";
export const veraSite = "https://alexanderr1991.github.io/Vera/";
export const playground = lang => base + (lang === "en" ? "?lang=en" : "");
export const pathFor = (lang, slug = "index", anchor = "") => {
  const prefix = slug === "vera-os" ? base : veraSite;
  return prefix + lang + "/" + (slug === "index" ? "" : slug + "/") + (anchor ? "#" + anchor : "");
};
