import { useState } from 'preact/hooks';
import SearchableSelect, { type SearchableOption } from './SearchableSelect';

interface Props {
  options: SearchableOption[];
  placeholder?: string;
}

export default function HomeDistrictJump({ options, placeholder }: Props) {
  const [selected, setSelected] = useState<string>('');

  return (
    <div class="home-jump">
      <SearchableSelect
        id="home-district-search"
        label="Jump to any Tamil Nadu district"
        placeholder={placeholder ?? 'Search all 38 districts (English, Tamil, region, HQ)…'}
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
