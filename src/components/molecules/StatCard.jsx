import React from 'react';
import { cn } from '@/lib/utils';

const StatCard = ({ title, value, detail, icon: Icon, iconColor, detailColor, className }) => {
    return (
        <div
            className={cn(
                "bg-white p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700",
                className // Menggabungkan className dari props
            )}
        >
            <div className="flex items-start justify-between">
                <div className="flex-grow">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{value}</p>
                    <p className={cn("text-xs text-gray-400 dark:text-gray-500 mt-2", detailColor)}>{detail}</p>
                </div>
                {Icon && <div className="p-3 bg-gray-100 dark:bg-gray-700/50 rounded-full"><Icon className={cn("w-6 h-6", iconColor)} /></div>}
            </div>
        </div>
    );
};

export default StatCard;