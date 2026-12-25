
interface SapUploadSectionProps {
    onFileSelect: (file: File) => void;
}

export default function SapUploadSection({
    onFileSelect,
}: SapUploadSectionProps) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Upload SAP Document
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Upload an SAP Excel document received from your company.
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                        Supported format: .xlsx
                    </p>
                </div>

                <label className="cursor-pointer rounded-lg bg-[#2858a8] px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-700">
                    Select Excel File

                    <input
                        type="file"
                        accept=".xlsx"
                        className="hidden"
                        onChange={(event) => {
                            const file = event.target.files?.[0];

                            if (file) {
                                onFileSelect(file);
                            }

                            event.target.value = "";
                        }}
                    />
                </label>
            </div>
        </section>
    );
}
