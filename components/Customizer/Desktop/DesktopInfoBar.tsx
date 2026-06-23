import React from 'react';
interface DesktopInfoBarProps {
    templateName: string;
    tierName: string;
    templateDescription: string;
    grandTotal: number;
    roomTotal: number;
    formatCurrency: (val: number) => string;
    onSave?: () => void;
    isSaving?: boolean;
    onDownload?: () => void;
    onWhatsApp?: () => void;
    onShare?: () => void;
}

export const DesktopInfoBar: React.FC<DesktopInfoBarProps> = ({
    templateName,
    tierName,
    templateDescription,
    grandTotal,
    roomTotal,
    formatCurrency,
    onSave,
    isSaving,
    onDownload,
    onWhatsApp,
    onShare
}) => {
    return (
        <div className="flex bg-black border-b border-white/10 py-4 text-white justify-center shadow-md">
            <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-start lg:items-center gap-4">
                <div className="flex-1">
                    <h2 className="text-2xl lg:text-3xl font-normal text-white mb-1 flex items-center">
                        {templateName}
                    </h2>
                    <p className="text-sm text-gray-400 uppercase tracking-widest mb-4">{tierName}</p>

                    {/* Action Buttons - Desktop Only */}
                    <div className="hidden lg:flex items-center gap-3">
                        <button
                            onClick={onSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-4 py-2 bg-[#111] border border-white/20 rounded-md hover:bg-[#222] transition-colors text-sm font-medium disabled:opacity-50"
                        >
                            {isSaving ? (
                                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                            ) : (
                                <svg className="w-4 h-4" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M16.25 21V16.235C16.2497 16.026 16.2083 15.8192 16.128 15.6262C16.0477 15.4333 15.9302 15.2581 15.7822 15.1106C15.6341 14.9631 15.4585 14.8462 15.2652 14.7667C15.072 14.6872 14.865 14.6465 14.656 14.647H9.344C9.13503 14.6465 8.92801 14.6872 8.73477 14.7667C8.54153 14.8462 8.36586 14.9631 8.21782 15.1106C8.06978 15.2581 7.95226 15.4333 7.87199 15.6262C7.79171 15.8192 7.75026 16.026 7.75 16.235V21M16.25 3.28501V5.64701C16.2497 5.85598 16.2083 6.06285 16.128 6.25579C16.0477 6.44873 15.9302 6.62395 15.7822 6.77143C15.6341 6.91892 15.4585 7.03577 15.2652 7.11532C15.072 7.19486 14.865 7.23554 14.656 7.23501H9.344C9.13503 7.23554 8.92801 7.19486 8.73477 7.11532C8.54153 7.03577 8.36586 6.91892 8.21782 6.77143C8.06978 6.62395 7.95226 6.44873 7.87199 6.25579C7.79171 6.06285 7.75026 5.85598 7.75 5.64701V3.00001M16.25 3.28501C15.8353 3.09719 15.3853 3.00003 14.93 3.00001H7.75M16.25 3.28501C16.594 3.44101 16.911 3.65901 17.184 3.93001L19.566 6.30501C19.8618 6.59933 20.0965 6.94915 20.2568 7.3344C20.4171 7.71965 20.4997 8.13275 20.5 8.55001V17.822C20.4997 18.24 20.4171 18.6539 20.2567 19.0399C20.0963 19.426 19.8614 19.7766 19.5654 20.0718C19.2694 20.367 18.9181 20.6009 18.5316 20.7601C18.1451 20.9194 17.731 21.0009 17.313 21H6.688C6.26998 21.0011 5.85585 20.9197 5.4693 20.7605C5.08276 20.6014 4.73139 20.3676 4.43529 20.0725C4.13919 19.7774 3.90417 19.4269 3.74369 19.0409C3.5832 18.6549 3.50039 18.241 3.5 17.823V6.17601C3.50052 5.75807 3.58343 5.34433 3.74397 4.95846C3.90452 4.57258 4.13956 4.22214 4.43564 3.92716C4.73173 3.63219 5.08306 3.39848 5.46953 3.23939C5.85601 3.0803 6.27006 2.99896 6.688 3.00001H7.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                            Save Project
                        </button>

                        <button
                            onClick={onDownload}
                            className="flex items-center gap-2 px-4 py-2 bg-[#111] border border-white/20 rounded-md hover:bg-[#222] transition-colors text-sm font-medium"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Download Estimate
                        </button>

                        <button
                            onClick={onWhatsApp}
                            className="flex items-center gap-2 px-4 py-2 bg-[#111] border border-white/20 rounded-md hover:bg-[#222] transition-colors text-sm font-medium"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                            </svg>
                            Send Message
                        </button>

                        <button
                            onClick={onShare}
                            className="flex items-center gap-2 px-4 py-2 bg-[#111] border border-white/20 rounded-md hover:bg-[#222] transition-colors text-sm font-medium"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                            Share Design
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-4 w-full md:w-auto">
                    <div className="bg-[#111] border border-white/20 rounded-lg px-3 sm:px-5 py-3 flex-1 md:flex-initial md:min-w-[180px]">
                        <p className="text-xs text-gray-400 mb-1">Room Budget</p>
                        <p className="text-lg sm:text-2xl font-semibold text-white leading-none">
                            {formatCurrency(roomTotal)}
                        </p>
                    </div>

                    <div className="bg-[#111] border border-white/20 rounded-lg px-3 sm:px-5 py-3 flex-1 md:flex-initial md:min-w-[180px]">
                        <p className="text-xs text-gray-400 mb-1">Home Budget</p>
                        <p className="text-lg sm:text-2xl font-semibold text-white leading-none">
                            {formatCurrency(grandTotal)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
