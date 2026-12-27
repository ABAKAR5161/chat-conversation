const OPTIONS = [
    { value: "male", label: "Homme" },
    { value: "female", label: "Femme" },
];

const GenderCheckBox = ({ data, handleChange, errors }) => {
    return (
        <fieldset className="mt-2" aria-describedby={errors.gender ? "gender-error" : undefined}>
            <legend className="px-1 text-base text-slate-100">Genre</legend>
            <div className="flex gap-6">
                {OPTIONS.map(({ value, label }) => (
                    <label key={value} className="flex h-11 cursor-pointer items-center gap-2 px-1 text-slate-100">
                        <input
                            checked={data.gender === value}
                            onChange={handleChange}
                            type="radio"
                            className="radio border-slate-300"
                            name="gender"
                            value={value}
                        />
                        {label}
                    </label>
                ))}
            </div>
            {errors.gender && <p id="gender-error" className="form-error">{errors.gender}</p>}
        </fieldset>
    );
};

export default GenderCheckBox;
