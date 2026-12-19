import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../utils/api";
import "../css/ReservationEdit.css";

// 予約情報の型定義
type ReservationEditData = {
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

// 編集フォームの型定義
type ReservationFormData = {
  reservationDate: string;
  startTime: string;
  endTime: string;
  eventName: string;
  representativeName: string;
  contactInfo: string;
  note: string;
};

function ReservationEdit() {
  // URLから予約IDを取得
  const { id } = useParams<{ id: string }>();

  // 画面遷移
  const navigate = useNavigate();

  // 編集フォーム
  const [formData, setFormData] = useState<ReservationFormData>({
    reservationDate: "",
    startTime: "",
    endTime: "",
    eventName: "",
    representativeName: "",
    contactInfo: "",
    note: "",
  });

  // 読み込み状態
  const [loading, setLoading] = useState(true);

  // 画面を開いたときの取得エラー用エラーメッセージ
  const [error, setError] = useState("");

  // 更新処理中の状態
  const [submitting, setSubmitting] = useState(false);

  //フォーム送信時のエラー用;
  const [submitError, setSubmitError] = useState("");

  // 予約情報取得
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

        const data: ReservationEditData = await response.json();

        // 仮予約以外は編集不可
        if (data.status !== "PENDING") {
          setError("仮予約以外の予約は編集できません。");
          return;
        }

        // 取得した予約情報をフォームに設定
        setFormData({
          reservationDate: data.reservationDate,
          startTime: data.startTime.substring(0, 5),
          endTime: data.endTime.substring(0, 5),
          eventName: data.eventName,
          representativeName: data.representativeName,
          contactInfo: data.contactInfo,
          note: data.note ?? "",
        });
      } catch (err) {
        console.error(err);

        setError("予約情報の取得に失敗しました。");
      } finally {
        setLoading(false);
      }
    };

    fetchReservation();
  }, [id]);

  // 入力値変更処理
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 予約更新処理
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 二重送信を防止
    if (submitting) {
      return;
    }

    // 開始時間と終了時間の確認
    if (formData.endTime <= formData.startTime) {
      setSubmitError("終了時間は開始時間より後にしてください。");
      return;
    }

    // 更新処理開始
    setSubmitting(true);

    // 前回のエラー表示をクリア
    setSubmitError("");

    try {
      const response = await apiFetch(`/api/reservations/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reservationDate: formData.reservationDate,
          startTime: `${formData.startTime}:00`,
          endTime: `${formData.endTime}:00`,
          eventName: formData.eventName,
          representativeName: formData.representativeName,
          contactInfo: formData.contactInfo,
          note: formData.note,
        }),
      });

      // 未ログイン
      if (response.status === 401) {
        setSubmitError("ログインしてください。");
        return;
      }

      // 予約が存在しない、または他人の予約
      if (response.status === 404) {
        setSubmitError("予約情報が見つかりません。");
        return;
      }

      // 予約日が重複
      if (response.status === 409) {
        setSubmitError(
          "この日はすでに予約が入っています。別の日を指定してください。",
        );
        return;
      }

      // その他のエラー
      if (!response.ok) {
        let message = "予約の更新に失敗しました。";

        try {
          const errorData = await response.json();

          if (errorData.message) {
            message = errorData.message;
          }
        } catch {
          // JSON以外のエラー応答の場合は初期メッセージを使用
        }

        setSubmitError(message);
        return;
      }

      // 更新成功
      alert("予約内容を更新しました。");

      // 予約詳細画面へ戻る
      navigate(`/reservations/${id}`);
    } catch (err) {
      console.error(err);

      setSubmitError("サーバーとの通信に失敗しました。");
    } finally {
      setSubmitting(false);
    }
  };

  // 読み込み中
  if (loading) {
    return (
      <div className="reservation-edit">
        <p>予約情報を読み込んでいます...</p>
      </div>
    );
  }

  // エラー表示
  if (error) {
    return (
      <div className="reservation-edit">
        <h2>予約編集</h2>

        <p className="edit-error-message">{error}</p>

        <button type="button" onClick={() => navigate("/my-reservations")}>
          予約一覧へ戻る
        </button>
      </div>
    );
  }

  return (
    <div className="reservation-edit">
      <h2>予約編集</h2>

      <p className="edit-description">仮予約の内容を変更できます。</p>

      <form className="reservation-edit-form" onSubmit={handleSubmit}>
        {submitError && <p className="edit-error-message">{submitError}</p>}
        {/* 予約ID */}
        <div className="edit-form-group">
          <label>予約ID</label>
          <input type="text" value={id} disabled />
        </div>

        {/* 予約日 */}
        <div className="edit-form-group">
          <label htmlFor="reservationDate">
            予約日 <span>*</span>
          </label>

          <input
            type="date"
            id="reservationDate"
            name="reservationDate"
            value={formData.reservationDate}
            onChange={handleChange}
            required
          />
        </div>

        {/* 開始時間 */}
        <div className="edit-form-group">
          <label htmlFor="startTime">
            開始時間 <span>*</span>
          </label>

          <input
            type="time"
            id="startTime"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            required
          />
        </div>

        {/* 終了時間 */}
        <div className="edit-form-group">
          <label htmlFor="endTime">
            終了時間 <span>*</span>
          </label>

          <input
            type="time"
            id="endTime"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            required
          />
        </div>

        {/* イベント名 */}
        <div className="edit-form-group">
          <label htmlFor="eventName">
            イベント名 <span>*</span>
          </label>

          <input
            type="text"
            id="eventName"
            name="eventName"
            value={formData.eventName}
            onChange={handleChange}
            required
            maxLength={100}
          />
        </div>

        {/* 代表者名 */}
        <div className="edit-form-group">
          <label htmlFor="representativeName">
            代表者名 <span>*</span>
          </label>

          <input
            type="text"
            id="representativeName"
            name="representativeName"
            value={formData.representativeName}
            onChange={handleChange}
            required
            maxLength={50}
          />
        </div>

        {/* 連絡先 */}
        <div className="edit-form-group">
          <label htmlFor="contactInfo">
            連絡先 <span>*</span>
          </label>

          <input
            type="text"
            id="contactInfo"
            name="contactInfo"
            value={formData.contactInfo}
            onChange={handleChange}
            required
            maxLength={255}
          />
        </div>

        {/* 備考 */}
        <div className="edit-form-group">
          <label htmlFor="note">備考</label>

          <textarea
            id="note"
            name="note"
            value={formData.note}
            onChange={handleChange}
            rows={4}
            maxLength={1000}
          />
        </div>

        {/* ボタン */}
        <div className="edit-buttons">
          <button
            type="submit"
            className="edit-submit-button"
            disabled={submitting}
          >
            {submitting ? "更新中..." : "予約内容を更新"}
          </button>

          <button
            type="button"
            className="edit-back-button"
            onClick={() => navigate(`/reservations/${id}`)}
          >
            詳細画面へ戻る
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReservationEdit;
