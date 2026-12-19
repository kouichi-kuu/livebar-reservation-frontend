import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

import "../css/AdminHome.css";

export default function AdminHome() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("ログアウトに失敗しました", error);
      setErrorMessage("ログアウトに失敗しました。もう一度お試しください。");
    }
  };

  return (
    <div className="admin-home">
      {/* ヘッダー */}
      <header className="admin-home-header">
        <div>
          <h1>管理者ダッシュボード</h1>
          <p>LIVE BAR RESERVATION SYSTEM</p>
        </div>
        <span className="admin-role">管理者専用</span>
      </header>

      {/* メインコンテンツ */}
      <main className="admin-home-main">
        <h2>管理メニュー</h2>

        <p className="admin-home-description">
          管理する項目を選択してください。
        </p>

        <div className="admin-menu-list">
          {/* 予約管理 */}
          <button
            className="admin-menu-card"
            onClick={() => navigate("/admin/reservations")}
          >
            <span className="admin-menu-icon">📋</span>
            <span className="admin-menu-content">
              <strong>予約管理</strong>
              <small>予約一覧・詳細確認・承認・却下・編集・削除</small>
              <span className="admin-menu-status available">利用可能</span>
            </span>
            <span className="admin-menu-arrow">›</span>
          </button>

          {/* レギュラーバンド予定管理 */}
          <button
            className="admin-menu-card"
            onClick={() => navigate("/admin/regular-band-schedules")}
          >
            <span className="admin-menu-icon">🎸</span>
            <span className="admin-menu-content">
              <strong>レギュラーバンド予定管理</strong>
              <small>予定一覧・新規登録・編集・削除</small>
              <span className="admin-menu-status available">利用可能</span>
            </span>
            <span className="admin-menu-arrow">›</span>
          </button>

          {/* ユーザー管理 */}
          <button
            className="admin-menu-card"
            onClick={() => navigate("/admin/users")}
          >
            <span className="admin-menu-icon">👥</span>
            <span className="admin-menu-content">
              <strong>ユーザー管理</strong>
              <small>登録ユーザー一覧・アカウント状態の確認</small>
              <span className="admin-menu-status available">利用可能</span>
            </span>
            <span className="admin-menu-arrow">›</span>
          </button>

          {/* 公開カレンダー */}
          <button className="admin-menu-card" onClick={() => navigate("/")}>
            <span className="admin-menu-icon">📅</span>
            <span className="admin-menu-content">
              <strong>公開カレンダー</strong>
              <small>一般ユーザー向けカレンダーを確認</small>
              <span className="admin-menu-status available">利用可能</span>
            </span>
            <span className="admin-menu-arrow">›</span>
          </button>
        </div>

        {/* フッター操作 */}
        <div className="admin-home-footer">
          {errorMessage && (
            <p className="admin-error-message">{errorMessage}</p>
          )}

          <button className="admin-back-button" onClick={() => navigate("/")}>
            公開カレンダーへ戻る
          </button>

          <button className="admin-logout-button" onClick={handleLogout}>
            ログアウト
          </button>
        </div>
      </main>
    </div>
  );
}
