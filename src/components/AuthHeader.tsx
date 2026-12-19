import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import "../css/AuthHeader.css";

export default function AuthHeader() {
  // 画面遷移
  const navigate = useNavigate();
  // AuthContextからログイン情報を取得
  const { user, isLoading, logout } = useAuth();
  // ログアウトボタン押下時の処理
  const handleLogout = async () => {
    try {
      // ログアウトAPIを実行
      await logout();
      // ログイン画面へ移動
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("ログアウトエラー", error);
      alert("ログアウトに失敗しました。");
    }
  };
  // 認証確認中
  if (isLoading) {
    return (
      <header className="auth-header">
        <h2>LIVE BAR</h2>
        <p>認証状態を確認中...</p>
      </header>
    );
  }

  return (
    <header className="auth-header">
      <h2>LIVE BAR</h2>
      {user ? (
        // ログイン済みの場合
        <div className="auth-user-info">
          <span>{user.email} さん</span>
          <span>
            権限：
            {user.role === "ADMIN" || user.role === "ROLE_ADMIN"
              ? "管理者"
              : "一般ユーザー"}
          </span>
          <button type="button" onClick={handleLogout}>
            ログアウト
          </button>
        </div>
      ) : (
        // 未ログインの場合
        <button type="button" onClick={() => navigate("/login")}>
          ログイン
        </button>
      )}
    </header>
  );
}
