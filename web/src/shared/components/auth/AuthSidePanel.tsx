import logInImage from "../../assests/logInImage2.png";
import { NexusMark } from "../brand/NexusLogo";

function AuthSidePanel() {
  return (
    <div className="flex w-full overflow-hidden bg-brand-soft transition-all duration-300 ease-in-out lg:h-dvh">
      <div className="flex w-full flex-col gap-3 px-6 py-6 sm:px-10 md:px-14 lg:gap-4 lg:px-20 lg:py-8 xl:px-24">
        <h3 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-ink lg:text-3xl">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white lg:h-10 lg:w-10">
            <NexusMark className="h-6 w-6 lg:h-7 lg:w-7" />
          </span>
          NexusFlow
        </h3>

        <p className="text-xs font-medium text-brand-ink lg:text-sm">
          DISTRIBUTION, CONNECTED
        </p>

        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-ink transition-all duration-300 sm:text-3xl lg:text-4xl xl:text-5xl">
          <span className="block">Every delivery,</span>
          <span className="block">Handled with care.</span>
        </h1>

        <p className="max-w-xl text-sm font-medium text-ink xl:text-base">
          Bring your stock, people and routes together. Keep your operations
          moving with confidence.
        </p>

        <div className="hidden h-56 items-center justify-center sm:flex md:h-72 lg:h-auto lg:min-h-0 lg:flex-1">
          <img
            src={logInImage}
            alt="Delivery truck"
            className="max-h-full max-w-full object-contain"
          />
        </div>

        <div className="hidden flex-col gap-1 lg:flex">
          <p className="text-xl font-bold text-brand-ink xl:text-2xl">
            Better coordination. Every day.
          </p>

          <p className="text-sm font-medium text-brand-ink xl:text-base">
            Your people, stock and deliveries - working together.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthSidePanel;
