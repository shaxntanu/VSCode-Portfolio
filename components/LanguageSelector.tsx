import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { getLanguage, supportedLanguages, type Locale } from '@/lib/i18n/locales';
import { useLanguage } from '@/contexts/LanguageContext';
import styles from '@/styles/LanguageSelector.module.css';

interface LanguageSelectorProps {
  variant: 'home' | 'status';
}

const LanguageSelector = ({ variant }: LanguageSelectorProps) => {
  const { locale, t, changeLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => supportedLanguages.findIndex((language) => language.locale === locale));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const currentLanguage = getLanguage(locale);

  useEffect(() => {
    setActiveIndex(supportedLanguages.findIndex((language) => language.locale === locale));
  }, [locale]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer);
  }, [open]);

  const focusItem = (index: number) => {
    const nextIndex = (index + supportedLanguages.length) % supportedLanguages.length;
    setActiveIndex(nextIndex);
    itemRefs.current[nextIndex]?.focus();
  };

  const openMenu = (focusCurrent = false) => {
    const currentIndex = supportedLanguages.findIndex((language) => language.locale === locale);
    setActiveIndex(currentIndex);
    setOpen(true);
    if (focusCurrent) requestAnimationFrame(() => itemRefs.current[currentIndex]?.focus());
  };

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(true);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(activeIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(activeIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem(supportedLanguages.length - 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const selectLocale = async (nextLocale: Locale) => {
    setOpen(false);
    await changeLanguage(nextLocale);
    triggerRef.current?.focus();
  };

  return (
    <div className={`${styles.root} ${styles[variant]}`} ref={rootRef}>
      <button
        className={styles.trigger}
        type="button"
        ref={triggerRef}
        aria-label={`${t('language.change')} (${currentLanguage.nativeName})`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        title={t('language.change')}
        onClick={() => open ? setOpen(false) : openMenu()}
        onKeyDown={onTriggerKeyDown}
      >
        <Globe2 aria-hidden="true" className={styles.globe} />
        <span className={styles.languageName}>{currentLanguage.nativeName}</span>
        {variant === 'status' && <span className={styles.localeCode}>({currentLanguage.code})</span>}
        <ChevronDown aria-hidden="true" className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`} />
      </button>

      {open && (
        <div
          className={styles.menu}
          id={menuId}
          role="menu"
          aria-label={t('language.selectTitle')}
          onKeyDown={onMenuKeyDown}
        >
          <div className={styles.menuTitle}>{t('language.selectTitle')}</div>
          {supportedLanguages.map((language, index) => (
            <button
              className={`${styles.option} ${language.locale === locale ? styles.selected : ''}`}
              type="button"
              role="menuitemradio"
              aria-checked={language.locale === locale}
              key={language.locale}
              ref={(element) => { itemRefs.current[index] = element; }}
              tabIndex={activeIndex === index ? 0 : -1}
              onFocus={() => setActiveIndex(index)}
              onClick={() => void selectLocale(language.locale)}
            >
              <span className={styles.optionCode}>{language.code}</span>
              <span className={styles.optionName}>{language.nativeName}</span>
              {language.locale === locale && <Check aria-hidden="true" className={styles.check} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
