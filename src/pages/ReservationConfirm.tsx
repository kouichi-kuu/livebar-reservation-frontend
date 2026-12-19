import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";

import type { ReservationForm } from "./ReservationPage";

import "../css/Reservation.css";

// 画面遷移時に受け取る情報の型定義
type LocationState = {
  reservation?: ReservationForm;
};

// APIエラーの型定義
type ApiErrorResponse = {
  message?: string;
  error?: string;
};

export default function ReservationConfirm() {
  // 画面遷移
  const navigate = useNavigate();

  // 前画面からの情報取得
  const location = useLocation();

  const locationState = location.state as LocationState | null;

  // 予約入力情報
  const reservation = locationState?.reservation;

  // 登録処理中の状態
  const [isSubmitting, setIsSubmitting] = useState(false);

  // APIエラーメッセージ
  const [errorMessage, setErrorMessage] = useState("");

  // 予約情報が存在しない場合は予約入力画面へ戻す
  if (!reservation) {
    return <Navigate to="/reservations/new" replace />;
  }

  // 予約登録処理
  const handleReservationSubmit = async () => {
    // 二重送信防止
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      // 予約登録APIを呼び出す
      // CSRFトークンとログインセッションはapiFetchが自動処理する
      const response = await apiFetch("/api/reservations", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        // 予約情報をJSON形式で送信
        body: JSON.stringify(reservation),
      });

      // レスポンス本文を取得
      const responseText = await response.text();

      // JSON形式のレスポンスを解析
      let responseData: unknown = null;

      if (responseText) {
        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = null;
        }
      }

      // APIエラーの場合
      if (!response.ok) {
        const apiError = responseData as ApiErrorResponse | null;

        setErrorMessage(
          apiError?.message ||
            apiError?.error ||
            `予約登録に失敗しました。（HTTP ${response.status}）`,
        );

        return;
      }

      // 登録成功：予約完了画面へ遷移
      navigate("/reservations/complete", {
        state: {
          reservation: reservation,
          response: responseData,
        },
      });
    } catch (error) {
      console.error("予約登録APIエラー:", error);

      setErrorMessage(
        "サーバーとの通信に失敗しました。時間をおいて再度お試しください。",
      );
    } finally {
      // 登録処理終了
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reservation-container">
      <div className="reservation-card">
        <h1>予約内容確認</h1>

        <p className="reservation-description">
          以下の内容で予約を申し込みます。
          <br />
          内容に間違いがないか確認してください。
        </p>

        {/* 利用日 */}
        <div className="reservation-form-group">
          <label>利用日</label>
          <p>{reservation.reservationDate}</p>
        </div>

        {/* 利用時間 */}
        <div className="reservation-form-group">
          <label>利用時間</label>
          <p>
            {reservation.startTime} ～ {reservation.endTime}
          </p>
        </div>

        {/* イベント名 */}
        <div className="reservation-form-group">
          <label>イベント名</label>
          <p>{reservation.eventName}</p>
        </div>

        {/* 代表者名 */}
        <div className="reservation-form-group">
          <label>代表者名</label>
          <p>{reservation.representativeName}</p>
        </div>

        {/* 連絡先 */}
        <div className="reservation-form-group">
          <label>連絡先</label>
          <p>{reservation.contactInfo}</p>
        </div>

        {/* 備考 */}
        <div className="reservation-form-group">
          <label>備考</label>
          <p>{reservation.note || "なし"}</p>
        </div>

        {/* APIエラーメッセージ */}
        {errorMessage && (
          <p className="reservation-error" role="alert">
            {errorMessage}
          </p>
        )}

        {/* ボタン */}
        <div className="reservation-button-area">
          <button
            type="button"
            className="reservation-back-button"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
          >
            入力画面に戻る
          </button>

          <button
            type="button"
            className="reservation-submit-button"
            onClick={handleReservationSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "登録処理中..." : "仮予約を申し込む"}
          </button>
        </div>
      </div>
    </div>
  );
}
