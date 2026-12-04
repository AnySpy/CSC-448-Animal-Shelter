import './SearchAndFilter.css'

/**
 * @summary outline of the search functionality for search bars anywhere in the app
 */
export interface SearchFilter<T> {
	id: string
	label: string
	allLabel: string
	value: string
	options: string[]
	getValue: (item: T) => string
	onChange: (value: string) => void
}
/**
 * @summary outline further functionality for the filtering for submit the search
 */
interface SearchAndFilterProps<T> {
	searchTerm: string
	searchLabel: string
	searchPlaceholder: string
	onSearchChange: (value: string) => void
	filters: SearchFilter<T>[]
}
/**
 * 
 * @param items 
 * @param searchTerm 
 * @param getSearchValue 
 * @param filters 
 * @returns an array of the type of item that fits the search criteria 
 */
export function filterItemsBySearch<T>(
	items: readonly T[],
	searchTerm: string,
	getSearchValue: (item: T) => string,
	filters: SearchFilter<T>[],
): T[] {
	// remove white space and put to lowercase
	const normalizedSearchTerm = searchTerm.trim().toLowerCase()

	return items.filter((item) =>
		getSearchValue(item).toLowerCase().includes(normalizedSearchTerm) &&
		filters.every(({ value, getValue }) =>
			!value || getValue(item).toLowerCase() === value.toLowerCase(),
		),
	)
}
/**
 * 
 * @summary builds the HTML component for the search field
 * @returns HTML
 */
function SearchAndFilter<T>({
	searchTerm,
	searchLabel,
	searchPlaceholder,
	onSearchChange,
	filters,
}: SearchAndFilterProps<T>) {
	return (
		<div className={`search-and-filter-controls${filters.length > 1 ? ' has-multiple-filters' : ''}`}>
			<input
				type="search"
				aria-label={searchLabel}
				placeholder={searchPlaceholder}
				value={searchTerm}
				onChange={(event) => onSearchChange(event.target.value)}
			/>
			{filters.map((filter) => (
				<select
					key={filter.id}
					aria-label={filter.label}
					value={filter.value}
					onChange={(event) => filter.onChange(event.target.value)}
				>
					<option value="">{filter.allLabel}</option>
					{filter.options.map((option) => (
						<option key={option} value={option}>
							{option}
						</option>
					))}
				</select>
			))}
		</div>
	)
}

export default SearchAndFilter
