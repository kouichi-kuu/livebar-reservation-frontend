import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../utils/api";

import "../css/AdminRegularBandScheduleEdit.css";

type RegularBandSchedule = {
  id: number;
  bandName: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  notes: string | null;
};

export default function AdminRegularBandScheduleEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  // 入力フォーム
  const [bandName, setBandName] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [notes, setNotes] = useState("");

  // 状態管理
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 一覧画面へ戻る
  const backToList = () => {
    navigate("/admin/regular-band-schedules");
  };

  // 編集対象の予定を取得
  useEffect(() => {
    let isMounted = true;

    const fetchSchedule = async () => {
      if (!id || !/^\d+$/.test(id)) {
        setError("予定IDが正しくありません。");
        setLoading(false);
        return;
      }

      try {
        const response = await apiFetch(
          `/api/admin/regular-band-schedules/${id}`,
          {
            method: "GET",
          },
        );

        if (!response.ok) {
          throw new Error(
            `予定情報の取得に失敗しました。（${response.status}）`,
          );
        }

        const data: RegularBandSchedule = await response.json();

        if (isMounted) {
          setBandName(data.bandName);
          setScheduleDate(data.scheduleDate);
          setStartTime(data.startTime?.slice(0, 5));
          setEndTime(data.endTime?.slice(0, 5));
          setNotes(data.notes ?? "");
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

    fetchSchedule();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // 更新処理
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!id || !/^\d+$/.test(id)) {
      setError("予定IDが正しくありません。");
      return;
    }

    if (!bandName.trim()) {
      setError("バンド名を入力してください。");
      return;
    }

    if (!scheduleDate) {
      setError("出演日を選択してください。");
      return;
    }

    if (startTime >= endTime) {
      setError("終了時間は開始時間より後に設定してください。");
      return;
    }

    setSubmitting(true);

    try {
      const response = await apiFetch(
        `/api/admin/regular-band-schedules/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bandName: bandName.trim(),
            scheduleDate,
            startTime,
            endTime,
            notes: notes.trim() || null,
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          errorText || `予定の更新に失敗しました。（${response.status}）`,
        );
      }

      navigate("/admin/regular-band-schedules", {
        state: {
          message: "レギュラーバンド予定を更新しました。",
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました。");
    } finally {
      setSubmitting(false);
    }
  };

  // 読み込み中
  if (loading) {
    return (
      <div className="admin-band-edit-container">
        <p>予定情報を読み込んでいます...</p>
      </div>
    );
  }

  // 取得エラー
  if (error && !bandName) {
    return (
      <div className="admin-band-edit-container">
        <p className="admin-band-edit-error">{error}</p>

        <button type="button" onClick={backToList}>
          一覧に戻る
        </button>
      </div>
    );
  }

  return (
    <div className="admin-band-edit-container">
      <h1 className="admin-band-edit-title">レギュラーバンド予定編集</h1>

      {error && <div className="admin-band-edit-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        {/* バンド名 */}
        <div className="admin-band-edit-form-group">
          <label htmlFor="bandName">
            バンド名 <span className="required">必須</span>
          </label>

          <input
            id="bandName"
            type="text"
            value={bandName}
            onChange={(e) => setBandName(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        {/* 出演日 */}
        <div className="admin-band-edit-form-group">
          <label htmlFor="scheduleDate">
            出演日 <span className="required">必須</span>
          </label>

          <input
            id="scheduleDate"
            type="date"
            value={scheduleDate}
            onChange={(e) => setScheduleDate(e.target.value)}
            required
          />
        </div>

        {/* 開始時間 */}
        <div className="admin-band-edit-form-group">
          <label htmlFor="startTime">
            開始時間 <span className="required">必須</span>
          </label>

          <input
            id="startTime"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </div>

        {/* 終了時間 */}
        <div className="admin-band-edit-form-group">
          <label htmlFor="endTime">
            終了時間 <span className="required">必須</span>
          </label>

          <input
            id="endTime"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
        </div>

        {/* 備考 */}
        <div className="admin-band-edit-form-group">
          <label htmlFor="notes">備考</label>

          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            maxLength={500}
          />
        </div>

        {/* 更新ボタン */}
        <button
          type="submit"
          className="admin-band-edit-submit-button"
          disabled={submitting}
        >
          {submitting ? "更新中..." : "更新する"}
        </button>

        {/* 戻るボタン */}
        <button
          type="button"
          className="admin-band-edit-back-button"
          onClick={backToList}
        >
          一覧に戻る
        </button>
      </form>
    </div>
  );
}
