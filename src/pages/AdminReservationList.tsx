import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";

import "../css/AdminReservationList.css";

// 予約情報の型定義
type Reservation = {
  reservationId: number;
  reservationDate: string;
  startTime: string;
  endTime: string;
  eventName: string;
  representativeName: string;
  contactInfo: string;
  note: string | null;
  status: string;
  requestedAt: string | null;
};

// 画面遷移時に受け取るメッセージ
type LocationState = {
  message?: string;
};

export default function AdminReservationList() {
  const navigate = useNavigate();
  const location = useLocation();

  // 予約一覧
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // 読み込み状態
  const [loading, setLoading] = useState(true);

  // エラーメッセージ
  const [error, setError] = useState("");

  // 承認・却下完了メッセージ
  const locationState = location.state as LocationState | null;

  const message = locationState?.message ?? "";

  // 予約状態を日本語に変換
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING":
        return "仮予約";

      case "CONFIRMED":
        return "本予約";

      case "REJECTED":
        return "却下";

      case "CANCELLED":
        return "キャンセル済み";

      default:
        return status;
    }
  };

  // 予約状態に応じたCSSクラスを取得
  const getStatusClass = (status: string) => {
    switch (status) {
      case "PENDING":
        return "admin-status-pending";

      case "CONFIRMED":
        return "admin-status-confirmed";

      case "REJECTED":
        return "admin-status-rejected";

      case "CANCELLED":
        return "admin-status-cancelled";

      default:
        return "";
    }
  };

  // 全ユーザーの予約一覧を取得
  useEffect(() => {
    let isMounted = true;

    const fetchReservations = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await apiFetch("/api/admin/reservations", {
          method: "GET",
        });

        if (!response.ok) {
          throw new Error(
            `予約情報の取得に失敗しました。（${response.status}）`,
          );
        }

        const data: Reservation[] = await response.json();

        if (isMounted) {
          setReservations(data);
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

    fetchReservations();

    // 画面が切り替わった場合の後処理
    return () => {
      isMounted = false;
    };
  }, [location.key]);

  // 読み込み中
  if (loading) {
    return (
      <div className="admin-reservations-container">
        <p>予約情報を読み込んでいます...</p>
      </div>
    );
  }

  // エラー
  if (error) {
    return (
      <div className="admin-reservations-container">
        <p className="admin-reservation-error">{error}</p>

        <button onClick={() => navigate("/admin")}>管理者トップに戻る</button>
      </div>
    );
  }

  return (
    <div className="admin-reservations-container">
      <h1 className="admin-reservations-title">管理者予約一覧</h1>

      {/* 承認・却下完了メッセージ */}
      {message && <div className="admin-reservation-success">{message}</div>}

      <p className="admin-reservations-count">
        予約件数：{reservations.length}件
      </p>

      {reservations.length === 0 ? (
        <p className="admin-reservations-message">予約情報はありません。</p>
      ) : (
        <div className="admin-reservations-table-wrapper">
          <table className="admin-reservations-table">
            <thead>
              <tr>
                <th>予約日</th>
                <th>イベント名</th>
                <th>代表者名</th>
                <th>開始時間</th>
                <th>終了時間</th>
                <th>予約状態</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.reservationId}>
                  <td>{reservation.reservationDate}</td>

                  <td>{reservation.eventName}</td>

                  <td>{reservation.representativeName}</td>

                  <td>{reservation.startTime?.slice(0, 5)}</td>

                  <td>{reservation.endTime?.slice(0, 5)}</td>

                  <td>
                    <span
                      className={`admin-reservation-status ${getStatusClass(
                        reservation.status,
                      )}`}
                    >
                      {getStatusLabel(reservation.status)}
                    </span>
                  </td>

                  <td>
                    <button
                      className="admin-detail-button"
                      onClick={() =>
                        navigate(
                          `/admin/reservations/${reservation.reservationId}`,
                        )
                      }
                    >
                      詳細
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button
        className="admin-reservations-back-button"
        onClick={() => navigate("/admin")}
      >
        管理者トップに戻る
      </button>
    </div>
  );
}
