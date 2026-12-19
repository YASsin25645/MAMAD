interface LocalCapacitorConfig {
  appId: string;
  appName: string;
  webDir: string;
  server?: {
    androidScheme?: 'https' | 'http';
    url?: string;
  };
  android?: {
    allowMixedContent?: boolean;
    backgroundColor?: string;
  };
}

const config: LocalCapacitorConfig = {
  appId: 'com.midad.aihub',
  appName: 'مداد',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // لتشغيل التطبيق المتصل بخادمك مباشرة، أزل التعليق وأدخل رابط الخادم:
    // url: 'https://your-deployed-app-url.example.com',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#0F766E',
  },
};

export default config;
