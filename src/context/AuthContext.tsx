import { apiFetch } from "../utils/api";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

// ========================================
// ログインユーザーの型定義
// ========================================
export type AuthUser = {
  email: string;
  role: string;
};

// ========================================
// Contextで共有するデータの型定義
// ========================================
type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
};

// ========================================
// Contextの作成
// ========================================
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ========================================
// Providerコンポーネント
// ========================================
type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  // ログインユーザー情報
  const [user, setUser] = useState<AuthUser | null>(null);
  // 認証状態確認中かどうか
  const [isLoading, setIsLoading] = useState(true);

  // ========================================
  // サーバーにログイン状態を確認する処理
  // ========================================
  const checkAuth = useCallback(async () => {
    // 認証確認開始
    setIsLoading(true);
    try {
      const response = await apiFetch("/api/auth/me", {
        method: "GET",
      });

      // 未ログインの場合
      if (!response.ok) {
        setUser(null);
        return;
      }

      // ログインユーザー情報を取得
      const data: AuthUser = await response.json();
      setUser(data);
    } catch (error) {
      console.error("認証状態の確認に失敗しました", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ========================================
  // ログアウト処理
  // ========================================
  const logout = useCallback(async () => {
    try {
      // Spring BootのログアウトAPIを呼び出す
      // CSRFトークンはapiFetchが自動送信する
      const response = await apiFetch("/api/auth/logout", {
        method: "POST",
      });

      // ログアウト失敗
      if (!response.ok) {
        throw new Error("ログアウトに失敗しました");
      }

      // React側のログイン情報を初期化
      setUser(null);
    } catch (error) {
      console.error("ログアウトエラー", error);
      throw error;
    }
  }, []);

  // ========================================
  // アプリ起動時にログイン状態を確認
  // ========================================
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // ========================================
  // Contextの提供
  // ========================================
  return (
    <AuthContext.Provider value={{ user, isLoading, checkAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ========================================
// Contextを利用するためのカスタムフック
// ========================================
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuthはAuthProviderの内部で使用してください");
  }
  return context;
}
