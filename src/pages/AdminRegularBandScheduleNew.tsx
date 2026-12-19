import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiFetch } from "../utils/api";

import "../css/AdminRegularBandScheduleNew.css";

export default function AdminRegularBandScheduleNew() {
  const navigate = useNavigate();

  // 入力フォーム
  const [bandName, setBandName] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("21:00");
  const [notes, setNotes] = useState("");

  // エラーメッセージ
  const [error, setError] = useState("");

  // 登録処理中
  const [submitting, setSubmitting] = useState(false);

  // 登録処理
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    // 入力チェック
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
      const response = await apiFetch("/api/admin/regular-band-schedules", {
        method: "POST",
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
      });

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          errorText || `登録に失敗しました。（${response.status}）`,
        );
      }

      // 登録成功後、一覧画面に戻る
      navigate("/admin/regular-band-schedules", {
        state: {
          message: "レギュラーバンド予定を登録しました。",
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-band-new-container">
      <h1 className="admin-band-new-title">レギュラーバンド予定登録</h1>

      {error && <div className="admin-band-new-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        {/* バンド名 */}
        <div className="admin-band-new-form-group">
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
        <div className="admin-band-new-form-group">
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
        <div className="admin-band-new-form-group">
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
        <div className="admin-band-new-form-group">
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
        <div className="admin-band-new-form-group">
          <label htmlFor="notes">備考</label>

          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            maxLength={500}
          />
        </div>

        {/* 登録ボタン */}
        <button
          type="submit"
          className="admin-band-new-submit-button"
          disabled={submitting}
        >
          {submitting ? "登録中..." : "登録する"}
        </button>

        {/* 戻るボタン */}
        <button
          type="button"
          className="admin-band-new-back-button"
          onClick={() => navigate("/admin/regular-band-schedules")}
        >
          一覧に戻る
        </button>
      </form>
    </div>
  );
}
