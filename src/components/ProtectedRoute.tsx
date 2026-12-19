import { useAuth } from "../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

// 管理者専用かどうかを指定できる
type ProtectedRouteProps = {
  requireAdmin?: boolean;
};

export default function ProtectedRoute({
  requireAdmin = false,
}: ProtectedRouteProps) {
  // 認証情報を取得
  const { user, isLoading } = useAuth();
  // 認証状態の確認中
  if (isLoading) {
    return <p>認証状態を確認しています...</p>;
  }
  // ログインしていない場合
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  // 管理者専用画面の場合、ADMIN権限を確認
  if (requireAdmin && user.role !== "ADMIN" && user.role !== "ROLE_ADMIN") {
    return <Navigate to="/" replace />;
  }
  // ログイン済みの場合
  return <Outlet />;
}
