type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export default function NegativeBalanceControl({
  checked,
  onChange,
}: Props) {
  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) =>
            onChange(
              event.target.checked,
            )
          }
          className="mt-1 h-4 w-4 cursor-pointer"
        />

        <span>
          <span className="block font-semibold text-amber-900">
            Allow negative balance
          </span>

          <span className="mt-1 block text-sm text-amber-800">
            Enable only for an overdraft or
            credit-line account. Keep this off
            for Cash, normal bank accounts,
            investments and other Assets.
          </span>
        </span>
      </label>

      {checked && (
        <p className="mt-3 rounded bg-amber-100 p-2 text-sm font-semibold text-amber-900">
          Negative postings will be permitted
          for this Asset.
        </p>
      )}
    </div>
  );
}
