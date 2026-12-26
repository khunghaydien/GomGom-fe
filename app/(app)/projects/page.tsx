"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Drawer,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  Spinner,
  Table,
} from "@/components/common";
import {
  ProjectFormFields,
  type ProjectFormValues,
} from "@/components/projects/project-form-fields";
import { errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { buildProjectCode } from "@/lib/project-code";
import { useLookupQuery, usePagedQuery } from "@/lib/hooks";
import { invalidateProjects } from "@/lib/invalidate";
import { queryKeys } from "@/lib/query-keys";
import { departmentsApi, employeesApi, projectsApi } from "@/lib/resources";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABEL,
  type Department,
  type ProjectStatus,
} from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

const statusTone = {
  draft: "slate",
  active: "teal",
  on_hold: "amber",
  completed: "emerald",
  cancelled: "rose",
} as const;

const emptyForm = (
  ownerId = "",
  departmentId = "",
): ProjectFormValues => ({
  code: "",
  name: "",
  status: "draft",
  ownerId,
  departmentId,
  memberIds: ownerId ? [ownerId] : [],
});

function withGeneratedCode(
  values: ProjectFormValues,
  departments: Department[],
): ProjectFormValues {
  const department = departments.find((item) => item.id === values.departmentId);
  return {
    ...values,
    code: buildProjectCode(values.name, department?.code),
  };
}

