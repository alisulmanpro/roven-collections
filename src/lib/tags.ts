/** A product keeps its tags in one text field, separated by commas. These helpers turn that into a list and back. */
export const MAX_TAGS = 4;
export const MAX_TAG_LENGTH = 14;
export const TAG_COLUMN_MAX = 80;

export const splitTags = (tag: string | null | undefined): string[] =>
  (tag ?? "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, MAX_TAGS);

export const joinTags = (tags: string[]): string | null => (tags.length ? tags.join(",") : null);
