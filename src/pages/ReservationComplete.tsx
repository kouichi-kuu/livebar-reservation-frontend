import { Navigate, useLocation, useNavigate } from "react-router-dom";

import type { ReservationForm } from "./ReservationPage";

import "../css/Reservation.css";

// 画面遷移時に受け取る情報の型定義
type LocationState = {
  reservation?: ReservationForm;
  response?: unknown;
};

export default function ReservationComplete() {
  // 画面遷移
  const navigate = useNavigate();

  // 前画面からの情報取得
  const location = useLocation();

  const locationState = location.state as LocationState | null;

  // 予約情報
  const reservation = locationState?.reservation;

  // 予約情報が存在しない場合はカレンダーへ戻す
  if (!reservation) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="reservation-container">
      <div className="reservation-card">
        {/* 完了メッセージ */}
        <h1>予約申込完了</h1>

        <p className="reservation-description">
          予約のお申し込みを受け付けました。
          <br />
          以下の内容で仮予約となっています。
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

        {/* 予約状態 */}
        <div className="reservation-form-group">
          <label>予約状態</label>
          <p>仮予約</p>
        </div>

        {/* 注意事項 */}
        <p className="reservation-description">
          ※管理者による確認・承認後に本予約確定となります。
        </p>

        {/* カレンダーへ戻る */}
        <div className="reservation-button-area">
          <button
            type="button"
            className="reservation-submit-button"
            onClick={() => navigate("/")}
          >
            カレンダーに戻る
          </button>
        </div>
      </div>
    </div>
  );
}
