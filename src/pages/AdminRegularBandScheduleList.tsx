import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { apiFetch } from "../utils/api";

import "../css/AdminRegularBandScheduleList.css";

// レギュラーバンド予定の型定義
type RegularBandSchedule = {
  id: number;
  bandName: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  notes: string | null;
};

export default function AdminRegularBandScheduleList() {
  const navigate = useNavigate();
  const location = useLocation();

  const message = location.state?.message ?? "";

  // レギュラーバンド予定一覧
  const [schedules, setSchedules] = useState<RegularBandSchedule[]>([]);

  // 読み込み状態
  const [loading, setLoading] = useState(true);

  // エラーメッセージ
  const [error, setError] = useState("");

  // 削除確認対象のID
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // 削除処理中のID
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // 削除完了メッセージ
  const [successMessage, setSuccessMessage] = useState("");

  // 予定一覧を取得
  const fetchSchedules = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch("/api/admin/regular-band-schedules", {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error(`予定情報の取得に失敗しました。（${response.status}）`);
      }

      const data: RegularBandSchedule[] = await response.json();

      setSchedules(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました。");
    } finally {
      setLoading(false);
    }
  };

  // レギュラーバンド予定の削除
  const handleDelete = async (id: number) => {
    setError("");
    setSuccessMessage("");
    setDeletingId(id);

    try {
      const response = await apiFetch(
        `/api/admin/regular-band-schedules/${id}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        throw new Error(`予定の削除に失敗しました。（${response.status}）`);
      }

      // 削除した予定を一覧から除外
      setSchedules((prev) => prev.filter((schedule) => schedule.id !== id));

      setConfirmDeleteId(null);
      setSuccessMessage("レギュラーバンド予定を削除しました。");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "削除中にエラーが発生しました。",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // 初回表示時に一覧を取得
  useEffect(() => {
    fetchSchedules();
  }, []);

  // 読み込み中
  if (loading) {
    return (
      <div className="admin-band-container">
        <p>予定情報を読み込んでいます...</p>
      </div>
    );
  }

  // エラー
  if (error) {
    return (
      <div className="admin-band-container">
        <p className="admin-band-error">{error}</p>

        <button onClick={fetchSchedules}>再読み込み</button>

        <button onClick={() => navigate("/admin")}>管理者トップに戻る</button>
      </div>
    );
  }

  return (
    <div className="admin-band-container">
      <h1 className="admin-band-title">レギュラーバンド予定管理</h1>

      {(message || successMessage) && (
        <div className="admin-band-success">{successMessage || message}</div>
      )}

      <p className="admin-band-count">登録件数：{schedules.length}件</p>

      {/* 新規登録ボタン */}
      <button
        className="admin-band-add-button"
        onClick={() => navigate("/admin/regular-band-schedules/new")}
      >
        新規登録
      </button>

      {/* 予定一覧 */}
      {schedules.length === 0 ? (
        <p className="admin-band-message">
          レギュラーバンド予定は登録されていません。
        </p>
      ) : (
        <div className="admin-band-table-wrapper">
          <table className="admin-band-table">
            <thead>
              <tr>
                <th>出演日</th>
                <th>バンド名</th>
                <th>開始時間</th>
                <th>終了時間</th>
                <th>備考</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              {schedules.map((schedule) => (
                <tr key={schedule.id}>
                  <td>{schedule.scheduleDate}</td>

                  <td>{schedule.bandName}</td>

                  <td>{schedule.startTime?.slice(0, 5)}</td>

                  <td>{schedule.endTime?.slice(0, 5)}</td>

                  <td>{schedule.notes || "－"}</td>

                  <td>
                    <div className="admin-band-actions">
                      {/* 編集ボタン */}
                      <button
                        className="admin-band-detail-button"
                        onClick={() =>
                          navigate(
                            `/admin/regular-band-schedules/${schedule.id}/edit`,
                          )
                        }
                      >
                        編集
                      </button>

                      {/* 削除ボタン */}
                      <button
                        className="admin-band-delete-button"
                        onClick={() => {
                          setConfirmDeleteId(schedule.id);
                          setError("");
                        }}
                        disabled={deletingId !== null}
                      >
                        削除
                      </button>
                    </div>

                    {/* 削除確認 */}
                    {confirmDeleteId === schedule.id && (
                      <div className="admin-band-delete-confirm">
                        <p>「{schedule.bandName}」を削除しますか？</p>

                        <button
                          className="admin-band-delete-confirm-button"
                          onClick={() => handleDelete(schedule.id)}
                          disabled={deletingId === schedule.id}
                        >
                          {deletingId === schedule.id
                            ? "削除中..."
                            : "削除する"}
                        </button>

                        <button
                          className="admin-band-delete-cancel-button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === schedule.id}
                        >
                          キャンセル
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 管理者トップへ戻る */}
      <button
        className="admin-band-back-button"
        onClick={() => navigate("/admin")}
      >
        管理者トップに戻る
      </button>
    </div>
  );
}
