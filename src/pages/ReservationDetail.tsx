import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../utils/api";
import "../css/ReservationDetail.css";

// 予約情報の型定義
type ReservationDetailData = {
  reservationId: number;
  reservationDate: string;
  startTime: string;
  endTime: string;
  eventName: string;
  representativeName: string;
  contactInfo: string;
  note: string | null;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  requestedAt: string;
};

function ReservationDetail() {
  // URLから予約IDを取得
  const { id } = useParams<{ id: string }>();

  // 画面遷移
  const navigate = useNavigate();

  // 予約情報
  const [reservation, setReservation] = useState<ReservationDetailData | null>(
    null,
  );

  // 読み込み状態
  const [loading, setLoading] = useState(true);

  // エラーメッセージ
  const [error, setError] = useState("");

  // キャンセル確認モーダルの表示状態
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // キャンセル処理中かどうか
  const [cancelling, setCancelling] = useState(false);

  // キャンセル処理のエラーメッセージ
  const [cancelError, setCancelError] = useState("");

  // 予約詳細取得
  useEffect(() => {
    const fetchReservation = async () => {
      if (!id || !/^\d+$/.test(id)) {
        setError("予約IDが正しくありません。");
        setLoading(false);
        return;
      }

      try {
        const response = await apiFetch(`/api/reservations/${id}`, {
          method: "GET",
        });

        if (response.status === 401) {
          setError("ログインしてください。");
          return;
        }

        if (response.status === 404) {
          setError("予約情報が見つかりません。");
          return;
        }

        if (!response.ok) {
          throw new Error("予約情報の取得に失敗しました。");
        }

        const data: ReservationDetailData = await response.json();

        setReservation(data);
      } catch (err) {
        console.error(err);

        setError("予約情報の取得に失敗しました。");
      } finally {
        setLoading(false);
      }
    };

    fetchReservation();
  }, [id]);

  // 仮予約の場合のみ編集・キャンセル可能
  const canEdit = reservation?.status === "PENDING";
  const canCancel = reservation?.status === "PENDING";

  // キャンセル確認モーダルを開く
  const handleCancelClick = () => {
    setShowCancelConfirm(true);
  };

  // キャンセルを取りやめる
  const handleCancelClose = () => {
    // API通信中はモーダルを閉じない
    if (cancelling) {
      return;
    }

    setShowCancelConfirm(false);
    setCancelError("");
  };

  // キャンセル確定ボタン
  const handleCancelConfirm = async () => {
    // 予約IDが取得できない場合
    if (!reservation) {
      setCancelError("予約情報が取得できません。");
      return;
    }

    // エラーを初期化
    setCancelError("");

    // キャンセル処理開始
    setCancelling(true);

    try {
      // キャンセルAPIを呼び出す
      const response = await apiFetch(
        `/api/reservations/${reservation.reservationId}/cancel`,
        {
          method: "PATCH",
        },
      );

      // ログインしていない場合
      if (response.status === 401) {
        setCancelError("ログインしてください。");
        return;
      }

      // 予約が見つからない場合
      if (response.status === 404) {
        setCancelError("予約情報が見つかりません。");
        return;
      }

      // 仮予約以外の場合
      if (response.status === 400) {
        setCancelError(
          "この予約はキャンセルできません。予約状況を確認してください。",
        );
        return;
      }

      // その他のエラー
      if (!response.ok) {
        throw new Error("予約キャンセルに失敗しました。");
      }

      // キャンセル成功
      // 予約一覧画面へ移動
      navigate("/my-reservations");
    } catch (err) {
      console.error(err);

      setCancelError(
        "予約キャンセルに失敗しました。時間をおいて再度お試しください。",
      );
    } finally {
      // キャンセル処理終了
      setCancelling(false);
    }
  };

  // 予約状況の表示名
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING":
        return "仮予約";

      case "CONFIRMED":
        return "本予約確定";

      case "CANCELLED":
        return "キャンセル済み";

      default:
        return "不明";
    }
  };

  // 予約日表示
  const formatDate = (date: string) => {
    return date;
  };

  // 申込日時表示
  const formatDateTime = (dateTime: string) => {
    return dateTime ? dateTime.replace("T", " ") : "";
  };

  // 読み込み中
  if (loading) {
    return (
      <div className="reservation-detail">
        <p>予約情報を読み込んでいます...</p>
      </div>
    );
  }

  // エラー表示
  if (error) {
    return (
      <div className="reservation-detail">
        <h2>予約詳細</h2>

        <p className="error-message">{error}</p>

        <button onClick={() => navigate("/my-reservations")}>
          予約一覧へ戻る
        </button>
      </div>
    );
  }

  // 予約情報が存在しない場合
  if (!reservation) {
    return null;
  }

  return (
    <div className="reservation-detail">
      <h2>予約詳細</h2>

      <div className="reservation-detail-card">
        <div className="detail-row">
          <span>予約ID</span>
          <span>{reservation.reservationId}</span>
        </div>

        <div className="detail-row">
          <span>予約日</span>
          <span>{formatDate(reservation.reservationDate)}</span>
        </div>

        <div className="detail-row">
          <span>利用時間</span>
          <span>
            {reservation.startTime} ～ {reservation.endTime}
          </span>
        </div>

        <div className="detail-row">
          <span>イベント名</span>
          <span>{reservation.eventName}</span>
        </div>

        <div className="detail-row">
          <span>代表者名</span>
          <span>{reservation.representativeName}</span>
        </div>

        <div className="detail-row">
          <span>連絡先</span>
          <span>{reservation.contactInfo}</span>
        </div>

        <div className="detail-row">
          <span>備考</span>
          <span>{reservation.note || "なし"}</span>
        </div>

        <div className="detail-row">
          <span>予約状況</span>
          <span>{getStatusLabel(reservation.status)}</span>
        </div>

        <div className="detail-row">
          <span>申込日時</span>
          <span>{formatDateTime(reservation.requestedAt)}</span>
        </div>
      </div>

      <div className="detail-buttons">
        {/* 仮予約の場合のみ編集ボタンを表示 */}
        {canEdit && (
          <button
            className="edit-button"
            onClick={() =>
              navigate(`/reservations/${reservation.reservationId}/edit`)
            }
          >
            予約を編集
          </button>
        )}
        {/* 仮予約の場合のみキャンセルボタンを表示 */}
        {canCancel && (
          <button className="cancel-button" onClick={handleCancelClick}>
            予約をキャンセル
          </button>
        )}
        {/* 本予約確定後の案内 */}
        {reservation.status === "CONFIRMED" && (
          <p className="reservation-notice">
            本予約確定後は、ユーザー自身で編集・キャンセルできません。
            変更・キャンセルについては管理者へお問い合わせください。
          </p>
        )}
        {/* キャンセル済みの案内 */}
        {reservation.status === "CANCELLED" && (
          <p className="reservation-notice">この予約はキャンセル済みです。</p>
        )}

        {/* 予約一覧へ戻る */}
        <button onClick={() => navigate("/my-reservations")}>
          予約一覧へ戻る
        </button>
      </div>
      {/* キャンセル確認モーダル */}
      {showCancelConfirm && (
        <div className="cancel-modal-overlay" onClick={handleCancelClose}>
          <div
            className="cancel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="cancel-modal-title">予約キャンセル確認</h3>

            <p>この予約をキャンセルしてもよろしいですか？</p>

            <div className="cancel-modal-info">
              <p>
                <strong>予約日：</strong>
                {reservation.reservationDate}
              </p>

              <p>
                <strong>利用時間：</strong>
                {reservation.startTime} ～ {reservation.endTime}
              </p>

              <p>
                <strong>イベント名：</strong>
                {reservation.eventName}
              </p>
            </div>

            <p className="cancel-modal-warning">
              ※ キャンセル後は予約を元に戻すことができません。
            </p>
            {/* キャンセル処理のエラー表示 */}
            {cancelError && <p className="error-message">{cancelError}</p>}
            <div className="cancel-modal-buttons">
              <button
                className="cancel-close-button"
                onClick={handleCancelClose}
                disabled={cancelling}
              >
                キャンセルしない
              </button>

              <button
                className="cancel-confirm-button"
                onClick={handleCancelConfirm}
                disabled={cancelling}
              >
                {cancelling ? "キャンセル処理中..." : "キャンセルする"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReservationDetail;
