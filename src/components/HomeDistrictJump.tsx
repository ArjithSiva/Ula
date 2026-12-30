import { useEffect, useState } from 'preact/hooks';
import SearchableSelect, { type SearchableOption } from './SearchableSelect';
import { getUiLang, subscribeUiLang, t, type UiLang } from '@/lib/i18n';

interface Props {
  options: SearchableOption[];
  placeholder?: string;
}

export default function HomeDistrictJump({ options, placeholder }: Props) {
  const [selected, setSelected] = useState<string>('');
  const [uiLang, setUiLang] = useState<UiLang>('en');

  useEffect(() => {
    setUiLang(getUiLang());
    return subscribeUiLang(setUiLang);
  }, []);

  return (
    <div class="home-jump">
      <SearchableSelect
        id="home-district-search"
        label={uiLang === 'ta' ? 'மாவட்டத்தைத் தேர்ந்தெடுக்கவும்' : 'Jump to any Tamil Nadu district'}
        placeholder={placeholder ?? t('hero.search_placeholder', uiLang)}
        value={selected}
        options={options}
        onChange={(slug) => {
          setSelected(slug);
          window.location.href = `/districts/${slug}/`;
        }}
      />
    </div>
  );
}
