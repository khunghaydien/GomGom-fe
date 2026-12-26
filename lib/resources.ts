import { apiRequest } from "./api";
import { qs } from "./format";
import type {
  AuthPayload,
  Department,
  Employee,
  EmployeeAssignment,
  ListQuery,
  Paginated,
  Position,
  Project,
  ProjectDepartmentAssignment,
  ProjectDocument,
  ProjectEmployeeAssignment,
  ProjectRole,
  ProjectStatus,
  PublicUser,
  StorageUpload,
} from "./types";

export const authApi = {
  signUp(body: {
    name: string;
    email: string;
    password: string;
    employeeCode?: string;
  }) {
    return apiRequest<AuthPayload>("/auth/signUp", {
      method: "POST",
      body,
      auth: false,
    });
  },
  signIn(body: { email: string; password: string }) {
    return apiRequest<AuthPayload>("/auth/signIn", {
      method: "POST",
      body,
      auth: false,
    });
  },
  me() {
    return apiRequest<PublicUser>("/auth/me");
  },
};

export const usersApi = {
  list(query: ListQuery) {
    return apiRequest<Paginated<PublicUser>>(`/users${qs(query)}`);
  },
  get(id: string) {
    return apiRequest<PublicUser>(`/users/${id}`);
  },
  create(body: {
    name: string;
    email: string;
    password: string;
    avatarUrl?: string;
  }) {
    return apiRequest<PublicUser>("/users", { method: "POST", body });
  },
  update(
    id: string,
    body: {
      name?: string;
      email?: string;
      password?: string;
      avatarUrl?: string | null;
    },
  ) {
    return apiRequest<PublicUser>(`/users/${id}`, { method: "PATCH", body });
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/users/${id}`, { method: "DELETE" });
  },
};

export const employeesApi = {
  list(
    query: ListQuery & {
      departmentId?: string;
      positionId?: string;
      isPrimary?: boolean;
    },
  ) {
    return apiRequest<Paginated<Employee>>(`/employees${qs(query)}`);
  },
  get(id: string) {
    return apiRequest<Employee>(`/employees/${id}`);
  },
  create(body: { userId: string; code: string }) {
    return apiRequest<Employee>("/employees", { method: "POST", body });
  },
  update(id: string, body: { code?: string }) {
    return apiRequest<Employee>(`/employees/${id}`, { method: "PATCH", body });
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/employees/${id}`, { method: "DELETE" });
  },
};

export const departmentsApi = {
  list(query: ListQuery) {
    return apiRequest<Paginated<Department>>(`/departments${qs(query)}`);
  },
  get(id: string) {
    return apiRequest<Department>(`/departments/${id}`);
  },
  employees(id: string) {
    return apiRequest<
      Array<{
        assignmentId: string;
        isPrimary: boolean;
        position: { id: string; code: string; name: string } | null;
        employee: { id: string; code: string; user: PublicUser | null } | null;
      }>
    >(`/departments/${id}/employees`);
  },
  projects(id: string) {
    return apiRequest<
      Array<{ id: string; code: string; name: string; status: ProjectStatus }>
    >(`/departments/${id}/projects`);
  },
  create(body: { code: string; name: string }) {
    return apiRequest<Department>("/departments", { method: "POST", body });
  },
  update(id: string, body: { code?: string; name?: string }) {
    return apiRequest<Department>(`/departments/${id}`, {
      method: "PATCH",
      body,
    });
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/departments/${id}`, {
      method: "DELETE",
    });
  },
};

export const positionsApi = {
  list(query: ListQuery & { departmentId?: string }) {
    return apiRequest<Paginated<Position>>(`/positions${qs(query)}`);
  },
  get(id: string) {
    return apiRequest<Position>(`/positions/${id}`);
  },
  employees(id: string) {
    return apiRequest<
      Array<{
        assignmentId: string;
        isPrimary: boolean;
        employee: { id: string; code: string; user: PublicUser | null } | null;
      }>
    >(`/positions/${id}/employees`);
  },
  create(body: { departmentId: string; code: string; name: string }) {
    return apiRequest<Position>("/positions", { method: "POST", body });
  },
  update(
    id: string,
    body: { departmentId?: string; code?: string; name?: string },
  ) {
    return apiRequest<Position>(`/positions/${id}`, { method: "PATCH", body });
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/positions/${id}`, { method: "DELETE" });
  },
};

