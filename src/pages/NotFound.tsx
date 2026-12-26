import { Link } from 'react-router';

export function NotFound() {
  return (
    <main className="track">
      <h1>هذه المحطة غير موجودة</h1>
      <p>قد يكون الرابط قديمًا أو تغيّر اسم الدرس. <Link to="/">افتح خريطة المسارات</Link> واختر من هناك.</p>
    </main>
  );
}
