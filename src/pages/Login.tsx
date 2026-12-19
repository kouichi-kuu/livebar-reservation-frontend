import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";
import "../css/Login.css";

type LoginResponse = {
  message: string;
  name: string;
  email: string;
  role: string;
};

// 画面遷移時に受け取る情報の型
type LocationState = {
  message?: string;
};

export default function Login() {
  // メールアドレス
  const [email, setEmail] = useState("");
  // パスワード
  const [password, setPassword] = useState("");
  // エラーメッセージ
  const [errorMessage, setErrorMessage] = useState("");
  // 登録成功メッセージ
  const [successMessage, setSuccessMessage] = useState("");
  //API通信中かどうか
  const [isLoading, setIsLoading] = useState(false);

  // ========================================
  // 認証情報・画面遷移
  // ========================================

  //React Routerで画面遷移する
  const navigate = useNavigate();

  // 現在の画面遷移情報を取得
  const location = useLocation();

  // AuthContextからログイン情報を取得
  const { user, isLoading: isAuthLoading, checkAuth } = useAuth();

  // ========================================
  // 登録成功メッセージの取得
  // ========================================
  useEffect(() => {
    // RegisterPageから渡されたメッセージを取得
    const state = location.state as LocationState | null;
    if (state?.message) {
      // 登録成功メッセージをStateに保存
      setSuccessMessage(state.message);
      // 画面遷移情報をクリア
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.state, location.pathname, navigate]);

  // ========================================
  // ログイン済みの場合の画面遷移
  // ========================================
  useEffect(() => {
    if (!isAuthLoading && user) {
      navigate("/", { replace: true });
    }
  }, [user, isAuthLoading, navigate]);

  // ========================================
  // ログインボタン押下時の処理
  // ========================================
  const handleLogin = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    //ブラウザが標準で行うページ再読み込みを防止
    e.preventDefault();
    // エラーメッセージを初期化
    setErrorMessage("");

    // ========================================
    // 入力チェック
    // ========================================

    // メールアドレスの未入力チェック
    if (email.trim() === "") {
      setErrorMessage("メールアドレスを入力してください。");
      return;
    }
    // メールアドレスの形式チェック
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMessage("正しいメールアドレスを入力してください。");
      return;
    }

    // パスワードの未入力チェック
    if (password === "") {
      setErrorMessage("パスワードを入力してください。");
      return;
    }
    // パスワードの文字数チェック
    if (password.length < 8) {
      setErrorMessage("パスワードは8文字以上で入力してください。");
      return;
    }

    // 入力チェック成功
    console.log("入力チェック成功");

    // ログイン処理開始
    setIsLoading(true);

    try {
      // ① ログインAPIを実行（共通API通信処理）
      const response = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });
      const data = await response.json();
      // ログイン失敗
      if (!response.ok) {
        setErrorMessage(
          data.message || "メールアドレスまたはパスワードが正しくありません。",
        );
        return;
      }
      const loginData: LoginResponse = data;
      console.log("ログイン成功", loginData);

      // ② AuthContextにログイン状態を反映
      await checkAuth();
      console.log("AuthContextへのログイン状態反映完了");

      // ③ カレンダー画面へ遷移
      // checkAuth()によってuserが更新されると、
      // 上部のuseEffectが自動的にカレンダー画面へ遷移する
    } catch (error) {
      console.error("ログインエラー", error);
      setErrorMessage("サーバーとの通信に失敗しました");
    } finally {
      // API通信終了
      setIsLoading(false);
    }
  };

  // ========================================
  // 認証状態確認中の表示
  // ========================================
  if (isAuthLoading) {
    return <p>認証状態を確認中...</p>;
  }

  // ========================================
  // ログイン済みの場合の表示
  // ========================================
  if (user) {
    return <p>カレンダー画面へ移動しています...</p>;
  }

  // ========================================
  // ログイン画面
  // ========================================
  return (
    <div className="login-container">
      <h1>ログイン</h1>

      <div className="login-form">
        <form onSubmit={handleLogin}>
          {/* 登録成功メッセージ */}
          {successMessage && (
            <p role="status" className="success-message">
              {successMessage}
            </p>
          )}
          {/* メールアドレス */}
          <div className="form-group">
            <label htmlFor="email">メールアドレス</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="メールアドレスを入力"
              autoComplete="email"
              required
            />
          </div>

          {/* パスワード */}
          <div className="form-group">
            <label>パスワード</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="パスワードを入力"
              autoComplete="current-password"
              required
            />
          </div>

          {/* エラーメッセージ */}
          {errorMessage && <p className="error-message">{errorMessage}</p>}

          {/* ログインボタン */}
          <button type="submit" disabled={isLoading}>
            {isLoading ? "ログイン中..." : "ログイン"}
          </button>
        </form>
      </div>
      {/* 新規登録画面へのリンク */}
      <div className="register-link">
        <p>まだ会員登録がお済みでない方</p>
        <Link to="/register">新規会員登録はこちら</Link>
      </div>
    </div>
  );
}