export const employeeAssignmentsApi = {
  list(
    query: ListQuery & {
      employeeId?: string;
      positionId?: string;
      isPrimary?: boolean;
    },
  ) {
    return apiRequest<Paginated<EmployeeAssignment>>(
      `/employee-assignments${qs(query)}`,
    );
  },
  get(id: string) {
    return apiRequest<EmployeeAssignment>(`/employee-assignments/${id}`);
  },
  create(body: { employeeId: string; positionId: string; isPrimary?: boolean }) {
    return apiRequest<EmployeeAssignment>("/employee-assignments", {
      method: "POST",
      body,
    });
  },
  update(id: string, body: { positionId?: string; isPrimary?: boolean }) {
    return apiRequest<EmployeeAssignment>(`/employee-assignments/${id}`, {
      method: "PATCH",
      body,
    });
  },
  setPrimary(id: string) {
    return apiRequest<EmployeeAssignment>(
      `/employee-assignments/${id}/primary`,
      { method: "PATCH" },
    );
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/employee-assignments/${id}`, {
      method: "DELETE",
    });
  },
};

export const projectsApi = {
  list(
    query: ListQuery & {
      status?: ProjectStatus;
      ownerId?: string;
      departmentId?: string;
      employeeId?: string;
    },
  ) {
    return apiRequest<Paginated<Project>>(`/projects${qs(query)}`);
  },
  get(id: string) {
    return apiRequest<Project>(`/projects/${id}`);
  },
  create(body: {
    code: string;
    name: string;
    status?: ProjectStatus;
    departmentId?: string;
    memberIds?: string[];
  }) {
    return apiRequest<Project>("/projects", { method: "POST", body });
  },
  update(
    id: string,
    body: { code?: string; name?: string; status?: ProjectStatus },
  ) {
    return apiRequest<Project>(`/projects/${id}`, { method: "PATCH", body });
  },
  changeOwner(id: string, body: { ownerId: string }) {
    return apiRequest<Project>(`/projects/${id}/owner`, {
      method: "PATCH",
      body,
    });
  },
  addEmployee(id: string, body: { employeeId: string; role?: ProjectRole }) {
    return apiRequest<Project>(`/projects/${id}/employees`, {
      method: "POST",
      body,
    });
  },
  removeEmployee(id: string, employeeId: string) {
    return apiRequest<Project>(`/projects/${id}/employees/${employeeId}`, {
      method: "DELETE",
    });
  },
  addDepartment(id: string, body: { departmentId: string }) {
    return apiRequest<Project>(`/projects/${id}/departments`, {
      method: "POST",
      body,
    });
  },
  removeDepartment(id: string, departmentId: string) {
    return apiRequest<Project>(`/projects/${id}/departments/${departmentId}`, {
      method: "DELETE",
    });
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/projects/${id}`, { method: "DELETE" });
  },
};

export const projectEmployeeAssignmentsApi = {
  list(query: ListQuery & { projectId?: string; employeeId?: string }) {
    return apiRequest<Paginated<ProjectEmployeeAssignment>>(
      `/project-employee-assignments${qs(query)}`,
    );
  },
  get(id: string) {
    return apiRequest<ProjectEmployeeAssignment>(
      `/project-employee-assignments/${id}`,
    );
  },
  create(body: { projectId: string; employeeId: string; role?: ProjectRole }) {
    return apiRequest<ProjectEmployeeAssignment>(
      "/project-employee-assignments",
      { method: "POST", body },
    );
  },
  update(id: string, body: { role: ProjectRole }) {
    return apiRequest<ProjectEmployeeAssignment>(
      `/project-employee-assignments/${id}`,
      { method: "PATCH", body },
    );
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/project-employee-assignments/${id}`, {
      method: "DELETE",
    });
  },
};

export const projectDepartmentAssignmentsApi = {
  list(query: ListQuery & { projectId?: string; departmentId?: string }) {
    return apiRequest<Paginated<ProjectDepartmentAssignment>>(
      `/project-department-assignments${qs(query)}`,
    );
  },
  get(id: string) {
    return apiRequest<ProjectDepartmentAssignment>(
      `/project-department-assignments/${id}`,
    );
  },
  create(body: { projectId: string; departmentId: string }) {
    return apiRequest<ProjectDepartmentAssignment>(
      "/project-department-assignments",
      { method: "POST", body },
    );
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(
      `/project-department-assignments/${id}`,
      { method: "DELETE" },
    );
  },
};

export const projectDocumentsApi = {
  list(query: ListQuery & { projectId?: string; uploadedById?: string }) {
    return apiRequest<Paginated<ProjectDocument>>(
      `/project-documents${qs(query)}`,
    );
  },
  get(id: string) {
    return apiRequest<ProjectDocument>(`/project-documents/${id}`);
  },
  create(formData: FormData) {
    return apiRequest<ProjectDocument>("/project-documents", {
      method: "POST",
      formData,
    });
  },
  update(id: string, formData: FormData) {
    return apiRequest<ProjectDocument>(`/project-documents/${id}`, {
      method: "PATCH",
      formData,
    });
  },
  remove(id: string) {
    return apiRequest<{ id: string }>(`/project-documents/${id}`, {
      method: "DELETE",
    });
  },
};

export const storageApi = {
  upload(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<StorageUpload>("/storage/upload", {
      method: "POST",
      formData,
    });
  },
};

