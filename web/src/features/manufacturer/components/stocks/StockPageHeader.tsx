interface Props {
    productCount: number;
    lowStock: number;
    outOfStock: number;
    onManageProducts: () => void;
    onReceiveMany: () => void;
    onReceiveOne: () => void;
    onShow: (filter: "ALL" | "LOW_STOCK" | "OUT_OF_STOCK") => void;
    onHistory: () => void;
}

const card = "rounded-xl border border-slate-200 bg-white p-5";
const primary = "rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50";
const secondary = "rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:underline disabled:opacity-50";

export default function StockPageHeader({
    productCount,
    lowStock,
    outOfStock,
    onManageProducts,
    onReceiveMany,
    onReceiveOne,
    onShow,
    onHistory,
}: Props) {
    const noProducts = productCount === 0;

    const steps = [
        {
            title: "Set up products",
            help: "Add or update the products you manufacture.",
            actions: [{ label: "Manage products", run: onManageProducts, disabled: false }],
        },
        {
            title: "Receive stock",
            help: "Record new production by typing it in or uploading your Excel sheet.",
            actions: [
                { label: "Receive today’s stock", run: onReceiveMany, disabled: noProducts },
                { label: "Add one product", run: onReceiveOne, disabled: noProducts },
            ],
        },
        {
            title: "Check and correct",
            help: "Review levels, fix counts and set minimum stock.",
            actions: [
                { label: "View inventory", run: () => onShow("ALL"), disabled: false },
                { label: "View history", run: onHistory, disabled: false },
            ],
        },
    ];

    return (
        <div className="space-y-4">
            <header>
                <h1 className="text-2xl font-bold text-ink">Manufacturing Stocks</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Receive, check and correct your stock in three steps.
                </p>
            </header>

            <ol className="grid gap-4 lg:grid-cols-3">
                {steps.map((step, index) => (
                    <li key={step.title} className={`${card} flex flex-col`}>
                        <h2 className="text-base font-semibold text-ink">
                            {index + 1}. {step.title}
                        </h2>
                        <p className="mt-1 mb-4 text-sm text-slate-500">{step.help}</p>
                        <div className="mt-auto flex flex-wrap gap-2">
                            {step.actions.map((action, position) => (
                                <button
                                    key={action.label}
                                    type="button"
                                    onClick={action.run}
                                    disabled={action.disabled}
                                    className={position === 0 ? primary : secondary}
                                >
                                    {action.label}
                                </button>
                            ))}
                        </div>
                    </li>
                ))}
            </ol>

            {(outOfStock > 0 || lowStock > outOfStock) && (
                <div className={`${card} flex flex-wrap items-center gap-x-6 gap-y-2 text-sm`}>
                    <span className="font-semibold text-ink">Needs attention</span>
                    {outOfStock > 0 && (
                        <button type="button" className="text-red-600 underline" onClick={() => onShow("OUT_OF_STOCK")}>
                            {outOfStock} out of stock
                        </button>
                    )}
                    {lowStock > outOfStock && (
                        <button type="button" className="text-ink underline" onClick={() => onShow("LOW_STOCK")}>
                            {lowStock - outOfStock} low on stock
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}