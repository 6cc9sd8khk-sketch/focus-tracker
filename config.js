// Подключение к Supabase. Публичный ключ (anon) можно хранить в открытом коде:
// без пароля по нему ничего не прочитать — доступ закрыт правилами Row Level Security.
export const CONFIG = {
  supabaseUrl: 'https://zjflsliwwfitlrciodql.supabase.co',
  supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpqZmxzbGl3d2ZpdGxyY2lvZHFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3MjE2MzEsImV4cCI6MjExMzI5NzYzMX0.zs4FCzjzS8MF73ktF9WGpRA5gL3rxu-GQ0Z7pCOpBjg',
  // Служебный логин единственного пользователя: на экране входа нужен только пароль.
  loginEmail: 'owner@focus-tracker.app',
};
