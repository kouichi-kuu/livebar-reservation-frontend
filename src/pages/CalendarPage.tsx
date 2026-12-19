import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";
import jaLocale from "@fullcalendar/core/locales/ja";
import AuthHeader from "../components/AuthHeader";
import { useNavigate } from "react-router-dom";

import { apiFetch } from "../utils/api";

type CalendarData = {
  name: string;
  startTime: string;
  endTime: string;
  status: "CONFIRMED" | "PENDING" | "REGULAR";
  date: string;
};

type SelectedEvent = {
  name: string;
  status: "CONFIRMED" | "PENDING" | "REGULAR";
  startTime: string;
  endTime: string;
  date: string;
};

export default function CalendarPage() {
  const [calendarData, setCalendarData] = useState<CalendarData[]>([]);
  const navigate = useNavigate();

  // カレンダーに表示する年月
  const [currentYear, setCurrentYear] = useState<number>(
    new Date().getFullYear(),
  );
  const [currentMonth, setCurrentMonth] = useState<number>(
    new Date().getMonth() + 1,
  );

  // クリックされたイベントの詳細情報
  const [selectedEvent, setSelectedEvent] = useState<SelectedEvent | null>(
    null,
  );

  // モーダルの表示状態
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 指定された年月の予約情報を取得
  const fetchCalendarData = async (year: number, month: number) => {
    try {
      const response = await apiFetch(
        `/api/calendar?year=${year}&month=${month}`,
        {
          method: "GET",
        },
      );

      if (!response.ok) {
        throw new Error("カレンダー情報の取得に失敗しました");
      }

      const data: CalendarData[] = await response.json();

      setCalendarData(data);
    } catch (error) {
      console.error(error);
    }
  };

  // 初回表示時に現在の年月のデータを取得
  // currentYear または currentMonth が変わったらAPIを呼ぶ
  useEffect(() => {
    fetchCalendarData(currentYear, currentMonth);
  }, [currentYear, currentMonth]);

  // 同じ日のデータから、
  // カレンダーに表示するデータを1件決定する
  const getDisplayData = (date: string): CalendarData | undefined => {
    const sameDateData = calendarData.filter((data) => data.date === date);

    // 本予約を最優先
    const confirmed = sameDateData.find((data) => data.status === "CONFIRMED");
    if (confirmed) {
      return confirmed;
    }

    // 本予約がなければ仮予約
    const pending = sameDateData.find((data) => data.status === "PENDING");
    if (pending) {
      return pending;
    }

    // 本予約・仮予約がなければ通常バンド
    const regular = sameDateData.find((data) => data.status === "REGULAR");
    return regular;
  };

  // データをFullCalendarに表示する形式に変換
  const events = calendarData
    .map((item) => item.date)
    .filter((date, index, self) => self.indexOf(date) === index)
    .map((date) => getDisplayData(date))
    .filter((data): data is CalendarData => data !== undefined)
    .map((item) => {
      let title = "";
      let backgroundColor = "";
      let borderColor = "";

      // ステータスによって表示内容と色を変更
      switch (item.status) {
        case "CONFIRMED":
          title = `${item.startTime}～${item.endTime} ${item.name}`;
          backgroundColor = "#2563EB";
          borderColor = "#1D4ED8";
          break;

        case "PENDING":
          title = `${item.startTime}～${item.endTime} 仮予約`;
          backgroundColor = "#D97706";
          borderColor = "#B45309";
          break;

        case "REGULAR":
          title = `${item.startTime}～${item.endTime} ${item.name}`;
          backgroundColor = "#64748B";
          borderColor = "#475569";
          break;
      }

      return {
        title: title,
        start: item.date,
        backgroundColor: backgroundColor,
        borderColor: borderColor,
        textColor: "#FFFFFF",
        extendedProps: {
          name: item.name,
          status: item.status,
          startTime: item.startTime,
          endTime: item.endTime,
          date: item.date,
        },
      };
    });

  // カレンダーの年月が変更されたとき
  const handleDatesSet = (arg: any) => {
    const date = arg.view.currentStart;
    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    // 年月が変わった場合だけ更新
    if (year !== currentYear || month !== currentMonth) {
      setCurrentYear(year);
      setCurrentMonth(month);
    }
  };

  // カレンダーのイベントがクリックされたとき
  const handleEventClick = (info: any) => {
    setSelectedEvent(info.event.extendedProps);
    setIsModalOpen(true);
  };

  return (
    <main className="calendar-page">
      <AuthHeader />

      <header className="page-header">
        <h1>LIVE BAR STAGE RENTAL</h1>
        <p>ステージ利用・出演スケジュール</p>
      </header>

      <section className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          initialDate={new Date()}
          locale={jaLocale}
          firstDay={0}
          height="auto"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "",
          }}
          buttonText={{
            today: "今月",
          }}
          datesSet={handleDatesSet}
          eventClick={handleEventClick}
          events={events}
          dateClick={(info) => {
            navigate("/reservations/new", {
              state: {
                selectedDate: info.dateStr,
              },
            });
          }}
        />
      </section>

      {/* 予約詳細モーダル */}
      {isModalOpen && selectedEvent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>予約詳細</h2>

            <div className="modal-detail">
              <p>
                <strong>予約ステータス：</strong>
                {selectedEvent.status === "CONFIRMED" && "本予約"}
                {selectedEvent.status === "PENDING" && "仮予約"}
                {selectedEvent.status === "REGULAR" && "通常バンド"}
              </p>

              {/* 仮予約の場合はバンド名を表示しない */}
              {selectedEvent.status !== "PENDING" && (
                <p>
                  <strong>バンド名：</strong>
                  {selectedEvent.name}
                </p>
              )}

              <p>
                <strong>利用日：</strong>
                {selectedEvent.date}
              </p>

              <p>
                <strong>利用時間：</strong>
                {selectedEvent.startTime}
                {" ～ "}
                {selectedEvent.endTime}
              </p>
            </div>

            <button
              className="modal-close-button"
              onClick={() => setIsModalOpen(false)}
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
