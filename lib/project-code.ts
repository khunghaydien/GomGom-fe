export function projectNameAbbreviation(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function buildProjectCode(
  name: string,
  departmentCode?: string | null,
) {
  const abbreviation = projectNameAbbreviation(name.trim());
  if (!abbreviation) return "";
  const department = departmentCode?.trim().toUpperCase();
  return department
    ? `PRJ-${abbreviation}-${department}`
    : `PRJ-${abbreviation}`;
}
