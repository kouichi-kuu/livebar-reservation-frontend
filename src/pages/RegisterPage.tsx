import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";

import "../css/Register.css";

// 入力エラーの型定義
type FormErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

// APIレスポンスの型定義
type RegisterResponse = {
  message: string;
};

export default function RegisterPage() {
  // 画面遷移
  const navigate = useNavigate();
  // 二重送信防止用
  const submittingRef = useRef(false);
  // 氏名
  const [name, setName] = useState("");
  // メールアドレス
  const [email, setEmail] = useState("");
  // パスワード
  const [password, setPassword] = useState("");
  // 確認用パスワード
  const [confirmPassword, setConfirmPassword] = useState("");

  // 入力エラー
  const [errors, setErrors] = useState<FormErrors>({});
  // API通信中の状態
  const [isSubmitting, setIsSubmitting] = useState(false);
  // APIから返されたメッセージ
  const [message, setMessage] = useState("");

  // 入力チェック処理
  const handleSubmit: React.ComponentProps<"form">["onSubmit"] = async (e) => {
    // フォーム送信による画面リロードを防止
    e.preventDefault();
    // 二重送信を防止
    if (submittingRef.current) {
      return;
    }
    // エラー情報を初期化
    const newErrors: FormErrors = {};
    // メールアドレスの前後の空白を除去
    const trimmedEmail = email.trim();

    // 氏名の未入力チェック
    if (!name.trim()) {
      newErrors.name = "氏名を入力してください。";
    } else if (name.trim().length > 100) {
      newErrors.name = "氏名は100文字以内で入力してください。";
    }

    // メールアドレスの未入力チェック
    if (!trimmedEmail) {
      newErrors.email = "メールアドレスを入力してください。";
    }
    // メールアドレスの形式チェック
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = "正しいメールアドレスを入力してください。";
    }

    // パスワードの未入力チェック
    if (!password) {
      newErrors.password = "パスワードを入力してください。";
    } else if (password.length < 8 || password.length > 20) {
      newErrors.password =
        "パスワードは8文字以上20文字以内で入力してください。";
    } else if (!/^[a-zA-Z0-9]+$/.test(password)) {
      newErrors.password = "パスワードは半角英数字で入力してください。";
    }

    // 確認用パスワードの未入力チェック
    if (!confirmPassword) {
      newErrors.confirmPassword = "確認用パスワードを入力してください。";
    }
    // パスワードの一致チェック
    else if (password !== confirmPassword) {
      newErrors.confirmPassword = "パスワードが一致しません。";
    }

    // エラー情報をStateに反映
    setErrors(newErrors);

    // 前回のメッセージを初期化
    setMessage("");

    // エラーがある場合は処理終了
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      // API通信中にする
      submittingRef.current = true;
      setIsSubmitting(true);

      // Spring Bootのユーザー登録APIを呼び出す
      // CSRFトークンはapiFetchが自動送信する
      const response = await apiFetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          password: password,
          confirmPassword: confirmPassword,
        }),
      });
      // APIから返されたJSONを取得
      const data = (await response.json()) as RegisterResponse;
      // 登録失敗の場合
      if (!response.ok) {
        setMessage(data.message || "ユーザー登録に失敗しました。");
        return;
      }
      // 登録成功の場合
      // ログイン画面へ遷移する
      navigate("/login", {
        state: {
          message: data.message || "ユーザー登録が完了しました。",
        },
      });
    } catch (error) {
      // 通信エラー
      console.error("ユーザー登録エラー:", error);
      setMessage("サーバーとの通信に失敗しました。");
    } finally {
      // API通信終了
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h1>新規ユーザー登録</h1>
        <p>アカウント情報を入力してください。</p>
        <form onSubmit={handleSubmit} noValidate>
          {/* 氏名 */}
          <div className="register-form-group">
            <label htmlFor="name">氏名</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="氏名を入力してください"
              autoComplete="name"
              aria-invalid={!!errors.name}
            />
            {errors.name && <p className="register-error">{errors.name}</p>}
          </div>
          {/* メールアドレス */}
          <div className="register-form-group">
            <label htmlFor="email">メールアドレス</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@example.com"
              autoComplete="email"
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="register-error">{errors.email}</p>}
          </div>
          {/* パスワード */}
          <div className="register-form-group">
            <label htmlFor="password">パスワード</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="パスワードを入力してください"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
            />
            {errors.password && (
              <p className="register-error">{errors.password}</p>
            )}
          </div>
          {/* 確認用パスワード */}
          <div className="register-form-group">
            <label htmlFor="confirmPassword">パスワード（確認）</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="もう一度入力してください"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
            />
            {errors.confirmPassword && (
              <p className="register-error">{errors.confirmPassword}</p>
            )}
          </div>
          {/* APIレスポンスメッセージ */}
          {message && <p role="alert">{message}</p>}

          {/* 登録ボタン */}
          <button
            type="submit"
            className="register-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "登録中..." : "登録する"}
          </button>
        </form>
        {/* ログイン画面へのリンク */}
        <div className="register-login-link">
          既にアカウントをお持ちの方は
          <Link to="/login">ログイン</Link>
        </div>
      </div>
    </div>
  );
}
