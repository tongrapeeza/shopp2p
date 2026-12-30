import { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { useAdminData } from '../admin/AdminDataContext';
import { useI18n } from '../i18n';

export default function AnnouncementBar() {
  const { settings } = useAdminData();
  const { lang } = useI18n();
  const text = (lang === 'th' ? settings.announcementTh : settings.announcementEn).trim();
  const [closedKey, setClosedKey] = useState<string>('');

  useEffect(() => {
    try {
      setClosedKey(sessionStorage.getItem('shopp2p_announcement_closed') || '');
    } catch {
      setClosedKey('');
    }
  }, []);

  if (!text || closedKey === text) return null;

  const close = () => {
    setClosedKey(text);
    try {
      sessionStorage.setItem('shopp2p_announcement_closed', text);
    } catch {
      // ignore
    }
  };

  return (
    <div className="announcement-bar" role="status">
      <div className="container announcement-bar__inner">
        <Megaphone size={15} />
        <span>{text}</span>
        <button type="button" onClick={close} aria-label={lang === 'th' ? 'ปิดประกาศ' : 'Dismiss announcement'}>
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
