import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "../css/Reservation.css";

// 予約入力情報の型定義
export type ReservationForm = {
  reservationDate: string;
  startTime: string;
  endTime: string;
  eventName: string;
  representativeName: string;
  contactInfo: string;
  note: string;
};

// 入力エラーの型定義
type FormErrors = {
  [key: string]: string;
};

// カレンダー画面から受け取る情報
type LocationState = {
  selectedDate?: string;
};

export default function ReservationPage() {
  // 画面遷移
  const navigate = useNavigate();

  // 前画面からの情報取得
  const location = useLocation();

  const locationState = location.state as LocationState | null;

  // 今日の日付を取得
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  // 入力情報
  const [form, setForm] = useState<ReservationForm>({
    reservationDate: locationState?.selectedDate ?? "",
    startTime: "",
    endTime: "",
    eventName: "",
    representativeName: "",
    contactInfo: "",
    note: "",
  });

  // 入力エラー
  const [errors, setErrors] = useState<FormErrors>({});

  // 入力値変更処理
  const handleChange = (field: keyof ReservationForm, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    // 入力した項目のエラーを解除
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  // 入力チェック
  const validate = () => {
    const newErrors: FormErrors = {};

    if (!form.reservationDate) {
      newErrors.reservationDate = "利用日を選択してください。";
    } else if (form.reservationDate < todayString) {
      newErrors.reservationDate = "過去の日付は選択できません。";
    }

    if (!form.startTime) {
      newErrors.startTime = "開始時刻を入力してください。";
    }

    if (!form.endTime) {
      newErrors.endTime = "終了時刻を入力してください。";
    }

    if (
      form.startTime &&
      (form.startTime < "17:00" || form.startTime >= "23:00")
    ) {
      newErrors.startTime = "開始時刻は17:00以降23:00未満で入力してください。";
    }

    if (form.endTime && (form.endTime <= "17:00" || form.endTime > "23:00")) {
      newErrors.endTime =
        "終了時刻は17:00より後、23:00までで入力してください。";
    }

    if (form.startTime && form.endTime && form.endTime <= form.startTime) {
      newErrors.endTime = "終了時刻は開始時刻より後にしてください。";
    }

    if (!form.eventName.trim()) {
      newErrors.eventName = "イベント名を入力してください。";
    }

    if (!form.representativeName.trim()) {
      newErrors.representativeName = "代表者名を入力してください。";
    }

    if (!form.contactInfo.trim()) {
      newErrors.contactInfo = "連絡先を入力してください。";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // 確認画面へ遷移
  //   const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
  //     event.preventDefault();

  //     if (!validate()) {
  //       return;
  //     }

  //     navigate("/reservations/confirm", {
  //       state: {
  //         reservation: form,
  //       },
  //     });
  //   };

  return (
    <div className="reservation-container">
      <div className="reservation-card">
        <h1>ステージ貸し切り予約申込</h1>

        <p className="reservation-description">
          以下の項目を入力してください。
          <br />
          <span className="required-mark">*</span>
          は必須項目です。
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!validate()) {
              return;
            }
            navigate("/reservations/confirm", {
              state: {
                reservation: form,
              },
            });
          }}
          noValidate
        >
          {/* 利用日 */}
          <div className="reservation-form-group">
            <label htmlFor="reservationDate">
              利用日 <span className="required-mark">*</span>
            </label>

            <input
              type="date"
              id="reservationDate"
              min={todayString}
              value={form.reservationDate}
              onChange={(e) => handleChange("reservationDate", e.target.value)}
              aria-invalid={!!errors.reservationDate}
            />

            {errors.reservationDate && (
              <p className="reservation-error">{errors.reservationDate}</p>
            )}
          </div>

          {/* 開始時刻 */}
          <div className="reservation-form-group">
            <label htmlFor="startTime">
              開始時刻 <span className="required-mark">*</span>
            </label>

            <input
              type="time"
              id="startTime"
              min="17:00"
              max="22:59"
              value={form.startTime}
              onChange={(e) => handleChange("startTime", e.target.value)}
              aria-invalid={!!errors.startTime}
            />

            {errors.startTime && (
              <p className="reservation-error">{errors.startTime}</p>
            )}
          </div>

          {/* 終了時刻 */}
          <div className="reservation-form-group">
            <label htmlFor="endTime">
              終了時刻 <span className="required-mark">*</span>
            </label>

            <input
              type="time"
              id="endTime"
              min="17:01"
              max="23:00"
              value={form.endTime}
              onChange={(e) => handleChange("endTime", e.target.value)}
              aria-invalid={!!errors.endTime}
            />

            {errors.endTime && (
              <p className="reservation-error">{errors.endTime}</p>
            )}
          </div>

          {/* イベント名 */}
          <div className="reservation-form-group">
            <label htmlFor="eventName">
              イベント名 <span className="required-mark">*</span>
            </label>

            <input
              type="text"
              id="eventName"
              maxLength={150}
              placeholder="イベント名を入力してください"
              value={form.eventName}
              onChange={(e) => handleChange("eventName", e.target.value)}
              aria-invalid={!!errors.eventName}
            />

            {errors.eventName && (
              <p className="reservation-error">{errors.eventName}</p>
            )}
          </div>

          {/* 代表者名 */}
          <div className="reservation-form-group">
            <label htmlFor="representativeName">
              代表者名 <span className="required-mark">*</span>
            </label>

            <input
              type="text"
              id="representativeName"
              maxLength={100}
              placeholder="代表者名を入力してください"
              value={form.representativeName}
              onChange={(e) =>
                handleChange("representativeName", e.target.value)
              }
              aria-invalid={!!errors.representativeName}
            />

            {errors.representativeName && (
              <p className="reservation-error">{errors.representativeName}</p>
            )}
          </div>

          {/* 連絡先 */}
          <div className="reservation-form-group">
            <label htmlFor="contactInfo">
              連絡先 <span className="required-mark">*</span>
            </label>

            <input
              type="text"
              id="contactInfo"
              maxLength={255}
              placeholder="電話番号またはメールアドレス"
              value={form.contactInfo}
              onChange={(e) => handleChange("contactInfo", e.target.value)}
              aria-invalid={!!errors.contactInfo}
            />

            {errors.contactInfo && (
              <p className="reservation-error">{errors.contactInfo}</p>
            )}
          </div>

          {/* 備考 */}
          <div className="reservation-form-group">
            <label htmlFor="note">備考（任意）</label>

            <textarea
              id="note"
              rows={4}
              placeholder="ご要望などがあれば入力してください"
              value={form.note}
              onChange={(e) => handleChange("note", e.target.value)}
            />
          </div>

          {/* ボタン */}
          <div className="reservation-button-area">
            <button
              type="button"
              className="reservation-back-button"
              onClick={() => navigate("/")}
            >
              戻る
            </button>

            <button type="submit" className="reservation-submit-button">
              入力内容を確認する
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
