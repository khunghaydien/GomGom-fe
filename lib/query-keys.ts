import type { ListQuery } from "./types";

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
    employee: (userId: string) => ["auth", "employee", userId] as const,
  },
  employees: {
    all: ["employees"] as const,
    list: (query: ListQuery) => ["employees", "list", query] as const,
    lookup: ["employees", "lookup"] as const,
  },
  departments: {
    all: ["departments"] as const,
    list: (query: ListQuery) => ["departments", "list", query] as const,
    lookup: ["departments", "lookup"] as const,
  },
  projects: {
    all: ["projects"] as const,
    list: (query: ListQuery) => ["projects", "list", query] as const,
    detail: (id: string) => ["projects", "detail", id] as const,
  },
  projectEmployeeAssignments: {
    all: ["project-employee-assignments"] as const,
  },
  projectDepartmentAssignments: {
    all: ["project-department-assignments"] as const,
  },
  documents: {
    all: ["project-documents"] as const,
  },
};
