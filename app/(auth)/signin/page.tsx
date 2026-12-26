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

export default function SignInPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next || "/projects");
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
            <h1 className="mt-2 text-2xl font-semibold">Đăng nhập</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Dùng tài khoản để truy cập các màn quản trị.
            </p>
          </div>
          {error ? <Alert tone="error">{error}</Alert> : null}
          <form className="space-y-4" onSubmit={onSubmit}>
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
                autoComplete="current-password"
              />
            </FormField>
            <Button type="submit" className="w-full" loading={loading}>
              Đăng nhập
            </Button>
          </form>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Chưa có tài khoản?{" "}
            <Link href="/signup" className="font-medium text-teal-700 dark:text-teal-300">
              Đăng ký
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