export default function ProjectsPage() {
  const router = useRouter();
  const { employee } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const list = usePagedQuery(queryKeys.projects.list, projectsApi.list, {
    status: (status || undefined) as ProjectStatus | undefined,
  });
  const employeesQuery = useLookupQuery(
    queryKeys.employees.lookup,
    employeesApi.list,
  );
  const departmentsQuery = useLookupQuery(
    queryKeys.departments.lookup,
    departmentsApi.list,
  );
  const employees = employeesQuery.data ?? [];
  const departments = departmentsQuery.data ?? [];
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormValues>(emptyForm());
  const formValues = withGeneratedCode(
    {
      ...form,
      departmentId: form.departmentId || departments[0]?.id || "",
    },
    departments,
  );

  const createMutation = useMutation({
    mutationFn: async () => {
      const created = await projectsApi.create({
        code: formValues.code.trim(),
        name: formValues.name.trim(),
        status: formValues.status,
        departmentId: formValues.departmentId || undefined,
        memberIds: formValues.memberIds.filter((id) => id !== employee?.id),
      });
      if (formValues.ownerId && formValues.ownerId !== employee?.id) {
        await projectsApi.changeOwner(created.id, {
          ownerId: formValues.ownerId,
        });
      }
      return created;
    },
    onSuccess: async () => {
      toast.success("Đã tạo dự án");
      closeDrawer();
      await invalidateProjects(queryClient);
    },
    onError: (err) => setFormError(errorMessage(err)),
  });

  function resetForm() {
    setFormError(null);
    setForm(emptyForm(employee?.id ?? "", departments[0]?.id ?? ""));
  }

  function closeDrawer() {
    setOpen(false);
    resetForm();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (createMutation.isPending) return;
    setFormError(null);
    createMutation.mutate();
  }

  const employeeOptions = employees.map((item) => ({
    value: item.id,
    label: `${item.code} · ${item.user?.name ?? ""}`,
  }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader title="Dự án" />
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <div className="w-full sm:w-64">
            <SearchInput
              value={list.search}
              onChange={list.setSearch}
              placeholder="Tìm mã hoặc tên dự án"
              variant="filled"
            />
          </div>
          <div className="w-full sm:w-52">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                list.setPage(1);
              }}
              placeholder="Tất cả trạng thái"
              variant="filled"
              options={PROJECT_STATUSES.map((item) => ({
                value: item,
                label: PROJECT_STATUS_LABEL[item],
              }))}
            />
          </div>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setOpen(true);
          }}
          disabled={!employee}
        >
          Thêm dự án
        </Button>
      </div>
      <Card bordered={false} className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {list.error ? (
          <div className="p-4">
            <Alert tone="error">{list.error}</Alert>
          </div>
        ) : null}
        {list.loading ? (
          <Spinner />
        ) : (
          <Table
            fill
            data={list.data}
            rowKey={(row) => row.id}
            onRowClick={(row) => router.push(`/projects/${row.id}`)}
            columns={[
              {
                key: "code",
                header: "Mã",
                className: "whitespace-nowrap",
                render: (row) => (
                  <Link href={`/projects/${row.id}`} className="table-code-link">
                    {row.code}
                  </Link>
                ),
              },
              {
                key: "name",
                header: "Tên",
                className: "whitespace-nowrap",
                render: (row) => (
                  <Link href={`/projects/${row.id}`} className="table-name-link">
                    {row.name}
                  </Link>
                ),
              },
              {
                key: "owner",
                header: "Owner",
                className: "whitespace-nowrap",
                render: (row) =>
                  row.owner
                    ? `${row.owner.code}${row.owner.user?.name ? ` · ${row.owner.user.name}` : ""}`
                    : row.ownerId,
              },
              {
                key: "department",
                header: "Phòng ban",
                className: "whitespace-nowrap",
                render: (row) => {
                  const departments = (row.departments ?? [])
                    .map((item) => item.department)
                    .filter(
                      (item): item is NonNullable<typeof item> =>
                        Boolean(item),
                    );
                  return departments.length
                    ? departments
                      .map(
                        (department) =>
                          `${department.code} · ${department.name}`,
                      )
                      .join(", ")
                    : "Chưa có phòng ban";
                },
              },
              {
                key: "members",
                header: "Thành viên",
                className: "whitespace-nowrap",
                render: (row) => {
                  const members = (row.employees ?? [])
                    .map((item) => item.employee)
                    .filter(
                      (item): item is NonNullable<typeof item> =>
                        Boolean(item),
                    );
                  return members.length ? (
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
                    "Chưa có thành viên"
                  );
                },
              },
              {
                key: "status",
                header: "Trạng thái",
                className: "whitespace-nowrap",
                render: (row) => (
                  <Badge
                    tone={statusTone[row.status]}
                    className="h-5 w-fit px-2 py-0"
                  >
                    {PROJECT_STATUS_LABEL[row.status]}
                  </Badge>
                ),
              },
              {
                key: "createdBy",
                header: "Người tạo",
                className: "whitespace-nowrap",
                render: (row) =>
                  row.createdBy
                    ? `${row.createdBy.code}${row.createdBy.user?.name ? ` · ${row.createdBy.user.name}` : ""}`
                    : row.createdById,
              },
              {
                key: "updatedAt",
                header: "Cập nhật",
                className: "whitespace-nowrap",
                render: (row) => formatDate(row.updatedAt),
              },
            ]}
          />
        )}
      </Card>
      {!list.loading ? (
        <Pagination
          page={list.page}
          totalPages={list.totalPages}
          total={list.total}
          onPageChange={list.setPage}
        />
      ) : null}

      <Drawer
        open={open}
        title="Thêm dự án"
        description="Owner luôn là thành viên của dự án."
        onClose={closeDrawer}
        footer={
          <>
            <Button
              variant="outline"
              type="button"
              onClick={closeDrawer}
              disabled={createMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              form="create-project-form"
              loading={createMutation.isPending}
            >
              Tạo
            </Button>
          </>
        }
      >
        <form id="create-project-form" className="space-y-4" onSubmit={onSubmit}>
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          <ProjectFormFields
            values={formValues}
            employeeOptions={employeeOptions}
            departmentOptions={departments.map((item) => ({
              value: item.id,
              label: `${item.code} · ${item.name}`,
            }))}
            onChange={(patch) =>
              setForm((current) => ({ ...current, ...patch }))
            }
          />
        </form>
      </Drawer>
    </div>
  );
}
