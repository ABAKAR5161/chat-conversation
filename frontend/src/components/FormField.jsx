const FormField = ({ id, label, error, ...inputProps }) => (
    <div>
        <label className="label px-1 pb-1 pt-2" htmlFor={id}>
            <span className="label-text text-base text-slate-100">{label}</span>
        </label>
        <input
            id={id}
            className="input input-bordered h-11 w-full text-base"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            {...inputProps}
        />
        {error && <p id={`${id}-error`} className="form-error">{error}</p>}
    </div>
);

export default FormField;
