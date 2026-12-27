import NativeSelect from "../../../components/UI/NativeSelect";
import { ADENA_PER_GB, ITEM_CATEGORIES, LISTING_SORT, LISTING_TYPES } from "../marketplace";

function FilterButtons({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-wrap gap-1.5 text-sm">
      {options.map(([option, text]) => (
        <button
          key={option}
          className="market-filter whitespace-nowrap"
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function MarketplaceFilters({ labels, locale, filters, onFilterChange, sort, onSortChange, showMine }) {
  const typeOptions = [["", labels.all], ...Object.values(LISTING_TYPES).map((type) => [type, labels.types[type]])];
  const categoryOptions = [["", labels.allCategories], ...Object.values(ITEM_CATEGORIES).map((category) => (
    [category, labels.categories[category]]
  ))];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <FilterButtons
          label={labels.listingType}
          options={typeOptions}
          value={filters.type}
          onChange={(type) => onFilterChange("type", type)}
        />
        {showMine && (
          <button
            type="button"
            className="market-filter text-sm"
            aria-pressed={filters.mine}
            onClick={() => onFilterChange("mine", !filters.mine)}
          >
            {labels.mine}
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <FilterButtons
          label={labels.category}
          options={categoryOptions}
          value={filters.category}
          onChange={(category) => onFilterChange("category", category)}
        />
        <label className="market-label market-sort-label">
          <span className="shrink-0">{labels.sort}</span>
          <NativeSelect
            className="market-input market-sort-input min-w-0"
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
          >
            {Object.values(LISTING_SORT).map((value) => (
              <option key={value} value={value}>{labels.sortOptions[value]}</option>
            ))}
          </NativeSelect>
        </label>
      </div>
      {sort !== LISTING_SORT.NEWEST && (
        <p className="text-xs text-slate-400">
          {labels.exchangeRate} 1 GB = {new Intl.NumberFormat(locale).format(ADENA_PER_GB)} Adena.
        </p>
      )}
    </div>
  );
}
