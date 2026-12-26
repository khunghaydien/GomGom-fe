import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "./query-keys";

export function invalidateProjects(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.projectEmployeeAssignments.all,
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.projectDepartmentAssignments.all,
    }),
    queryClient.invalidateQueries({ queryKey: queryKeys.documents.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.departments.all }),
  ]);
}

export function invalidateDocuments(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.documents.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.projects.all }),
  ]);
}
