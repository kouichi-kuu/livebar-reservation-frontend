import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import CalendarPage from "./pages/CalendarPage";
import Login from "./pages/Login";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import ReservationPage from "./pages/ReservationPage";
import ReservationConfirm from "./pages/ReservationConfirm";
import ReservationComplete from "./pages/ReservationComplete";
import MyReservations from "./pages/MyReservations";
import ReservationDetail from "./pages/ReservationDetail";
import ReservationEdit from "./pages/ReservationEdit";
import AdminReservationList from "./pages/AdminReservationList";
import AdminReservationDetail from "./pages/AdminReservationDetail";
import AdminReservationEdit from "./pages/AdminReservationEdit";
import AdminRegularBandScheduleList from "./pages/AdminRegularBandScheduleList";
import AdminRegularBandScheduleNew from "./pages/AdminRegularBandScheduleNew";
import AdminRegularBandScheduleEdit from "./pages/AdminRegularBandScheduleEdit";
import AdminHome from "./pages/AdminHome";
import AdminUserList from "./pages/AdminUserList";
import ErrorPage from "./pages/ErrorPage";

import "./index.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* SCR-001 カレンダー画面 */}
          <Route path="/" element={<CalendarPage />} />

          {/* SCR-002 ログイン画面 */}
          <Route path="/login" element={<Login />} />

          {/* SCR-003 ユーザー登録画面 */}
          <Route path="/register" element={<RegisterPage />} />

          {/* ログイン必須画面 */}
          <Route element={<ProtectedRoute />}>
            {/* 動作確認用の予約画面 */}
            <Route path="/reservations/new" element={<ReservationPage />} />
            <Route
              path="/reservations/confirm"
              element={<ReservationConfirm />}
            />
            <Route
              path="/reservations/complete"
              element={<ReservationComplete />}
            />
            {/* 自分の予約一覧画面 */}
            <Route path="/my-reservations" element={<MyReservations />} />

            <Route path="/reservations/:id" element={<ReservationDetail />} />

            <Route
              path="/reservations/:id/edit"
              element={<ReservationEdit />}
            />
          </Route>
          {/* 管理者専用画面 */}
          <Route element={<ProtectedRoute requireAdmin />}>
            {/* 管理者トップ画面 */}
            <Route path="/admin" element={<AdminHome />} />
            {/* 管理者ユーザー一覧画面 */}
            <Route path="/admin/users" element={<AdminUserList />} />

            {/* 管理者予約一覧画面 */}
            <Route
              path="/admin/reservations"
              element={<AdminReservationList />}
            />

            {/* レギュラーバンド予定一覧画面 */}
            <Route
              path="/admin/regular-band-schedules"
              element={<AdminRegularBandScheduleList />}
            />

            {/* 管理者予約詳細画面 */}
            <Route
              path="/admin/reservations/:reservationId"
              element={<AdminReservationDetail />}
            />
            {/* 管理者編集画面 */}
            <Route
              path="/admin/reservations/:reservationId/edit"
              element={<AdminReservationEdit />}
            />
            {/* レギュラーバンド予定新規登録画面 */}
            <Route
              path="/admin/regular-band-schedules/new"
              element={<AdminRegularBandScheduleNew />}
            />
            {/* レギュラーバンド予定編集画面 */}
            <Route
              path="/admin/regular-band-schedules/:id/edit"
              element={<AdminRegularBandScheduleEdit />}
            />
          </Route>
          {/* SCR-017 共通エラー画面 */}
          <Route path="/error" element={<ErrorPage />} />

          {/* 存在しないURLは404画面へ */}
          <Route
            path="*"
            element={<Navigate to="/error?status=404" replace />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
