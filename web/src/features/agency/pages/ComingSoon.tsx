import TruckLoader from "../../../shared/components/TruckLoader";

function ComingSoon() {
  return (
    <div className="flex flex-col items-center rounded-[22px] border border-dashed border-line-strong bg-surface px-6 py-14 text-center text-ink-2">
      <TruckLoader size="md" label="" />
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
        This page is on its way
      </h1>
      <p className="mt-2 max-w-sm text-sm text-ink-3">
        We're still building it. Use the menu to go back to your trips and
        dispatches.
      </p>
    </div>
  );
}

export default ComingSoon;
