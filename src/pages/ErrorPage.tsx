import { useNavigate, useSearchParams } from "react-router-dom";
import "../css/ErrorPage.css";

export default function ErrorPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const status = Number(searchParams.get("status")) || 500;

  const errorMessages: Record<number, { title: string; message: string }> = {
    403: {
      title: "アクセス権限がありません",
      message: "このページを表示する権限がありません。",
    },
    404: {
      title: "ページが見つかりません",
      message: "お探しのページは存在しないか、移動した可能性があります。",
    },
    500: {
      title: "システムエラーが発生しました",
      message:
        "予期しないエラーが発生しました。時間をおいて再度お試しください。",
    },
  };

  const error = errorMessages[status] ?? errorMessages[500];

  return (
    <div className="error-page">
      <div className="error-container">
        <p className="error-code">{status}</p>

        <h1>{error.title}</h1>

        <p className="error-message">{error.message}</p>

        <div className="error-buttons">
          <button onClick={() => navigate(0)}>再試行</button>

          <button onClick={() => navigate("/")}>トップへ戻る</button>
        </div>
      </div>
    </div>
  );
}
