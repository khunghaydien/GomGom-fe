"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  CardBody,
  FormField,
  Input,
} from "@/components/common";
import { errorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

export default function SignUpPage() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        employeeCode: employeeCode.trim() || undefined,
      });
      router.replace("/projects");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <Card className="w-full max-w-md">
        <CardBody className="space-y-4 p-6">
          <div>
            <p className="text-sm font-medium text-teal-700 dark:text-teal-300">GomGom</p>
            <h1 className="mt-2 text-2xl font-semibold">Đăng ký</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Tạo tài khoản mới. Mật khẩu tối thiểu 8 ký tự.
            </p>
          </div>
          {error ? <Alert tone="error">{error}</Alert> : null}
          <form className="space-y-4" onSubmit={onSubmit}>
            <FormField label="Họ tên" htmlFor="name">
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={100}
              />
            </FormField>
            <FormField label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </FormField>
            <FormField label="Mật khẩu" htmlFor="password">
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
              />
            </FormField>
            <FormField label="Mã nhân viên" htmlFor="employeeCode">
              <Input
                id="employeeCode"
                value={employeeCode}
                onChange={(event) => setEmployeeCode(event.target.value)}
                maxLength={50}
              />
            </FormField>
            <Button type="submit" className="w-full" loading={loading}>
              Tạo tài khoản
            </Button>
          </form>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Đã có tài khoản?{" "}
            <Link href="/signin" className="font-medium text-teal-700 dark:text-teal-300">
              Đăng nhập
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
