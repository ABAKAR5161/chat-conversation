import { IoSearchSharp } from "react-icons/io5";

const SearchInput = ({ value, onChange }) => {
    return (
        <form role="search" onSubmit={(event) => event.preventDefault()} className="shrink-0">
            <label className="input input-bordered flex h-11 items-center gap-2 rounded-full">
                <IoSearchSharp className="h-5 w-5 shrink-0" aria-hidden="true" />
                <input
                    type="search"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder="Rechercher..."
                    aria-label="Rechercher un contact"
                    className="min-w-0 flex-1 text-base"
                />
            </label>
        </form>
    );
};

export default SearchInput
