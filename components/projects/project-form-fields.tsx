"use client";

import { FormField, Input, MultiSelect, Select } from "@/components/common";
import type { SelectOption } from "@/components/common/select";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABEL,
  type ProjectStatus,
} from "@/lib/types";

export type ProjectFormValues = {
  code: string;
  name: string;
  status: ProjectStatus;
  ownerId: string;
  departmentId: string;
  memberIds: string[];
};

export function ProjectFormFields({
  values,
  employeeOptions,
  departmentOptions,
  disabled,
  onChange,
}: {
  values: ProjectFormValues;
  employeeOptions: SelectOption[];
  departmentOptions: SelectOption[];
  disabled?: boolean;
  onChange: (patch: Partial<ProjectFormValues>) => void;
}) {
  return (
    <>
      <FormField label="Mã">
        <Input
          value={values.code}
          readOnly
          disabled={disabled}
          required
          maxLength={50}
          tabIndex={-1}
        />
      </FormField>
      <FormField label="Tên">
        <Input
          value={values.name}
          onChange={(event) => onChange({ name: event.target.value })}
          disabled={disabled}
          required
          maxLength={200}
          autoFocus
        />
      </FormField>
      <FormField label="Trạng thái">
        <Select
          value={values.status}
          disabled={disabled}
          onChange={(event) =>
            onChange({ status: event.target.value as ProjectStatus })
          }
          options={PROJECT_STATUSES.map((item) => ({
            value: item,
            label: PROJECT_STATUS_LABEL[item],
          }))}
        />
      </FormField>
      <FormField label="Owner">
        <Select
          value={values.ownerId}
          disabled={disabled}
          onChange={(event) => {
            const ownerId = event.target.value;
            onChange({
              ownerId,
              memberIds: Array.from(
                new Set([...values.memberIds, ownerId].filter(Boolean)),
              ),
            });
          }}
          options={employeeOptions}
        />
      </FormField>
      <FormField label="Phòng ban">
        <Select
          value={values.departmentId}
          disabled={disabled}
          placeholder="Chọn phòng ban"
          onChange={(event) => onChange({ departmentId: event.target.value })}
          options={departmentOptions}
        />
      </FormField>
      <FormField label="Thành viên">
        <MultiSelect
          value={values.memberIds}
          disabled={disabled}
          disabledValues={values.ownerId ? [values.ownerId] : []}
          placeholder="Chọn thành viên"
          options={employeeOptions}
          onChange={(memberIds) =>
            onChange({
              memberIds: Array.from(
                new Set([...memberIds, values.ownerId].filter(Boolean)),
              ),
            })
          }
        />
      </FormField>
    </>
  );
}
