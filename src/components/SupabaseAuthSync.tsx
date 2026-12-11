/**
 * Supabase の認証セッションを監視し、ログイン状態とクラウドデータを同期するコンポーネント。
 */
"use client";

import { useEffect } from "react";
import { setAuthState } from "@/lib/authState";
import { setCloudUserAndSync } from "@/lib/storage";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export default function SupabaseAuthSync() {
  useEffect(() => {
    const configured = isSupabaseConfigured();
    const supabase = getSupabaseClient();
    if (!configured || !supabase) {
      setAuthState({
        userId: null,
        email: null,
        isConfigured: false,
        isLoading: false,
      });
      return;
    }

    let mounted = true;

    const applySession = async (
      userId: string | null,
      email: string | null
    ) => {
      if (!mounted) return;
      await setCloudUserAndSync(userId);
      if (!mounted) return;
      setAuthState({
        userId,
        email,
        isConfigured: true,
        isLoading: false,
      });
    };

    void supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      void applySession(user?.id ?? null, user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      void applySession(user?.id ?? null, user?.email ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return null;
}
