export type ApiResponse<T = unknown> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  error?: string;
  timestamp: string;
  path: string;
};

export type Paginated<T> = {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ListQuery = {
  page?: number;
  limit?: number;
  search?: string;
};

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AuthPayload = {
  user: PublicUser;
  accessToken: string;
};

export type EmployeeSummary = {
  id: string;
  code: string;
  user: PublicUser | null;
};

export type DepartmentSummary = {
  id: string;
  code: string;
  name: string;
};

export type PositionSummary = {
  id: string;
  code: string;
  name: string;
};

export type ProjectSummary = {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
};

export type ProjectStatus =
  | "draft"
  | "active"
  | "on_hold"
  | "completed"
  | "cancelled";

export type ProjectRole = "owner" | "member";

export type Employee = {
  id: string;
  code: string;
  userId: string;
  user: PublicUser | null;
  createdAt: string;
  updatedAt: string;
  assignments?: Array<{
    id: string;
    isPrimary: boolean;
    position: PositionSummary | null;
    department: DepartmentSummary | null;
  }>;
};

export type Department = {
  id: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  positions: PositionSummary[];
};

export type Position = {
  id: string;
  departmentId: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  department: DepartmentSummary | null;
};

export type EmployeeAssignment = {
  id: string;
  employeeId: string;
  positionId: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
  employee: EmployeeSummary | null;
  position:
    | (PositionSummary & {
        department: DepartmentSummary | null;
      })
    | null;
};

export type Project = {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
  createdById: string;
  ownerId: string;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: EmployeeSummary | null;
  owner?: EmployeeSummary | null;
  updatedBy?: EmployeeSummary | null;
  employees?: Array<{
    assignmentId: string;
    role: ProjectRole;
    employee: EmployeeSummary | null;
  }>;
  departments?: Array<{
    assignmentId: string;
    department: DepartmentSummary | null;
  }>;
  documents?: ProjectDocument[];
};

export type ProjectEmployeeAssignment = {
  id: string;
  projectId: string;
  employeeId: string;
  role: ProjectRole;
  createdAt: string;
  project: ProjectSummary | null;
  employee: EmployeeSummary | null;
};

export type ProjectDepartmentAssignment = {
  id: string;
  projectId: string;
  departmentId: string;
  createdAt: string;
  project: ProjectSummary | null;
  department: DepartmentSummary | null;
};

export type ProjectDocument = {
  id: string;
  projectId?: string;
  uploadedById: string;
  name: string;
  fileUrl: string;
  uploadedAt: string;
  updatedAt: string;
  project?: ProjectSummary | null;
  uploadedBy: EmployeeSummary | null;
};

export type StorageUpload = {
  key: string;
  url: string;
  contentType: string;
  size: number;
};

export const PROJECT_STATUSES: ProjectStatus[] = [
  "draft",
  "active",
  "on_hold",
  "completed",
  "cancelled",
];

export const PROJECT_ROLES: ProjectRole[] = ["owner", "member"];

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: "Nháp",
  active: "Đang chạy",
  on_hold: "Tạm dừng",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

export const PROJECT_ROLE_LABEL: Record<ProjectRole, string> = {
  owner: "Owner",
  member: "Thành viên",
};
