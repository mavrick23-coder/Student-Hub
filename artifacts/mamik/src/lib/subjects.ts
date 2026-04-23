export const SUBJECTS = [
  "Mathématiques",
  "Français",
  "Histoire",
  "Géographie",
  "Sciences",
  "Physique",
  "Chimie",
  "Biologie",
  "Anglais",
  "Espagnol",
  "Philosophie",
  "Économie",
  "Informatique",
  "Autre",
] as const;

export const TYPES = [
  { value: "devoir", label: "Devoir" },
  { value: "examen", label: "Examen" },
  { value: "cours", label: "Cours" },
  { value: "projet", label: "Projet" },
] as const;

export const TYPE_COLORS: Record<string, string> = {
  devoir: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  examen: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  cours: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  projet: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
};

export const DIFFICULTIES = [
  { value: "facile", label: "Facile" },
  { value: "moyen", label: "Moyen" },
  { value: "difficile", label: "Difficile" },
] as const;

export function subjectColor(subject: string): string {
  const colors = [
    "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200",
    "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200",
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
    "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
    "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
    "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200",
  ];
  let hash = 0;
  for (let i = 0; i < subject.length; i++) hash = (hash * 31 + subject.charCodeAt(i)) | 0;
  return colors[Math.abs(hash) % colors.length]!;
}
