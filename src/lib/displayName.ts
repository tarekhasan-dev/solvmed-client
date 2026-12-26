export function prettyName(name: string) {
  return name
    .replace(/[!_.]+/g, " ")
    .replace(/admin\s*acc$/i, "Admin")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}