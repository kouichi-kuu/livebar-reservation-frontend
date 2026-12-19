import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../utils/api";

import "../css/AdminReservationDetail.css";

// 予約状態
type ReservationStatus = "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED";

// 予約詳細情報
type ReservationDetailData = {
  reservationId: number;
  reservationDate: string;
  startTime: string;
  endTime: string;
  eventName: string;
  representativeName: string;
  contactInfo: string;
  note: string | null;
  status: ReservationStatus;
  requestedAt: string | null;
};

// 確認ダイアログの種類
type ConfirmAction = "approve" | "reject" | null;

function AdminReservationDetail() {
  const { reservationId } = useParams();
  const navigate = useNavigate();

  // 予約情報
  const [reservation, setReservation] = useState<ReservationDetailData | null>(
    null,
  );

  // 読み込み状態
  const [loading, setLoading] = useState(true);

  // 処理中の状態
  const [processing, setProcessing] = useState(false);

  // エラーメッセージ
  const [error, setError] = useState("");

  // 確認ダイアログ
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  // 予約詳細情報を取得
  useEffect(() => {
    let isMounted = true;

    const fetchReservation = async () => {
      try {
        if (!reservationId) {
          throw new Error("予約IDが指定されていません。");
        }

        const response = await apiFetch(
          `/api/admin/reservations/${reservationId}`,
          {
            method: "GET",
          },
        );

        if (!response.ok) {
          throw new Error(
            `予約情報の取得に失敗しました。（${response.status}）`,
          );
        }

        const data: ReservationDetailData = await response.json();

        if (isMounted) {
          setReservation(data);
        }
      } catch (err) {
        console.error(err);

        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "予約情報を取得できませんでした。",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReservation();

    return () => {
      isMounted = false;
    };
  }, [reservationId]);

  // 予約状態を日本語に変換
  const getStatusLabel = (status: ReservationStatus) => {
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

  // 承認・却下処理
  const handleReservationAction = async () => {
    if (!reservationId || !confirmAction || processing) {
      return;
    }

    // 仮予約以外は処理させない
    if (reservation?.status !== "PENDING") {
      setError("仮予約以外は処理できません。");
      setConfirmAction(null);
      return;
    }

    setProcessing(true);
    setError("");

    try {
      // APIのURLを決定
      const actionUrl = confirmAction === "approve" ? "approve" : "reject";

      // PATCH APIを実行
      const response = await apiFetch(
        `/api/admin/reservations/${reservationId}/${actionUrl}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        let errorMessage = "予約処理に失敗しました。";

        try {
          const errorData = await response.json();

          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.detail) {
            errorMessage = errorData.detail;
          }
        } catch {
          // エラー本文がJSONでない場合
        }

        throw new Error(`${errorMessage}（HTTP ${response.status}）`);
      }

      // APIの処理成功後、予約一覧へ戻る
      navigate("/admin/reservations", {
        state: {
          message:
            confirmAction === "approve"
              ? "予約を承認しました。"
              : "予約を却下しました。",
        },
      });
    } catch (err) {
      console.error(err);

      setError(err instanceof Error ? err.message : "予約処理に失敗しました。");

      setConfirmAction(null);
    } finally {
      setProcessing(false);
    }
  };

  // 読み込み中
  if (loading) {
    return (
      <div className="admin-detail-container">
        <p>予約情報を読み込んでいます...</p>
      </div>
    );
  }

  // エラー
  if (error && !reservation) {
    return (
      <div className="admin-detail-container">
        <p className="admin-detail-error">{error}</p>

        <button onClick={() => navigate("/admin/reservations")}>
          予約一覧へ戻る
        </button>
      </div>
    );
  }

  // 予約情報が存在しない場合
  if (!reservation) {
    return (
      <div className="admin-detail-container">
        <p>予約情報が見つかりません。</p>

        <button onClick={() => navigate("/admin/reservations")}>
          予約一覧へ戻る
        </button>
      </div>
    );
  }

  return (
    <div className="admin-detail-container">
      <h2>予約詳細</h2>

      {/* APIエラー表示 */}
      {error && <p className="admin-detail-error">{error}</p>}

      <div className="admin-detail-card">
        <div className="admin-detail-row">
          <span className="admin-detail-label">予約番号</span>
          <span>{reservation.reservationId}</span>
        </div>

        <div className="admin-detail-row">
          <span className="admin-detail-label">予約日</span>
          <span>{reservation.reservationDate}</span>
        </div>

        <div className="admin-detail-row">
          <span className="admin-detail-label">利用時間</span>
          <span>
            {reservation.startTime} ～ {reservation.endTime}
          </span>
        </div>

        <div className="admin-detail-row">
          <span className="admin-detail-label">イベント名</span>
          <span>{reservation.eventName}</span>
        </div>

        <div className="admin-detail-row">
          <span className="admin-detail-label">代表者名</span>
          <span>{reservation.representativeName}</span>
        </div>

        <div className="admin-detail-row">
          <span className="admin-detail-label">連絡先</span>
          <span>{reservation.contactInfo}</span>
        </div>

        <div className="admin-detail-row">
          <span className="admin-detail-label">備考</span>
          <span>{reservation.note || "なし"}</span>
        </div>

        <div className="admin-detail-row">
          <span className="admin-detail-label">予約状態</span>

          <span
            className={`admin-status admin-status-${reservation.status.toLowerCase()}`}
          >
            {getStatusLabel(reservation.status)}
          </span>
        </div>
      </div>

      {/* 操作ボタン */}
      <div className="admin-detail-buttons">
        {/* 予約編集ボタン */}
        <button
          className="admin-edit-button"
          onClick={() => navigate(`/admin/reservations/${reservationId}/edit`)}
          disabled={processing}
        >
          予約情報を編集する
        </button>

        {reservation.status === "PENDING" && (
          <>
            <button
              className="admin-approve-button"
              onClick={() => setConfirmAction("approve")}
              disabled={processing}
            >
              予約を承認する
            </button>

            <button
              className="admin-reject-button"
              onClick={() => setConfirmAction("reject")}
              disabled={processing}
            >
              予約を却下する
            </button>
          </>
        )}

        <button
          className="admin-back-button"
          onClick={() => navigate("/admin/reservations")}
          disabled={processing}
        >
          予約一覧へ戻る
        </button>
      </div>

      {/* 承認・却下確認ダイアログ */}
      {confirmAction !== null && (
        <div className="admin-dialog-overlay">
          <div
            className="admin-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-dialog-title"
          >
            <h3 id="admin-dialog-title">
              {confirmAction === "approve"
                ? "予約承認の確認"
                : "予約却下の確認"}
            </h3>

            <p>
              {confirmAction === "approve"
                ? "この予約を本予約として承認しますか？"
                : "この予約を却下しますか？"}
            </p>

            <p>イベント名：{reservation.eventName}</p>

            <p>予約日：{reservation.reservationDate}</p>

            <div className="admin-dialog-buttons">
              <button
                className="admin-dialog-cancel"
                onClick={() => setConfirmAction(null)}
                disabled={processing}
              >
                キャンセル
              </button>

              <button
                className={
                  confirmAction === "approve"
                    ? "admin-dialog-approve"
                    : "admin-dialog-reject"
                }
                onClick={handleReservationAction}
                disabled={processing}
              >
                {processing
                  ? "処理中..."
                  : confirmAction === "approve"
                    ? "承認する"
                    : "却下する"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminReservationDetail;
