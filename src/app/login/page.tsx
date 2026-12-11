/**
 * アカウント登録・ログイン・パスワード再設定・ローカルデータ引き継ぎ画面。
 */
"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import AppHeader from "@/components/AppHeader";
import {
  getAuthSnapshot,
  getServerAuthSnapshot,
  subscribeAuth,
} from "@/lib/authState";
import {
  hasLocalGuestData,
  migrateLocalGuestDataToCloud,
} from "@/lib/storage";
import { getSupabaseClient } from "@/lib/supabase";

type AuthMode = "login" | "signup" | "reset";

function EyeToggleIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function LoginPage() {
  const auth = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot
  );

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [newPassword, setNewPassword] = useState<string>("");
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [signupSentEmail, setSignupSentEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const localGuest = auth.userId
    ? hasLocalGuestData()
    : { worldsCount: 0, charactersCount: 0 };
  const hasGuestItems =
    localGuest.worldsCount > 0 || localGuest.charactersCount > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setErrorMessage(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorMessage("クラウド同期の設定がまだ完了していません。");
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("メールアドレスを入力してください。");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        if (!password) {
          setErrorMessage("パスワードを入力してください。");
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage("メールアドレスまたはパスワードが正しくありません。");
          return;
        }
        setPassword("");
        setMessage("ログインしました。クラウド上の設定を読み込みました。");
      } else if (mode === "signup") {
        if (password.length < 6) {
          setErrorMessage("パスワードは6文字以上で入力してください。");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo:
              typeof window !== "undefined"
                ? `${window.location.origin}/login`
                : undefined,
          },
        });
        if (error) {
          setErrorMessage(`登録できませんでした：${error.message}`);
          return;
        }
        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setErrorMessage(
            "このメールアドレスはすでに登録されています。ログインをお試しください。"
          );
          return;
        }
        setPassword("");
        if (data.session) {
          setMessage("アカウントを登録してログインしました。");
        } else {
          setSignupSentEmail(trimmedEmail);
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          {
            redirectTo:
              typeof window !== "undefined"
                ? `${window.location.origin}/login`
                : undefined,
          }
        );
        if (error) {
          setErrorMessage(`送信できませんでした：${error.message}`);
          return;
        }
        setMessage(
          "パスワード再設定用のメールを送信しました。メール内のリンクから新しいパスワードを設定できます。"
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setErrorMessage(null);
    const supabase = getSupabaseClient();
    if (!supabase) return;
    if (newPassword.length < 6) {
      setErrorMessage("新しいパスワードは6文字以上で入力してください。");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        setErrorMessage(`変更できませんでした：${error.message}`);
        return;
      }
      setNewPassword("");
      setMessage("パスワードを更新しました。");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMigrateGuestData = async () => {
    setMessage(null);
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const result = await migrateLocalGuestDataToCloud();
      setMessage(
        `この端末に保存されていたデータ（世界 ${result.worlds}件 / キャラ ${result.characters}件）をクラウドへ引き継ぎました。`
      );
    } catch {
      setErrorMessage("データの引き継ぎに失敗しました。");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setMessage(null);
    setErrorMessage(null);
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setMessage("ログアウトしました（この端末のローカル保存に戻りました）。");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader title="アカウント・同期" backHref="/" backLabel="ホーム" />

      <main className="mx-auto max-w-xl space-y-4 px-0 py-4 sm:space-y-6 sm:px-6 sm:py-6">
        <section className="rounded-none border-x-0 border-y border-border-subtle bg-surface p-4 shadow-xs sm:rounded-xl sm:border sm:p-6">
          <h2 className="mb-2 text-sm font-bold text-foreground">
            登録なしでも利用できます
          </h2>
          <p className="text-xs leading-relaxed text-foreground-muted">
            アカウント登録をしないままでも、この端末だけで設定帳を作成・閲覧できます。ただし、
            <span className="font-semibold text-foreground">
              ブラウザのデータ（ローカルストレージ）が消去されると記録も消えてしまいます。
            </span>
            PC・スマホ間の同期やデータの保護にはアカウント登録がおすすめです。
          </p>
        </section>

        {message && (
          <div className="mx-3 rounded-lg border border-border-subtle bg-surface-muted px-4 py-3 text-xs text-foreground sm:mx-0">
            {message}
          </div>
        )}
        {errorMessage && (
          <div className="mx-3 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-xs text-danger sm:mx-0">
            {errorMessage}
          </div>
        )}

        {!auth.isConfigured ? (
          <section className="rounded-none border-x-0 border-y border-border-subtle bg-surface p-4 shadow-xs sm:rounded-xl sm:border sm:p-6">
            <p className="text-xs text-foreground-muted">
              現在この環境ではクラウド同期（Supabase）の接続設定が未登録のため、この端末のローカル保存で動作しています。
            </p>
          </section>
        ) : auth.isLoading ? (
          <section className="rounded-none border-x-0 border-y border-border-subtle bg-surface p-4 shadow-xs sm:rounded-xl sm:border sm:p-6">
            <p className="text-xs text-foreground-muted">読み込み中...</p>
          </section>
        ) : auth.userId ? (
          <>
            <section className="space-y-4 rounded-none border-x-0 border-y border-border-subtle bg-surface p-4 shadow-xs sm:rounded-xl sm:border sm:p-6">
              <div>
                <p className="text-xs font-semibold text-foreground-muted">
                  ログイン中のアカウント
                </p>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {auth.email ?? "登録済みアカウント"}
                </p>
                <p className="mt-1 text-xs text-foreground-muted">
                  世界観・キャラクターのデータはクラウドと自動同期されています。
                </p>
              </div>

              {hasGuestItems && (
                <div className="space-y-2 rounded-lg border border-border-subtle bg-background/50 p-3.5">
                  <p className="text-xs text-foreground">
                    この端末のローカル保存に未引き継ぎのデータがあります（世界{" "}
                    {localGuest.worldsCount}件 / キャラ{" "}
                    {localGuest.charactersCount}件）。
                  </p>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleMigrateGuestData}
                    className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90 disabled:opacity-50"
                  >
                    ローカルデータをクラウドへ引き継ぐ
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/"
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
                >
                  ホーム画面へ →
                </Link>
                <Link
                  href="/characters"
                  className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
                >
                  キャラ一覧へ →
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-auto rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-foreground-muted transition hover:bg-surface-muted hover:text-foreground"
                >
                  ログアウト
                </button>
              </div>
            </section>

            <section className="rounded-none border-x-0 border-y border-border-subtle bg-surface p-4 shadow-xs sm:rounded-xl sm:border sm:p-6">
              <h2 className="mb-3 text-sm font-bold text-foreground">
                パスワードの変更
              </h2>
              <form onSubmit={handleUpdatePassword} className="space-y-3">
                <div>
                  <label
                    htmlFor="oc-new-password"
                    className="mb-1 block text-xs font-semibold text-foreground-muted"
                  >
                    新しいパスワード（6文字以上）
                  </label>
                  <div className="relative">
                    <input
                      id="oc-new-password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-background py-2 pl-3 pr-10 text-sm text-foreground outline-none focus:border-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword
                          ? "新しいパスワードを隠す"
                          : "新しいパスワードを表示"
                      }
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-foreground-muted hover:text-foreground"
                    >
                      <EyeToggleIcon visible={showNewPassword} />
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90 disabled:opacity-50"
                >
                  パスワードを更新
                </button>
              </form>
            </section>
          </>
        ) : signupSentEmail ? (
          <section className="space-y-4 rounded-none border-x-0 border-y border-border-subtle bg-surface p-4 shadow-xs sm:rounded-xl sm:border sm:p-6">
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-foreground">
                確認メールを送信しました
              </h2>
              <p className="text-xs leading-relaxed text-foreground-muted">
                <span className="font-semibold text-foreground">
                  {signupSentEmail}
                </span>{" "}
                宛に確認メールを送信しました。
                メール内のリンクを開くと登録が完了し、そのままログインできます（届かない場合は迷惑メールフォルダもご確認ください）。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSignupSentEmail(null);
                  setMode("login");
                  setMessage(null);
                  setErrorMessage(null);
                }}
                className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
              >
                ログイン画面へ戻る
              </button>
            </div>
          </section>
        ) : (
          <section className="space-y-5 rounded-none border-x-0 border-y border-border-subtle bg-surface p-4 shadow-xs sm:rounded-xl sm:border sm:p-6">
            <div className="inline-flex rounded-xl border border-border-subtle bg-surface-muted/70 p-1">
              {(
                [
                  { key: "login", label: "ログイン" },
                  { key: "signup", label: "新規登録" },
                  { key: "reset", label: "パスワード再設定" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setMode(tab.key);
                    setMessage(null);
                    setErrorMessage(null);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    mode === tab.key
                      ? "bg-accent text-accent-foreground shadow-xs"
                      : "text-foreground-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="oc-auth-email"
                  className="mb-1 block text-xs font-semibold text-foreground-muted"
                >
                  メールアドレス
                </label>
                <input
                  id="oc-auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-border-subtle bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-foreground"
                />
              </div>

              {mode !== "reset" && (
                <div>
                  <label
                    htmlFor="oc-auth-password"
                    className="mb-1 block text-xs font-semibold text-foreground-muted"
                  >
                    パスワード{mode === "signup" ? "（6文字以上）" : ""}
                  </label>
                  <div className="relative">
                    <input
                      id="oc-auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        mode === "signup" ? "new-password" : "current-password"
                      }
                      required
                      minLength={mode === "signup" ? 6 : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-background py-2 pl-3 pr-10 text-sm text-foreground outline-none focus:border-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? "パスワードを隠す"
                          : "パスワードを表示"
                      }
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-foreground-muted hover:text-foreground"
                    >
                      <EyeToggleIcon visible={showPassword} />
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                {submitting
                  ? "処理中..."
                  : mode === "login"
                    ? "ログインする"
                    : mode === "signup"
                      ? "アカウントを登録する"
                      : "再設定メールを送る"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
