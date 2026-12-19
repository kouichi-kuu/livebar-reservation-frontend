import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";

import "../css/AdminUserList.css";

// ユーザー情報の型定義
type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  enabled: boolean;
};

export default function AdminUserList() {
  const navigate = useNavigate();

  // ユーザー一覧
  const [users, setUsers] = useState<User[]>([]);

  // 読み込み状態
  const [loading, setLoading] = useState(true);

  // エラーメッセージ
  const [error, setError] = useState("");

  // 更新処理中のユーザーID
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  // 更新処理のエラーメッセージ
  const [updateError, setUpdateError] = useState("");

  // ユーザー一覧を取得
  useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await apiFetch("/api/admin/users", {
          method: "GET",
        });

        if (!response.ok) {
          throw new Error(
            `ユーザー情報の取得に失敗しました。（${response.status}）`,
          );
        }

        const data: User[] = await response.json();

        if (isMounted) {
          setUsers(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "エラーが発生しました。",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  // 権限を日本語に変換
  const getRoleLabel = (role: string) => {
    switch (role) {
      case "ROLE_ADMIN":
      case "ADMIN":
        return "管理者";

      case "ROLE_USER":
      case "USER":
        return "一般ユーザー";

      default:
        return role;
    }
  };

  // アカウント有効・無効の変更
  const handleUpdateEnabled = async (user: User) => {
    const newEnabled = !user.enabled;

    const action = newEnabled ? "有効化" : "無効化";

    // 確認メッセージ
    const confirmed = window.confirm(
      `${user.name} さんのアカウントを${action}しますか？`,
    );

    if (!confirmed) {
      return;
    }

    setUpdatingUserId(user.id);
    setUpdateError("");

    try {
      const response = await apiFetch(
        `/api/admin/users/${user.id}/enabled?enabled=${newEnabled}`,
        {
          method: "PUT",
        },
      );

      if (!response.ok) {
        throw new Error(
          `アカウントの${action}に失敗しました。（${response.status}）`,
        );
      }

      // 更新成功後、画面の状態を変更
      setUsers((prevUsers) =>
        prevUsers.map((item) =>
          item.id === user.id ? { ...item, enabled: newEnabled } : item,
        ),
      );
    } catch (err) {
      setUpdateError(
        err instanceof Error
          ? err.message
          : "アカウント状態の更新に失敗しました。",
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  // 読み込み中
  if (loading) {
    return (
      <div className="admin-users-container">
        <p>ユーザー情報を読み込んでいます...</p>
      </div>
    );
  }

  // エラー
  if (error) {
    return (
      <div className="admin-users-container">
        <p className="admin-users-error">{error}</p>

        <button onClick={() => navigate("/admin")}>管理者トップに戻る</button>
      </div>
    );
  }

  return (
    <div className="admin-users-container">
      <h1 className="admin-users-title">管理者ユーザー一覧</h1>

      <p className="admin-users-count">登録ユーザー数：{users.length}名</p>

      {/* 更新エラー */}
      {updateError && <p className="admin-users-error">{updateError}</p>}

      {users.length === 0 ? (
        <p className="admin-users-message">登録ユーザーはいません。</p>
      ) : (
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>ユーザーID</th>
                <th>氏名</th>
                <th>メールアドレス</th>
                <th>権限</th>
                <th>アカウント状態</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>

                  <td>{user.name}</td>

                  <td>{user.email}</td>

                  <td>{getRoleLabel(user.role)}</td>

                  <td>
                    <span
                      className={
                        user.enabled
                          ? "admin-user-enabled"
                          : "admin-user-disabled"
                      }
                    >
                      {user.enabled ? "有効" : "無効"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      disabled={updatingUserId === user.id}
                      onClick={() => handleUpdateEnabled(user)}
                    >
                      {updatingUserId === user.id
                        ? "更新中..."
                        : user.enabled
                          ? "無効化"
                          : "有効化"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button
        className="admin-users-back-button"
        onClick={() => navigate("/admin")}
      >
        管理者トップに戻る
      </button>
    </div>
  );
}
