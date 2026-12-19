import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../utils/api";

import "../css/AdminReservationEdit.css";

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
};

// 編集フォームの型定義
type ReservationForm = {
  reservationDate: string;
  startTime: string;
  endTime: string;
  eventName: string;
  representativeName: string;
  contactInfo: string;
  note: string;
};

function AdminReservationEdit() {
  const { reservationId } = useParams<{ reservationId: string }>();
  const navigate = useNavigate();

  const [form, setForm] = useState<ReservationForm>({
    reservationDate: "",
    startTime: "",
    endTime: "",
    eventName: "",
    representativeName: "",
    contactInfo: "",
    note: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // 予約情報を取得
  useEffect(() => {
    let isMounted = true;

    const fetchReservation = async () => {
      try {
        const response = await apiFetch(
          `/api/admin/reservations/${reservationId}`,
          {
            method: "GET",
          },
        );

        if (!response.ok) {
          throw new Error("予約情報の取得に失敗しました。");
        }

        const data: Reservation = await response.json();

        if (isMounted) {
          setForm({
            reservationDate: data.reservationDate,
            startTime: data.startTime.substring(0, 5),
            endTime: data.endTime.substring(0, 5),
            eventName: data.eventName,
            representativeName: data.representativeName,
            contactInfo: data.contactInfo,
            note: data.note ?? "",
          });
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "予約情報の取得に失敗しました。",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (reservationId) {
      fetchReservation();
    } else {
      setErrorMessage("予約IDが指定されていません。");
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [reservationId]);

  // 入力値の変更
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 予約情報を更新
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!reservationId) {
      setErrorMessage("予約IDが指定されていません。");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      const response = await apiFetch(
        `/api/admin/reservations/${reservationId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            startTime: `${form.startTime}:00`,
            endTime: `${form.endTime}:00`,
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "予約情報の更新に失敗しました。");
      }

      alert("予約情報を更新しました。");

      // 更新後は予約詳細画面へ戻る
      navigate(`/admin/reservations/${reservationId}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "予約情報の更新に失敗しました。",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <p>予約情報を読み込んでいます...</p>;
  }

  return (
    <div className="admin-reservation-edit">
      <h2>予約情報編集</h2>

      {errorMessage && <p className="admin-edit-error">{errorMessage}</p>}

      <form onSubmit={handleSubmit}>
        <div className="admin-edit-form-group">
          <label htmlFor="reservationDate">予約日</label>
          <input
            id="reservationDate"
            type="date"
            name="reservationDate"
            value={form.reservationDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-edit-form-group">
          <label htmlFor="startTime">開始時刻</label>
          <input
            id="startTime"
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-edit-form-group">
          <label htmlFor="endTime">終了時刻</label>
          <input
            id="endTime"
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-edit-form-group">
          <label htmlFor="eventName">イベント名</label>
          <input
            id="eventName"
            type="text"
            name="eventName"
            value={form.eventName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-edit-form-group">
          <label htmlFor="representativeName">代表者名</label>
          <input
            id="representativeName"
            type="text"
            name="representativeName"
            value={form.representativeName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-edit-form-group">
          <label htmlFor="contactInfo">連絡先</label>
          <input
            id="contactInfo"
            type="text"
            name="contactInfo"
            value={form.contactInfo}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-edit-form-group">
          <label htmlFor="note">備考</label>
          <textarea
            id="note"
            name="note"
            value={form.note}
            onChange={handleChange}
            rows={4}
          />
        </div>

        <div className="admin-edit-buttons">
          <button type="submit" disabled={isSaving}>
            {isSaving ? "更新中..." : "更新する"}
          </button>

          <button
            type="button"
            onClick={() => navigate(`/admin/reservations/${reservationId}`)}
            disabled={isSaving}
          >
            キャンセル
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminReservationEdit;
