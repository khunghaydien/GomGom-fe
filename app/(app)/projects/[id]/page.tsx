"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  Drawer,
  FileInput,
  FormField,
  Input,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  Spinner,
  Table,
} from "@/components/common";
import { DocumentNameLink } from "@/components/projects/document-name-link";
import {
  ProjectFormFields,
  type ProjectFormValues,
} from "@/components/projects/project-form-fields";
import { errorMessage } from "@/lib/api";
import { activateProjectDocument } from "@/lib/document-file";
import { formatDate } from "@/lib/format";
import { buildProjectCode } from "@/lib/project-code";
import { useLookupQuery } from "@/lib/hooks";
import { invalidateDocuments, invalidateProjects } from "@/lib/invalidate";
import { queryKeys } from "@/lib/query-keys";
import {
  departmentsApi,
  employeesApi,
  projectDocumentsApi,
  projectsApi,
} from "@/lib/resources";
import {
  PROJECT_STATUS_LABEL,
  type ProjectDocument,
} from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { employee } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const detail = useQuery({
    queryKey: queryKeys.projects.detail(params.id),
    queryFn: () => projectsApi.get(params.id),
  });
  const employeesQuery = useLookupQuery(
    queryKeys.employees.lookup,
    employeesApi.list,
  );
  const employees = employeesQuery.data ?? [];
  const departmentsQuery = useLookupQuery(
    queryKeys.departments.lookup,
    departmentsApi.list,
  );
  const departmentLookup = departmentsQuery.data ?? [];
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormValues>({
    code: "",
    name: "",
    status: "draft",
    ownerId: "",
    departmentId: "",
    memberIds: [],
  });
  const [docSearch, setDocSearch] = useState("");
  const [docPage, setDocPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [docName, setDocName] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docSource, setDocSource] = useState<"file" | "link">("file");
  const [docLink, setDocLink] = useState("");
  const [editingDoc, setEditingDoc] = useState<ProjectDocument | null>(null);
  const [editDocName, setEditDocName] = useState("");
  const [editDocFile, setEditDocFile] = useState<File | null>(null);
  const [editDocSource, setEditDocSource] = useState<"file" | "link">("link");
  const [editDocLink, setEditDocLink] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [removingDoc, setRemovingDoc] = useState<ProjectDocument | null>(null);
  const [activatingDocId, setActivatingDocId] = useState<string | null>(null);
  const activatingDocRef = useRef(false);

  const isOwner = Boolean(employee && detail.data?.ownerId === employee.id);

  function closeEdit() {
    setEditOpen(false);
    setForm({
      code: "",
      name: "",
      status: "draft",
      ownerId: "",
      departmentId: "",
      memberIds: [],
    });
  }

  async function refreshProject() {
    await invalidateProjects(queryClient);
    await queryClient.invalidateQueries({
      queryKey: queryKeys.projects.detail(params.id),
    });
  }

  const mutation = useMutation({
    mutationFn: async (input: {
      action: () => Promise<unknown>;
      success: string;
      after?: () => void;
    }) => input.action(),
    onSuccess: async (_data, variables) => {
      toast.success(variables.success);
      setError(null);
      variables.after?.();
      await refreshProject();
    },
    onError: (err) => {
      setError(errorMessage(err));
      toast.error(errorMessage(err));
    },
  });

  function run(
    action: () => Promise<unknown>,
    success: string,
    after?: () => void,
  ) {
    if (mutation.isPending) return;
    mutation.mutate({ action, success, after });
  }

  function openEdit() {
    if (!detail.data) return;
    const currentDepartmentId =
      detail.data.departments?.[0]?.department?.id ?? "";
    setForm({
      code: detail.data.code,
      name: detail.data.name,
      status: detail.data.status,
      ownerId: detail.data.ownerId,
      departmentId: currentDepartmentId,
      memberIds: Array.from(
        new Set(
          [
            detail.data.ownerId,
            ...(detail.data.employees ?? []).map((item) => item.employee?.id),
          ].filter((id): id is string => Boolean(id)),
        ),
      ),
    });
    setEditOpen(true);
  }

  function saveProject(event: FormEvent) {
    event.preventDefault();
    if (!isOwner) return;
    run(
      async () => {
        await projectsApi.update(params.id, {
          code: form.code.trim(),
          name: form.name.trim(),
          status: form.status,
        });
        if (form.ownerId && form.ownerId !== detail.data?.ownerId) {
          await projectsApi.changeOwner(params.id, { ownerId: form.ownerId });
        }
        const nextOwnerId = form.ownerId || detail.data?.ownerId || "";
        const nextMemberIds = Array.from(
          new Set([...form.memberIds, nextOwnerId].filter(Boolean)),
        );
        const currentMembers = detail.data?.employees ?? [];
        const currentIds = currentMembers
          .map((item) => item.employee?.id)
          .filter((id): id is string => Boolean(id));
        for (const id of nextMemberIds) {
          if (!currentIds.includes(id)) {
            await projectsApi.addEmployee(params.id, {
              employeeId: id,
              role: id === nextOwnerId ? "owner" : "member",
            });
          }
        }
        for (const id of currentIds) {
          if (!nextMemberIds.includes(id)) {
            await projectsApi.removeEmployee(params.id, id);
          }
        }
        const currentDepartmentIds = (detail.data?.departments ?? [])
          .map((item) => item.department?.id)
          .filter((id): id is string => Boolean(id));
        for (const id of currentDepartmentIds) {
          if (id !== form.departmentId) {
            await projectsApi.removeDepartment(params.id, id);
          }
        }
        if (
          form.departmentId &&
          !currentDepartmentIds.includes(form.departmentId)
        ) {
          await projectsApi.addDepartment(params.id, {
            departmentId: form.departmentId,
          });
        }
      },
      "Đã cập nhật dự án",
      closeEdit,
    );
  }

  function closeUpload() {
    setUploadOpen(false);
    setDocName("");
    setDocFile(null);
    setDocSource("file");
    setDocLink("");
  }

  function isHttpUrl(value: string) {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }

  function uploadDocument(event: FormEvent) {
    event.preventDefault();
    const formData = new FormData();
    formData.append("projectId", params.id);
    if (docName.trim()) formData.append("name", docName.trim());
    if (docSource === "file") {
      if (!docFile) {
        setError("Chọn file trước khi tải lên");
        return;
      }
      formData.append("file", docFile);
    } else {
      const link = docLink.trim();
      if (!isHttpUrl(link)) {
        setError("Nhập link http hoặc https hợp lệ");
        return;
      }
      formData.append("fileUrl", link);
    }
    run(
      async () => {
        await projectDocumentsApi.create(formData);
        await invalidateDocuments(queryClient);
      },
      "Đã thêm tài liệu",
      closeUpload,
    );
  }

  function saveDocument(event: FormEvent) {
    event.preventDefault();
    if (!editingDoc) return;
    const formData = new FormData();
    if (editDocName.trim()) formData.append("name", editDocName.trim());
    if (editDocSource === "file") {
      if (!editDocFile) {
        setError("Chọn file trước khi lưu");
        return;
      }
      formData.append("file", editDocFile);
    } else {
      const link = editDocLink.trim();
      if (!isHttpUrl(link)) {
        setError("Nhập link http hoặc https hợp lệ");
        return;
      }
      formData.append("fileUrl", link);
    }
    run(
      async () => {
        await projectDocumentsApi.update(editingDoc.id, formData);
        await invalidateDocuments(queryClient);
      },
      "Đã cập nhật tài liệu",
      () => {
        setEditingDoc(null);
        setEditDocFile(null);
        setEditDocLink("");
      },
    );
  }

  if (detail.isPending) return <Spinner />;
  if (detail.error || !detail.data) {
    return (
      <Alert tone="error">
        {detail.error ? errorMessage(detail.error) : "Không tìm thấy dự án"}
      </Alert>
    );
  }

  const project = detail.data;
  const saving = mutation.isPending;
  const documentActionBusy = saving || Boolean(activatingDocId);

  async function activateDocument(row: ProjectDocument) {
    if (saving || activatingDocRef.current) return;
    activatingDocRef.current = true;
    setActivatingDocId(row.id);
    try {
      await activateProjectDocument(row);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      activatingDocRef.current = false;
      setActivatingDocId(null);
    }
  }
  const statusTone = {
    draft: "slate",
    active: "teal",
    on_hold: "amber",
    completed: "emerald",
    cancelled: "rose",
  } as const;
  const departments = (project.departments ?? [])
    .map((item) => item.department)
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const ownerLabel = project.owner
    ? `${project.owner.code}${project.owner.user?.name ? ` · ${project.owner.user.name}` : ""}`
    : project.ownerId;
  const creatorLabel = project.createdBy
    ? `${project.createdBy.code}${project.createdBy.user?.name ? ` · ${project.createdBy.user.name}` : ""}`
    : project.createdById;
  const members = (project.employees ?? [])
    .map((item) => item.employee)
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const employeeOptions = [
    ...employees.map((item) => ({
      value: item.id,
      label: `${item.code} · ${item.user?.name ?? ""}`,
    })),
    ...members
      .filter((member) => !employees.some((item) => item.id === member.id))
      .map((member) => ({
        value: member.id,
        label: `${member.code} · ${member.user?.name ?? ""}`,
      })),
    ...(project.owner &&
    !employees.some((item) => item.id === project.ownerId) &&
    !members.some((item) => item.id === project.ownerId)
      ? [{ value: project.ownerId, label: ownerLabel }]
      : []),
  ];
  const departmentOptions = [
    ...departmentLookup.map((item) => ({
      value: item.id,
      label: `${item.code} · ${item.name}`,
    })),
    ...departments
      .filter(
        (department) =>
          !departmentLookup.some((item) => item.id === department.id),
      )
      .map((department) => ({
        value: department.id,
        label: `${department.code} · ${department.name}`,
      })),
  ];
  const documentQuery = docSearch.trim().toLowerCase();
  const documents = [...(project.documents ?? [])]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime() ||
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
    )
    .filter((document) =>
      documentQuery
        ? document.name.toLowerCase().includes(documentQuery)
        : true,
    );
  const docPageSize = 10;
  const docTotal = documents.length;
  const docTotalPages = Math.max(1, Math.ceil(docTotal / docPageSize));
  const currentDocPage = Math.min(docPage, docTotalPages);
  const pagedDocuments = documents.slice(
    (currentDocPage - 1) * docPageSize,
    currentDocPage * docPageSize,
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-6 shrink-0 space-y-4">
        <Breadcrumb
          items={[
            { label: "Dự án", href: "/projects" },
            { label: project.name },
          ]}
        />
        {error ? <Alert tone="error">{error}</Alert> : null}

        <PageHeader
          title="Thông tin chung"
          actions={
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={openEdit} disabled={saving}>
                Sửa
              </Button>
              {isOwner ? (
                <Button
                  variant="danger"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                >
                  Xóa dự án
                </Button>
              ) : null}
            </div>
          }
        />
        <Card bordered={false}>
          <CardBody className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Mã:</span>
              <span className="truncate font-semibold tracking-wide text-teal-700 dark:text-teal-300">
                {project.code}
              </span>
            </div>
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Trạng thái:</span>
              <Badge
                tone={statusTone[project.status]}
                className="h-5 w-fit px-2 py-0"
              >
                {PROJECT_STATUS_LABEL[project.status]}
              </Badge>
            </div>
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Tên dự án:</span>
              <span className="truncate font-medium text-slate-950 dark:text-white">
                {project.name}
              </span>
            </div>
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Owner:</span>
              <span className="truncate">{ownerLabel}</span>
            </div>
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Phòng ban:</span>
              <span className="truncate">
                {departments.length
                  ? departments
                      .map((department) => `${department.code} · ${department.name}`)
                      .join(", ")
                  : "Chưa có phòng ban"}
              </span>
            </div>
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Người tạo:</span>
              <span className="truncate">{creatorLabel}</span>
            </div>
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Cập nhật:</span>
              <span className="truncate">{formatDate(project.updatedAt)}</span>
            </div>
            <div className="grid h-6 grid-cols-[7rem_1fr] items-center gap-x-2">
              <span className="text-slate-500 dark:text-slate-400">Thành viên:</span>
              {members.length ? (
                <div className="flex h-5 items-center gap-2 overflow-hidden">
                  {members.map((member) => (
                    <span
                      key={member.id}
                      title={`${member.code} · ${member.user?.name ?? ""}`}
                      aria-label={`${member.code} · ${member.user?.name ?? ""}`}
                    >
                      <Avatar
                        size="xs"
                        name={member.user?.name ?? member.code}
                        src={member.user?.avatarUrl}
                      />
                    </span>
                  ))}
                </div>
              ) : (
                <span>Chưa có thành viên</span>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      <PageHeader title="Tài liệu" />
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="w-full sm:w-64">
          <SearchInput
            value={docSearch}
            onChange={(value) => {
              setDocSearch(value);
              setDocPage(1);
            }}
            placeholder="Tìm tên tài liệu"
            variant="filled"
          />
        </div>
        {isOwner ? (
          <Button
            disabled={documentActionBusy}
            onClick={() => {
              setError(null);
              setUploadOpen(true);
            }}
          >
            Thêm Tài liệu
          </Button>
        ) : null}
      </div>
      <Card bordered={false} className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Table
          fill
          data={pagedDocuments}
          rowKey={(row) => row.id}
          onRowClick={(row) => {
            if (documentActionBusy) return;
            void activateDocument(row);
          }}
          empty={
            documentQuery ? "Không tìm thấy tài liệu" : "Chưa có tài liệu"
          }
          columns={[
            {
              key: "name",
              header: "Tên",
              className: "whitespace-nowrap",
              render: (row) => (
                <DocumentNameLink
                  document={row}
                  disabled={documentActionBusy}
                  onActivate={() => activateDocument(row)}
                />
              ),
            },
            {
              key: "uploadedBy",
              header: "Người tải",
              className: "whitespace-nowrap",
              render: (row) =>
                row.uploadedBy
                  ? `${row.uploadedBy.code}${row.uploadedBy.user?.name ? ` · ${row.uploadedBy.user.name}` : ""}`
                  : "—",
            },
            {
              key: "updatedAt",
              header: "Cập nhật",
              className: "whitespace-nowrap",
              render: (row) => formatDate(row.updatedAt),
            },
            {
              key: "actions",
              header: "Thao tác",
              align: "center",
              className: "whitespace-nowrap",
              render: (row) => (
                <div
                  className="flex items-center justify-center gap-1.5"
                  onClick={(event) => event.stopPropagation()}
                >
                  {isOwner ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={documentActionBusy}
                        sx={{
                          minHeight: 24,
                          height: 24,
                          px: 1,
                          fontSize: 12,
                        }}
                        onClick={() => {
                          setEditingDoc(row);
                          setEditDocName(row.name);
                          setEditDocFile(null);
                          setEditDocSource("link");
                          setEditDocLink(row.fileUrl);
                          setError(null);
                        }}
                      >
                        Sửa
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={documentActionBusy}
                        sx={{
                          minHeight: 24,
                          height: 24,
                          px: 1,
                          fontSize: 12,
                        }}
                        onClick={() => setRemovingDoc(row)}
                      >
                        Xóa
                      </Button>
                    </>
                  ) : null}
                </div>
              ),
            },
          ]}
        />
      </Card>
      <Pagination
        page={currentDocPage}
        totalPages={docTotalPages}
        total={docTotal}
        onPageChange={setDocPage}
      />

      <Drawer
        open={editOpen}
        title="Sửa dự án"
        description="Owner luôn là thành viên của dự án."
        onClose={closeEdit}
        footer={
          <>
            <Button
              variant="outline"
              type="button"
              onClick={closeEdit}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              form="edit-project-form"
              loading={saving}
              disabled={!isOwner}
            >
              Lưu
            </Button>
          </>
        }
      >
        <form id="edit-project-form" className="space-y-4" onSubmit={saveProject}>
          <ProjectFormFields
            values={form}
            employeeOptions={employeeOptions}
            departmentOptions={departmentOptions}
            disabled={!isOwner}
            onChange={(patch) =>
              setForm((current) => {
                const next = { ...current, ...patch };
                if (
                  patch.name === undefined &&
                  patch.departmentId === undefined
                ) {
                  return next;
                }
                const department =
                  departmentLookup.find(
                    (item) => item.id === next.departmentId,
                  ) ??
                  departments.find((item) => item.id === next.departmentId);
                return {
                  ...next,
                  code:
                    buildProjectCode(next.name, department?.code) || next.code,
                };
              })
            }
          />
        </form>
      </Drawer>

      <Modal
        open={uploadOpen}
        title="Thêm tài liệu"
        onClose={closeUpload}
      >
        <form className="space-y-4" onSubmit={uploadDocument}>
          {error ? <Alert tone="error">{error}</Alert> : null}
          <FormField label="Tên tài liệu">
            <Input
              value={docName}
              onChange={(event) => setDocName(event.target.value)}
              placeholder="Không bắt buộc"
              maxLength={200}
              autoFocus
            />
          </FormField>
          <FormField label="Loại">
            <Select
              value={docSource}
              onChange={(event) =>
                setDocSource(event.target.value as "file" | "link")
              }
              options={[
                { value: "file", label: "File" },
                { value: "link", label: "Link" },
              ]}
            />
          </FormField>
          {docSource === "file" ? (
            <FormField label="File">
              <FileInput
                onChange={(event) => setDocFile(event.target.files?.[0] ?? null)}
                required
              />
            </FormField>
          ) : (
            <FormField label="Link">
              <Input
                type="url"
                value={docLink}
                onChange={(event) => setDocLink(event.target.value)}
                placeholder="https://..."
                required
              />
            </FormField>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              type="button"
              onClick={closeUpload}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              Thêm
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(editingDoc)}
        title="Sửa tài liệu"
        onClose={() => setEditingDoc(null)}
      >
        <form className="space-y-4" onSubmit={saveDocument}>
          <FormField label="Tên tài liệu">
            <Input
              value={editDocName}
              onChange={(event) => setEditDocName(event.target.value)}
              maxLength={200}
            />
          </FormField>
          <FormField label="Loại">
            <Select
              value={editDocSource}
              onChange={(event) =>
                setEditDocSource(event.target.value as "file" | "link")
              }
              options={[
                { value: "file", label: "File" },
                { value: "link", label: "Link" },
              ]}
            />
          </FormField>
          {editDocSource === "file" ? (
            <FormField label="File">
              <FileInput
                onChange={(event) =>
                  setEditDocFile(event.target.files?.[0] ?? null)
                }
                required
              />
            </FormField>
          ) : (
            <FormField label="Link">
              <Input
                type="url"
                value={editDocLink}
                onChange={(event) => setEditDocLink(event.target.value)}
                placeholder="https://..."
                required
              />
            </FormField>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setEditingDoc(null)}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button type="submit" loading={saving}>
              Lưu
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Xóa dự án"
        description="Xóa dự án sẽ xóa luôn tài liệu liên quan."
        loading={saving}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() =>
          run(
            async () => {
              await projectsApi.remove(params.id);
              router.replace("/projects");
            },
            "Đã xóa dự án",
            () => setConfirmDelete(false),
          )
        }
      />

      <ConfirmDialog
        open={Boolean(removingDoc)}
        title="Xóa tài liệu"
        description={`Xóa ${removingDoc?.name}?`}
        loading={saving}
        onClose={() => setRemovingDoc(null)}
        onConfirm={() =>
          removingDoc &&
          run(
            async () => {
              await projectDocumentsApi.remove(removingDoc.id);
              await invalidateDocuments(queryClient);
            },
            "Đã xóa tài liệu",
            () => setRemovingDoc(null),
          )
        }
      />
    </div>
  );
}
