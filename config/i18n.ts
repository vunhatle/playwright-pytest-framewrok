export interface LanguageStrings {
  [key: string]: string;
}

export interface Translations {
  [language: string]: LanguageStrings;
}

const translations: Translations = {
  en: {
    // Google Search
    searchInput: 'textarea[aria-label="Search"]',
    searchButton: 'button[aria-label="Google Search"]',
    results: 'div.g',
    
    // Common
    errorMessage: 'Error occurred',
    success: 'Success',
    loading: 'Loading',
    submit: 'Submit',
    cancel: 'Cancel',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    
    // Login
    emailLabel: 'Email',
    passwordLabel: 'Password',
    loginButton: 'Login',
    logoutButton: 'Logout',
    
    // Messages
    welcomeMessage: 'Welcome to the application',
    invalidCredentials: 'Invalid credentials',
    sessionExpired: 'Your session has expired',
  },
  
  vi: {
    // Google Search
    searchInput: 'textarea[aria-label="Tìm kiếm"]',
    searchButton: 'button[aria-label="Tìm kiếm trên Google"]',
    results: 'div.g',
    
    // Common
    errorMessage: 'Đã xảy ra lỗi',
    success: 'Thành công',
    loading: 'Đang tải',
    submit: 'Gửi',
    cancel: 'Hủy',
    close: 'Đóng',
    back: 'Quay lại',
    next: 'Tiếp theo',
    
    // Login
    emailLabel: 'Email',
    passwordLabel: 'Mật khẩu',
    loginButton: 'Đăng nhập',
    logoutButton: 'Đăng xuất',
    
    // Messages
    welcomeMessage: 'Chào mừng đến với ứng dụng',
    invalidCredentials: 'Thông tin đăng nhập không hợp lệ',
    sessionExpired: 'Phiên của bạn đã hết hạn',
  },
  
  ja: {
    // Google Search
    searchInput: 'textarea[aria-label="検索"]',
    searchButton: 'button[aria-label="Google 検索"]',
    results: 'div.g',
    
    // Common
    errorMessage: 'エラーが発生しました',
    success: '成功',
    loading: '読み込み中',
    submit: '送信',
    cancel: 'キャンセル',
    close: '閉じる',
    back: '戻る',
    next: '次へ',
    
    // Login
    emailLabel: 'メール',
    passwordLabel: 'パスワード',
    loginButton: 'ログイン',
    logoutButton: 'ログアウト',
    
    // Messages
    welcomeMessage: 'アプリケーションへようこそ',
    invalidCredentials: '認証情報が無効です',
    sessionExpired: 'セッションの有効期限が切れました',
  },
};

export class I18n {
  private static language: string = 'en';

  static setLanguage(lang: string): void {
    if (!translations[lang]) {
      console.warn(`Language "${lang}" not found. Using default "en"`);
      this.language = 'en';
    } else {
      this.language = lang;
    }
  }

  static getLanguage(): string {
    return this.language;
  }

  static t(key: string): string {
    const currentTranslations = translations[this.language];
    if (!currentTranslations) {
      return key;
    }
    return currentTranslations[key] || key;
  }

  static getSupportedLanguages(): string[] {
    return Object.keys(translations);
  }
}

export default I18n;
