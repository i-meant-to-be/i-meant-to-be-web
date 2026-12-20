import clsx from 'clsx';
import { APP_LOCALES, type AppLocale } from '../../../apps';

interface LocaleToggleProps {
  selected: AppLocale;
  onSelect: (locale: AppLocale) => void;
}

const LOCALE_LABELS: Record<AppLocale, string> = {
  ko: '한국어',
  en: 'English',
};

const BASE_BUTTON_CLASS_NAME =
  'border-2 border-indigo px-3 py-1 text-xs transition-all md:px-4 md:py-1.5 md:text-sm';
const SELECTED_CLASS_NAME = 'bg-indigo text-cream hover:bg-indigo-enhanced';
const UNSELECTED_CLASS_NAME = 'bg-transparent text-indigo hover:bg-indigo/10';

export default function LocaleToggle(props: LocaleToggleProps) {
  const { selected, onSelect } = props;

  const handleLocaleClick = (locale: AppLocale) => () => onSelect(locale);

  return (
    <div
      role="group"
      aria-label="Language"
      className="flex flex-row gap-2 md:gap-3"
    >
      {APP_LOCALES.map((locale) => {
        const isSelected = selected === locale;
        const buttonClassName = clsx(
          BASE_BUTTON_CLASS_NAME,
          isSelected ? SELECTED_CLASS_NAME : UNSELECTED_CLASS_NAME,
        );

        return (
          <button
            key={locale}
            type="button"
            aria-pressed={isSelected}
            onClick={handleLocaleClick(locale)}
            className={buttonClassName}
          >
            {LOCALE_LABELS[locale]}
          </button>
        );
      })}
    </div>
  );
}
