import React from 'react';
import { AlertTriangle, CheckCircle, Heart, FileText, X } from 'lucide-react';
import { Modal } from '../../UI/Modal';
import { Button } from '../../UI/Button';
import { useNavigate } from 'react-router-dom';

interface BudgetWarningModalProps {
    budgetWarning: { type: 'limit_exceeded' | 'percent_increase', threshold?: number, percent?: number, amount: number } | null;
    projectTotal: number;
    onRevert: () => void;
    onProceed: () => void;
    formatCurrency: (val: number) => string;
}

export const BudgetWarningModal: React.FC<BudgetWarningModalProps> = ({ budgetWarning, projectTotal, onRevert, onProceed, formatCurrency }) => {
    return (
        <Modal
            isOpen={!!budgetWarning}
            title={budgetWarning?.type === 'limit_exceeded' ? "Budget Limit Exceeded" : "Significant Cost Increase"}
            preventClose={true}
        >
            <div className="space-y-4">
                <div className={`flex items-start gap-4 p-4 rounded-lg border ${budgetWarning?.type === 'limit_exceeded' ? 'bg-red-900/20 border-red-500/30 text-red-200' : 'bg-yellow-900/20 border-yellow-500/30 text-yellow-200'}`}>
                    <AlertTriangle className="w-6 h-6 shrink-0" />
                    <div>
                        {budgetWarning?.type === 'limit_exceeded' ? (
                            <p className="text-sm">
                                This change pushes your total cost to <span className="font-bold">{formatCurrency(projectTotal)}</span>, which exceeds your selected budget of <span className="font-bold">{formatCurrency(budgetWarning.threshold || 0)}</span>.
                            </p>
                        ) : (
                            <p className="text-sm">
                                Your recent change has increased the total project cost by <span className="font-bold">{((budgetWarning?.percent || 0) * 100).toFixed(1)}%</span>.
                            </p>
                        )}
                    </div>
                </div>

                <div className="py-4 space-y-2">
                    <div className="flex justify-between text-sm text-gray-400">
                        <span>{budgetWarning?.type === 'limit_exceeded' ? 'Your Budget Limit' : 'Previous Budget'}</span>
                        <span>{formatCurrency(budgetWarning?.threshold || 0)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg text-white">
                        <span>New Total</span>
                        <span>{formatCurrency(projectTotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-danger font-medium">
                        <span>Exceeded By</span>
                        <span>+ {formatCurrency(budgetWarning?.amount || 0)}</span>
                    </div>
                </div>

                <div className="flex gap-3 pt-2">
                    <Button variant="secondary" onClick={onRevert} className="flex-1 border-white/20 text-white hover:bg-white/10">
                        Revert Change
                    </Button>
                    <Button onClick={onProceed} className="flex-1 bg-white text-black hover:bg-gray-200">
                        Proceed Anyway
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

interface CheckoutSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectLayout: string;
}

export const CheckoutSuccessModal: React.FC<CheckoutSuccessModalProps> = ({ isOpen, onClose, projectLayout }) => {
    const navigate = useNavigate();
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/30">
                    <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl text-white mb-2">Proposal Generated!</h3>
                <p className="text-gray-400 text-sm mb-6">
                    Your customized design for <span className="font-semibold text-white">{projectLayout}</span> has been saved. A PDF proposal with the Bill of Materials has been downloaded.
                </p>
                <Button className="w-full flex items-center justify-center gap-2 bg-white text-black hover:bg-gray-200">
                    <FileText className="w-4 h-4" /> Download PDF Again
                </Button>
                <button
                    onClick={() => navigate('/')}
                    className="mt-4 text-sm text-gray-400 hover:text-white underline"
                >
                    Back to Home
                </button>
            </div>
        </Modal>
    );
};

interface SaveSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const SaveSuccessModal: React.FC<SaveSuccessModalProps> = ({ isOpen, onClose }) => {
    const navigate = useNavigate();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className="relative bg-[#111] text-white rounded-2xl p-8 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 border border-gray-800">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="text-center">
                    <div className="w-16 h-16 bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-800/50">
                        <Heart className="w-8 h-8 fill-current" />
                    </div>

                    <h3 className="text-2xl font-bold mb-3">Project Saved!</h3>
                    <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                        Your design variation has been saved to "My Projects". You can create multiple versions to compare different styles and budgets.
                    </p>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => navigate('/my-projects')}
                            className="w-full py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-100 transition-colors"
                        >
                            View My Projects
                        </button>
                        <button
                            onClick={onClose}
                            className="w-full py-3 bg-transparent border border-gray-700 text-white rounded-full font-semibold hover:border-gray-500 transition-colors"
                        >
                            Continue Customizing
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
