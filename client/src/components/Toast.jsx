import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Toast({ type = 'info', message, onClose, duration = 4000 }) {
    const [progress, setProgress] = useState(100);

    useEffect(() => {
        const timer = setTimeout(onClose, duration);
        const interval = setInterval(() => {
            setProgress((prev) => Math.max(0, prev - (100 / (duration / 50))));
        }, 50);

        return () => {
            clearTimeout(timer);
            clearInterval(interval);
        };
    }, [duration, onClose]);

    const icons = {
        success: <CheckCircle className="w-5 h-5" />,
        error: <XCircle className="w-5 h-5" />,
        warning: <AlertCircle className="w-5 h-5" />,
        info: <Info className="w-5 h-5" />,
    };

    const colors = {
        success: 'from-emerald-500 to-green-500',
        error: 'from-rose-500 to-red-500',
        warning: 'from-amber-500 to-orange-500',
        info: 'from-blue-500 to-cyan-500',
    };

    const bgColors = {
        success: 'bg-emerald-500/10 border-emerald-500/30',
        error: 'bg-rose-500/10 border-rose-500/30',
        warning: 'bg-amber-500/10 border-amber-500/30',
        info: 'bg-blue-500/10 border-blue-500/30',
    };

    return (
        <div className={`fixed top-4 right-4 z-50 animate-slide-up max-w-md`}>
            <div className={`glass-dark ${bgColors[type]} rounded-lg p-4 shadow-lg`}>
                <div className="flex items-start gap-3">
                    <div className={`bg-gradient-to-r ${colors[type]} p-1 rounded-lg text-white`}>
                        {icons[type]}
                    </div>
                    <div className="flex-1">
                        <p className="text-white font-medium">{message}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/60 hover:text-white transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className={`h-full bg-gradient-to-r ${colors[type]} transition-all duration-50 ease-linear`}
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
