import { projects } from "@/data/projects";
import { translations } from "@/i18n/translations";
import { getAllPostSlugs, getPostBySlug } from "@/lib/posts";
import type { ChatCard } from "@/lib/portfolio-chat";

const serviceEntries = Object.entries(translations.services.items);

function terms(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, "")
    .replace(/[أإآ]/g, "ا")
    .match(/[\p{L}\p{N}]{3,}/gu) ?? [];
}

export function getChatArticles(question: string) {
  const searchTerms = new Set(terms(question));
  return getAllPostSlugs().flatMap((slug) => {
    const post = getPostBySlug(slug);
    if (!post) return [];

    const passages = post.content
      .split(/\r?\n\s*\r?\n/)
      .filter((passage) => passage.trim().length > 50)
      .map((passage) => ({
        text: passage.trim().slice(0, 650),
        score: [...new Set(terms(passage))].filter((term) => searchTerms.has(term)).length,
      }))
      .filter(({ score }) => score >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map(({ text }) => text);

    return [{ ...post.meta, passages }];
  });
}

export function getChatCards(
  ids: string[],
  locale: "ar" | "en",
  articles: ReturnType<typeof getChatArticles>,
) {
  const cards = new Map<string, ChatCard>();

  for (const project of projects) {
    const id = `project:${project.slug}`;
    const role = locale === "ar" ? project.roleAr ?? project.role : project.role;
    cards.set(id, {
      id,
      kind: "project",
      title: locale === "ar" ? project.titleAr : project.title,
      description: locale === "ar" ? project.summaryAr : project.summary,
      detail: [role, project.roleLink?.label].filter(Boolean).join(" "),
      href: project.liveUrl ?? project.repoUrl ?? "/#projects",
    });
  }

  for (const [key, service] of serviceEntries) {
    const id = `service:${key}`;
    cards.set(id, {
      id,
      kind: "service",
      title: service[locale].title,
      description: service[locale].description,
      detail: service[locale].priceRange,
      href: `/#service-${key}`,
    });
  }

  for (const post of articles) {
    const id = `article:${post.slug}`;
    cards.set(id, {
      id,
      kind: "article",
      title: post.title,
      description: post.summary,
      href: `/blog/${post.slug}`,
    });
  }

  return [...new Set(ids)].flatMap((id) => cards.get(id) ?? []).slice(0, 3);
}
