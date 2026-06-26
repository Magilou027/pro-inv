import React from 'react';

const ReportCard = ({ title, icon: Icon, children }) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 flex flex-col">
            <div className="flex items-center space-x-3 border-b dark:border-gray-700 pb-4 mb-6">
                {Icon && <Icon className="w-6 h-6 text-gray-500 dark:text-gray-400" />}
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{title}</h3>
            </div>
            <div className="flex-grow">
                {children}
            </div>
        </div>
    );
};

export default ReportCard;