import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";

import "../css/MyReservations.css";

// 予約情報の型定義
type Reservation = {
  reservationId: number;
  reservationDate: string;
  startTime: string;
  endTime: string;
  eventName: string;
  representativeName: string;
  contactInfo: string;
  note: string;
  status: string;
  requestedAt: string;
};

export default function MyReservations() {
  const navigate = useNavigate();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 予約一覧取得
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await apiFetch("/api/reservations/my", {
          method: "GET",
        });

        if (!response.ok) {
          throw new Error("予約情報の取得に失敗しました。");
        }

        const data: Reservation[] = await response.json();

        setReservations(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "エラーが発生しました。");
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, []);

  if (loading) {
    return <p>予約情報を読み込んでいます...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="my-reservations-container">
      <h1 className="my-reservations-title">自分の予約一覧</h1>

      {reservations.length === 0 ? (
        <p className="reservations-message">予約情報はありません。</p>
      ) : (
        <div className="reservations-table-wrapper">
          <table className="reservations-table">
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
                  <td>{reservation.startTime}</td>
                  <td>{reservation.endTime}</td>
                  <td>
                    <span
                      className={`reservation-status ${
                        reservation.status === "PENDING"
                          ? "status-pending"
                          : "status-confirmed"
                      }`}
                    >
                      {reservation.status === "PENDING"
                        ? "仮予約"
                        : reservation.status === "CONFIRMED"
                          ? "本予約"
                          : reservation.status}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() =>
                        navigate(`/reservations/${reservation.reservationId}`)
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
        className="reservations-back-button"
        onClick={() => navigate("/")}
      >
        カレンダーに戻る
      </button>
    </div>
  );
}
